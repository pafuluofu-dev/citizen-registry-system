import {
	createContext,

	useCallback,
	useContext,

	useEffect,

	useMemo,
	startTransition,
	useState,
	type ReactNode,
} from 'react';
import { z } from 'zod';
import { generateCitizens, generateCitizensAsync } from '../data/mockCitizens';
import { citizenFormSchema } from '../features/citizen-form/schema';
import type { Citizen, CitizenBenefits } from '../types/citizen';

const storageKey = 'registry-citizens';

const persistenceLimit = 500;

interface InitialCitizensState {
	citizens: Citizen[];
	storageError: string | null;
}

interface CitizensContextValue {
	citizens: Citizen[];
	addCitizen: (citizen: Citizen) => void;
	updateCitizen: (citizen: Citizen) => void;
	deleteCitizen: (id: string) => void;
	regenerateCitizens: (count: number) => void;
	resetStorage: () => void;
	storageError: string | null;
	generationDuration: number | null;
	isGenerating: boolean;
}

const emptyBenefits: CitizenBenefits = {
	inn: '',
	snils: '',
	omsNumber: '',
	militaryStatus: 'Не военнообязанный',
	militaryRank: '',
	disabilityGroup: 'Нет',
	benefitCategory: 'Нет',
	taxDeduction: false,
	pensioner: false,
};

function readInitialCitizens(): InitialCitizensState {
	if (typeof window === 'undefined') {
		return { citizens: generateCitizens(), storageError: null };
	}

	try {
		const stored = window.localStorage.getItem(storageKey);

		if (!stored) return { citizens: generateCitizens(), storageError: null };

		const parsed: unknown = JSON.parse(stored);

		const result = z
			.array(
				citizenFormSchema.extend({
					id: z.string(),
					benefits: citizenFormSchema.shape.benefits.optional(),
				}),
			)
			.safeParse(parsed);
		if (!result.success) {
			throw new Error('Сохранённые данные имеют неверный формат.');
		}

		return {
			citizens: result.data.map((citizen) => ({
				...citizen,
				benefits: { ...(citizen.benefits ?? emptyBenefits) },
			})),
			storageError: null,
		};
	} catch (error) {
		console.warn(
			'Повреждённые или недоступные локальные данные картотеки.',
			error,
		);

		const detail =
			error instanceof Error ? error.message : 'Неизвестная ошибка чтения.';
		return {
			citizens: generateCitizens(),
			storageError: `Не удалось загрузить локальные данные: ${detail}`,
		};
	}
}

export function CitizensProvider({ children }: { children: ReactNode }) {
	const [initialState] = useState(readInitialCitizens);

	const [citizens, setCitizens] = useState(initialState.citizens);

	const [storageError, setStorageError] = useState(initialState.storageError);

	const [storageBlocked, setStorageBlocked] = useState(
		initialState.storageError !== null,
	);

	const [generationDuration, setGenerationDuration] = useState<number | null>(
		null,
	);

	const [isGenerating, setIsGenerating] = useState(false);

	useEffect(() => {
		if (typeof window === 'undefined') return;

		if (citizens.length > persistenceLimit) {
			try {
				window.localStorage.removeItem(storageKey);
			} catch (error) {
				const detail =
					error instanceof Error ?
						error.message
					:	'Неизвестная ошибка удаления.';
				setStorageError(
					`Не удалось удалить большой набор из хранилища: ${detail}`,
				);
				setStorageBlocked(true);
			}

			return;
		}

		if (storageBlocked) return;

		try {
			window.localStorage.setItem(storageKey, JSON.stringify(citizens));
		} catch (error) {
			const detail =
				error instanceof Error ? error.message : 'Неизвестная ошибка записи.';
			setStorageError(`Не удалось сохранить локальные данные: ${detail}`);
			setStorageBlocked(true);
		}
	}, [citizens, storageBlocked]);

	const addCitizen = useCallback((citizen: Citizen) => {
		setCitizens((current) => [citizen, ...current]);
	}, []);

	const updateCitizen = useCallback((citizen: Citizen) => {
		setCitizens((current) =>
			current.map((item) => (item.id === citizen.id ? citizen : item)),
		);
	}, []);

	const deleteCitizen = useCallback((id: string) => {
		setCitizens((current) => current.filter((item) => item.id !== id));
	}, []);

	const regenerateCitizens = useCallback((count: number) => {
		setIsGenerating(true);
		window.setTimeout(async () => {
			const startedAt = performance.now();

			try {
				const generated = await generateCitizensAsync(count);
				setGenerationDuration(Math.round(performance.now() - startedAt));
				startTransition(() => {
					setCitizens(generated);
					setStorageBlocked(false);
					setStorageError(null);
					setIsGenerating(false);
				});
			} catch (error) {
				const detail =
					error instanceof Error ? error.message : 'Неизвестная ошибка.';
				setStorageError(`Не удалось сформировать демо-набор: ${detail}`);
				setIsGenerating(false);
			}
		}, 0);
	}, []);

	const resetStorage = useCallback(() => {
		try {
			window.localStorage.removeItem(storageKey);
			setStorageError(null);
			setStorageBlocked(false);
			setCitizens(generateCitizens());
		} catch (error) {
			const detail =
				error instanceof Error ? error.message : 'Неизвестная ошибка сброса.';
			setStorageError(`Не удалось сбросить локальные данные: ${detail}`);
			setStorageBlocked(true);
		}
	}, []);

	const value = useMemo(
		() => ({
			citizens,
			addCitizen,
			updateCitizen,
			deleteCitizen,
			regenerateCitizens,
			resetStorage,
			storageError,
			generationDuration,
			isGenerating,
		}),
		[
			citizens,
			addCitizen,
			updateCitizen,
			deleteCitizen,
			regenerateCitizens,
			resetStorage,
			storageError,
			generationDuration,
			isGenerating,
		],
	);

	return (
		<CitizensContext.Provider value={value}>
			{children}
		</CitizensContext.Provider>
	);
}

const CitizensContext = createContext<CitizensContextValue | null>(null);

export function useCitizens() {
	const context = useContext(CitizensContext);

	if (!context)
		throw new Error('useCitizens must be used inside CitizensProvider');
	return context;
}
