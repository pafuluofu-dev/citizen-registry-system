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
import { generateCitizens, generateCitizensAsync } from '../data/mockCitizens';
import type { Citizen, CitizenBenefits } from '../types/citizen';

const storageKey = 'civis-citizens';
const persistenceLimit = 500;

interface StoredCitizen extends Omit<Citizen, 'benefits'> {
	benefits?: CitizenBenefits;
}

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

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}

function isStoredCitizen(value: unknown): value is StoredCitizen {
	if (!isRecord(value)) return false;
	return (
		typeof value.id === 'string' &&
		isRecord(value.personal) &&
		typeof value.personal.firstName === 'string' &&
		Array.isArray(value.documents) &&
		isRecord(value.contacts) &&
		Array.isArray(value.addresses) &&
		Array.isArray(value.relatives) &&
		Array.isArray(value.education) &&
		Array.isArray(value.employments) &&
		isRecord(value.additional) &&
		Array.isArray(value.additional.languages) &&
		Array.isArray(value.additional.qualifications) &&
		Array.isArray(value.additional.driverCategories) &&
		typeof value.status === 'string' &&
		typeof value.registeredAt === 'string'
	);
}

function readInitialCitizens(): InitialCitizensState {
	if (typeof window === 'undefined') {
		return { citizens: generateCitizens(), storageError: null };
	}

	try {
		const stored = window.localStorage.getItem(storageKey);
		if (!stored) return { citizens: generateCitizens(), storageError: null };
		const parsed: unknown = JSON.parse(stored);
		if (!Array.isArray(parsed) || !parsed.every(isStoredCitizen)) {
			throw new Error('Сохранённые данные имеют неверный формат.');
		}
		return {
			citizens: parsed.map((citizen) => ({
				...citizen,
				benefits: { ...(citizen.benefits ?? emptyBenefits) },
			})),
			storageError: null,
		};
	} catch (error) {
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
		if (
			typeof window === 'undefined' ||
			storageBlocked ||
			citizens.length > persistenceLimit
		) {
			return;
		}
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
