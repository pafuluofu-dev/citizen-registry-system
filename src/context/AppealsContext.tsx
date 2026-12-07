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
}

export function AppealsProvider({ children, citizens }: Props) {
	const [appeals, setAppeals] = useState<Appeal[]>(() => readAppeals(citizens));

	useEffect(() => {
		try {
			window.localStorage.setItem(appealsStorageKey, JSON.stringify(appeals));
		} catch (error) {
			console.warn('Не удалось сохранить обращения в браузере.', error);
		}
	}, [appeals]);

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
			setAppeals((current) => {
				const createdAt = getLocalDateString();
				const appeal: Appeal = {
					...input,
					id: `appeal-new-${Date.now()}`,
					number: getNextAppealNumber(current, createdAt),
					createdAt,
					completedAt: null,
					registrar: 'Гаврилова Н.А.',
					assignee: 'Не назначен',
					onControl: false,
					files: [],
					history: [
						{
							id: `history-new-${Date.now()}`,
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
		(appeal: Appeal, action: string, comment: string): Appeal => {
			const date = getLocalDateString();

			return {
				...appeal,
				history: [
					...appeal.history,
					{
						id: `history-${Date.now()}-${appeal.history.length}`,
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
							completedAt: status === 'Исполнено' ? getLocalDateString() : null,
							assignee:
								appeal.assignee === 'Не назначен' ?
									'Гаврилова Н.А.'
								:	appeal.assignee,
						},
						action,
						`Статус обращения изменён на «${status}».`,
					);
				}),
			);
		},
		[addHistory],
	);

	const toggleControl = useCallback(
		(id: string) => {
			setAppeals((current) =>
				current.map((appeal) =>
					appeal.id === id ?
						addHistory(
							{ ...appeal, onControl: !appeal.onControl },
							appeal.onControl ? 'Снято с контроля' : 'Поставлено на контроль',
							appeal.onControl ? 'Контроль снят.' : (
								'Обращение поставлено на контроль.'
							),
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
