import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
	type ReactNode,
} from 'react';
import { z } from 'zod';
import { generateAppeals } from '../data/mockAppeals';
import { getNextAppealNumber } from '../utils/appealNumber';
import type { Appeal } from '../types/appeal';
import type { Citizen } from '../types/citizen';
import { getLocalDateString } from '../utils/citizen';

const appealsStorageKey = 'registry-appeals';

function createRecordId(prefix: string) {
	const suffix =
		globalThis.crypto?.randomUUID?.() ??
		`${Date.now()}-${Math.random().toString(36).slice(2)}`;
	return `${prefix}-${suffix}`;
}

const appealSchema = z.object({
	id: z.string(),
	number: z.string(),
	citizenId: z.string(),
	kind: z.string(),
	status: z.enum(['Новое', 'В работе', 'На согласовании', 'Исполнено']),
	priority: z.enum(['Обычный', 'Высокий', 'Срочный']),
	dueDate: z.string(),
	createdAt: z.string(),
	completedAt: z.string().nullable().optional(),
	registrar: z.string(),
	assignee: z.string(),
	summary: z.string(),
	onControl: z.boolean(),
	files: z.array(
		z.object({
			id: z.string(),
			name: z.string(),
			size: z.number(),
			uploadedAt: z.string(),
		}),
	),
	history: z.array(
		z.object({
			id: z.string(),
			date: z.string(),
			actor: z.string(),
			action: z.string(),
			comment: z.string(),
		}),
	),
});

function readAppeals(citizens: Citizen[]): Appeal[] {
	try {
		const stored = window.localStorage.getItem(appealsStorageKey);
		if (stored) {
			const parsed: unknown = JSON.parse(stored);
			const result = z.array(appealSchema).safeParse(parsed);
			if (result.success) {
				return result.data.map((appeal) => ({
					...appeal,
					completedAt: appeal.completedAt ?? null,
				})) as Appeal[];
			}
		}
	} catch (error) {
		console.warn('Не удалось загрузить сохранённые обращения.', error);
	}
	return generateAppeals(citizens, 48);
}

interface AppealsContextValue {
	appeals: Appeal[];
	createAppeal: (
		input: Omit<
			Appeal,
			| 'id'
			| 'number'
			| 'createdAt'
			| 'completedAt'
			| 'registrar'
			| 'assignee'
			| 'onControl'
			| 'files'
			| 'history'
		>,
	) => void;
	updateStatus: (id: string, status: Appeal['status']) => void;
	toggleControl: (id: string) => void;
}

const AppealsContext = createContext<AppealsContextValue | null>(null);

interface Props {
	children: ReactNode;
	citizens: Citizen[];
	datasetRevision: number;
}

export function AppealsProvider({
	children,
	citizens,
	datasetRevision,
}: Props) {
	const [appeals, setAppeals] = useState<Appeal[]>(() => readAppeals(citizens));
	const [syncedDatasetRevision, setSyncedDatasetRevision] =
		useState(datasetRevision);
	if (syncedDatasetRevision !== datasetRevision) {
		setSyncedDatasetRevision(datasetRevision);
		setAppeals(generateAppeals(citizens, 48));
	}

	useEffect(() => {
		try {
			if (citizens.length > 500) {
				window.localStorage.removeItem(appealsStorageKey);
			} else {
				window.localStorage.setItem(appealsStorageKey, JSON.stringify(appeals));
			}
		} catch (error) {
			console.warn('Не удалось сохранить обращения в браузере.', error);
		}
	}, [appeals, citizens.length]);

	const createAppeal = useCallback(
		(
			input: Omit<
				Appeal,
				| 'id'
				| 'number'
				| 'createdAt'
				| 'completedAt'
				| 'registrar'
				| 'assignee'
				| 'onControl'
				| 'files'
				| 'history'
			>,
		) => {
			const createdAt = getLocalDateString();
			const appealId = createRecordId('appeal-new');
			const historyId = createRecordId('history-new');

			setAppeals((current) => {
				const appeal: Appeal = {
					...input,
					id: appealId,
					number: getNextAppealNumber(current, createdAt),
					createdAt,
					completedAt: null,
					registrar: 'Гаврилова Н.А.',
					assignee: 'Не назначен',
					onControl: false,
					files: [],
					history: [
						{
							id: historyId,
							date: createdAt,
							actor: 'Гаврилова Н.А.',
							action: 'Обращение зарегистрировано',
							comment: input.summary,
						},
					],
				};
				return [appeal, ...current];
			});
		},
		[],
	);

	const addHistory = useCallback(
		(
			appeal: Appeal,
			action: string,
			comment: string,
			id: string,
			date: string,
		): Appeal => {
			return {
				...appeal,
				history: [
					...appeal.history,
					{
						id,
						date,
						actor:
							appeal.assignee === 'Не назначен' ?
								'Гаврилова Н.А.'
							:	appeal.assignee,
						action,
						comment,
					},
				],
			};
		},
		[],
	);

	const updateStatus = useCallback(
		(id: string, status: Appeal['status']) => {
			const historyId = createRecordId('history');
			const date = getLocalDateString();

			setAppeals((current) =>
				current.map((appeal) => {
					if (appeal.id !== id) return appeal;

					const action =
						status === 'В работе' ? 'Взято в работу'
						: status === 'На согласовании' ? 'Отправлено на согласование'
						: 'Исполнено';

					return addHistory(
						{
							...appeal,
							status,
							completedAt: status === 'Исполнено' ? date : null,
							assignee:
								appeal.assignee === 'Не назначен' ?
									'Гаврилова Н.А.'
								:	appeal.assignee,
						},
						action,
						`Статус обращения изменён на «${status}».`,
						historyId,
						date,
					);
				}),
			);
		},
		[addHistory],
	);

	const toggleControl = useCallback(
		(id: string) => {
			const historyId = createRecordId('history');
			const date = getLocalDateString();

			setAppeals((current) =>
				current.map((appeal) =>
					appeal.id === id ?
						addHistory(
							{ ...appeal, onControl: !appeal.onControl },
							appeal.onControl ? 'Снято с контроля' : 'Поставлено на контроль',
							appeal.onControl ? 'Контроль снят.' : (
								'Обращение поставлено на контроль.'
							),
							historyId,
							date,
						)
					:	appeal,
				),
			);
		},
		[addHistory],
	);

	const value = useMemo(
		() => ({ appeals, createAppeal, updateStatus, toggleControl }),
		[appeals, createAppeal, updateStatus, toggleControl],
	);

	return (
		<AppealsContext.Provider value={value}>{children}</AppealsContext.Provider>
	);
}

export function useAppeals() {
	const context = useContext(AppealsContext);

	if (!context)
		throw new Error('useAppeals must be used inside AppealsProvider');

	return context;
}
