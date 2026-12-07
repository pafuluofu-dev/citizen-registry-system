export const SETTINGS_STORAGE_KEY = 'registry-settings';

export const SETTINGS_REGIONS = [
	'Центральный федеральный округ',
	'Северо-Западный федеральный округ',
	'Приволжский федеральный округ',
	'Уральский федеральный округ',
	'Сибирский федеральный округ',
	'Дальневосточный федеральный округ',
	'Северо-Кавказский федеральный округ',
	'Южный федеральный округ',
] as const;

export interface GeneralSettings {
	organization: string;
	region: (typeof SETTINGS_REGIONS)[number];
	notifications: boolean;
}

export const DEFAULT_GENERAL_SETTINGS: GeneralSettings = {
	organization: 'Управление по учёту граждан',
	region: SETTINGS_REGIONS[0],
	notifications: true,
};

const SETTINGS_UPDATED_EVENT = 'registry-settings-updated';

function isSettings(value: unknown): value is GeneralSettings {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) {
		return false;
	}

	if (!('organization' in value) || !('region' in value)) return false;

	return (
		typeof value.organization === 'string' &&
		SETTINGS_REGIONS.some((region) => region === value.region) &&
		(!('notifications' in value) || typeof value.notifications === 'boolean')
	);
}

export function readSettings(): GeneralSettings {
	if (typeof window === 'undefined') return { ...DEFAULT_GENERAL_SETTINGS };

	try {
		const stored = window.localStorage.getItem(SETTINGS_STORAGE_KEY);

		if (!stored) return { ...DEFAULT_GENERAL_SETTINGS };

		const parsed: unknown = JSON.parse(stored);

		if (!isSettings(parsed)) return { ...DEFAULT_GENERAL_SETTINGS };

		return {
			organization:
				parsed.organization.trim() || DEFAULT_GENERAL_SETTINGS.organization,
			region: parsed.region,
			notifications: parsed.notifications ?? true,
		};
	} catch {
		return { ...DEFAULT_GENERAL_SETTINGS };
	}
}

export function writeSettings(settings: GeneralSettings): void {
	window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
	window.dispatchEvent(new Event(SETTINGS_UPDATED_EVENT));
}

export function subscribeSettings(listener: () => void): () => void {
	const handleCustomUpdate = () => listener();
	const handleStorageUpdate = (event: StorageEvent) => {
		if (event.key === SETTINGS_STORAGE_KEY) listener();
	};

	window.addEventListener(SETTINGS_UPDATED_EVENT, handleCustomUpdate);
	window.addEventListener('storage', handleStorageUpdate);

	return () => {
		window.removeEventListener(SETTINGS_UPDATED_EVENT, handleCustomUpdate);
		window.removeEventListener('storage', handleStorageUpdate);
	};
}
