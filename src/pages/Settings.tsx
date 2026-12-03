import { useState } from 'react';
import { Check } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { useCitizens } from '../context/CitizensContext';

const settingsKey = 'registry-settings';

const regions = [
	'Центральный федеральный округ',
	'Северо-Западный федеральный округ',
] as const;

interface GeneralSettings {
	organization: string;
	region: (typeof regions)[number];
	notifications: boolean;
}

type StoredGeneralSettings = Omit<GeneralSettings, 'notifications'> & {
	notifications?: boolean;
};

interface LoadedSettings {
	settings: GeneralSettings;
	error: string | null;
}

const defaultSettings: GeneralSettings = {
	organization: 'Управление по учёту граждан',
	region: regions[0],
	notifications: true,
};

function isGeneralSettings(value: unknown): value is StoredGeneralSettings {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) {
		return false;
	}

	if (!('organization' in value) || !('region' in value)) return false;

	return (
		typeof value.organization === 'string' &&
		regions.some((region) => region === value.region) &&
		(!('notifications' in value) || typeof value.notifications === 'boolean')
	);
}

function loadSettings(): LoadedSettings {
	try {
		const stored = window.localStorage.getItem(settingsKey);

		if (!stored) return { settings: defaultSettings, error: null };

		const parsed: unknown = JSON.parse(stored);

		if (!isGeneralSettings(parsed)) {
			throw new Error('Сохранённые параметры имеют неверный формат.');
		}

		return {
			settings: { ...parsed, notifications: parsed.notifications ?? true },
			error: null,
		};
	} catch (error) {
		const detail =
			error instanceof Error ? error.message : 'Неизвестная ошибка чтения.';
		return {
			settings: defaultSettings,
			error: `Не удалось загрузить параметры: ${detail}`,
		};
	}
}

export function Settings() {
	const [loadedSettings] = useState(loadSettings);

	const [organization, setOrganization] = useState(
		loadedSettings.settings.organization,
	);

	const [region, setRegion] = useState(loadedSettings.settings.region);

	const [notifications, setNotifications] = useState(
		loadedSettings.settings.notifications,
	);

	const [saved, setSaved] = useState(false);

	const [settingsError, setSettingsError] = useState(loadedSettings.error);

	const [resetDialogOpen, setResetDialogOpen] = useState(false);

	const {
		citizens,
		regenerateCitizens,
		resetStorage,
		storageError,
		generationDuration,
		isGenerating,
	} = useCitizens();

	const saveSettings = () => {
		try {
			window.localStorage.setItem(
				settingsKey,
				JSON.stringify({ organization, region, notifications }),
			);
			window.dispatchEvent(new Event('registry-settings-updated'));
			setSettingsError(null);
			setSaved(true);
		} catch (error) {
			const detail =
				error instanceof Error ? error.message : 'Неизвестная ошибка записи.';
			setSettingsError(`Не удалось сохранить параметры: ${detail}`);
			setSaved(false);
		}
	};

	return (
		<div className='space-y-5'>
			<PageHeader
				eyebrow='Параметры системы'
				title='Настройки'
			/>

			<section className='bg-white p-5 border border-slate-200 rounded-xl max-w-2xl'>
				<h2 className='font-semibold text-slate-900'>Общие параметры</h2>
				<div className='space-y-4 mt-5'>
					<label className='block'>
						<span className='block mb-1.5 font-medium text-slate-700 text-sm'>
							Название организации
						</span>

						<Input
							value={organization}
							onChange={(event) => {
								setOrganization(event.target.value);
								setSaved(false);
							}}
						/>
					</label>

					<label className='block'>
						<span className='block mb-1.5 font-medium text-slate-700 text-sm'>
							Регион
						</span>

						<Select
							value={region}
							onChange={(event) => {
								const nextRegion = regions.find(
									(regionOption) => regionOption === event.target.value,
								);

								if (nextRegion) setRegion(nextRegion);
								setSaved(false);
							}}>
							{regions.map((regionOption) => (
								<option key={regionOption}>{regionOption}</option>
							))}
						</Select>
					</label>

					<label className='flex items-center gap-2 text-slate-700 text-sm'>
						<input
							type='checkbox'
							checked={notifications}
							onChange={(event) => {
								setNotifications(event.target.checked);
								setSaved(false);
							}}
						/>
						Уведомлять о новых заявлениях
					</label>
				</div>
				{settingsError && (
					<p
						role='alert'
						className='mt-4 text-red-700 text-sm'>
						{settingsError}
					</p>
				)}
				<Button
					type='button'
					onClick={saveSettings}
					className='mt-6'>
					{saved && <Check size={16} />}
					{saved ? 'Параметры сохранены' : 'Сохранить настройки'}
				</Button>
			</section>

			<section className='bg-white p-5 border border-slate-200 rounded-xl max-w-2xl'>
				<h2 className='font-semibold text-slate-900'>
					Управление данными картотеки
				</h2>

				<p className='mt-1 text-slate-500 text-sm'>
					Выберите объём демонстрационного набора записей.
				</p>

				<div className='flex flex-wrap gap-2 mt-4'>
					{[48, 10_000, 100_000].map((count) => (
						<Button
							key={count}
							type='button'
							size='sm'
							variant={citizens.length === count ? 'primary' : 'outline'}
							aria-pressed={citizens.length === count}
							loading={isGenerating}
							onClick={() => regenerateCitizens(count)}>
							{count.toLocaleString('ru-RU')} записей
						</Button>
					))}
				</div>
				{generationDuration !== null && (
					<p
						role='status'
						className='mt-3 text-slate-500 text-xs'>
						Набор сформирован за {generationDuration} мс.
					</p>
				)}
				{storageError && (
					<p
						role='alert'
						className='mt-3 text-amber-800 text-sm'>
						{storageError}
					</p>
				)}
				<Button
					type='button'
					variant='danger'
					onClick={() => setResetDialogOpen(true)}
					className='mt-5'>
					Сбросить локальные данные картотеки
				</Button>
			</section>

			<ConfirmDialog
				open={resetDialogOpen}
				title='Сбросить данные картотеки?'
				message='Текущие записи будут удалены из локального хранилища и заменены исходным демонстрационным набором.'
				confirmLabel='Сбросить данные'
				onCancel={() => setResetDialogOpen(false)}
				onConfirm={() => {
					resetStorage();
					setResetDialogOpen(false);
				}}
			/>
		</div>
	);
}
