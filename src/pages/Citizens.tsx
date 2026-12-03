import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Download, Plus } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { CitizenFilters } from '../features/citizens/components/CitizenFilters';
import { CitizensTable } from '../features/citizens/components/CitizensTable';
import { useCitizenFilters } from '../features/citizens/hooks/useCitizenFilters';
import { downloadCitizensCsv } from '../features/citizens/utils/exportCitizensCsv';
import { useCitizens } from '../context/CitizensContext';

export const Citizens = memo(function Citizens() {
	const {
		citizens,
		deleteCitizen,
		regenerateCitizens,
		resetStorage,
		storageError,
		generationDuration,
		isGenerating,
	} = useCitizens();

	const { filters, filteredCitizens, updateFilter, resetFilters, hasFilters } =
		useCitizenFilters(citizens);

	return (
		<div className='space-y-5'>
			<PageHeader
				eyebrow='Реестр'
				title='Картотека граждан'
				actions={
					<>
						<Button
							type='button'
							variant='outline'
							onClick={() => downloadCitizensCsv(filteredCitizens)}
							disabled={!filteredCitizens.length}
							title={`Экспортировать ${filteredCitizens.length} записей`}>
							<Download size={16} />
							Экспорт
						</Button>

						<Link
							to='/citizens/new'
							className='ui-primary-button'>
							<Plus size={17} />
							Добавить гражданина
						</Link>
					</>
				}
			/>

			<div className='flex flex-wrap items-center gap-2'>
				<span className='text-slate-500 text-sm'>Объём данных:</span>
				{[
					{ count: 48, label: '48 записей' },
					{ count: 10_000, label: '10 000 записей' },
					{ count: 100_000, label: '100 000 записей' },
				].map(({ count, label }) => (
					<Button
						key={count}
						type='button'
						size='sm'
						variant={citizens.length === count ? 'primary' : 'outline'}
						aria-pressed={citizens.length === count}
						loading={isGenerating}
						onClick={() => regenerateCitizens(count)}>
						{label}
					</Button>
				))}
				{generationDuration !== null && (
					<span
						role='status'
						className='text-slate-500 text-xs'>
						Сгенерировано за {generationDuration} мс
					</span>
				)}
				{citizens.length > 500 && (
					<span className='text-slate-500 text-xs'>
						Наборы свыше 500 записей хранятся только в памяти текущей вкладки
					</span>
				)}
			</div>
			{storageError && (
				<div
					role='alert'
					className='flex flex-wrap justify-between items-center gap-3 bg-amber-50 p-3 border border-amber-200 rounded-lg text-amber-900 text-sm'>
					<span>{storageError}</span>
					<Button
						type='button'
						size='sm'
						variant='secondary'
						onClick={resetStorage}>
						Сбросить сохранённые данные
					</Button>
				</div>
			)}
			<CitizenFilters
				filters={filters}
				hasFilters={hasFilters}
				onChange={updateFilter}
				onReset={resetFilters}
			/>

			<CitizensTable
				citizens={filteredCitizens}
				totalCount={citizens.length}
				onDelete={deleteCitizen}
				isLargeDataset={citizens.length > 500}
			/>
		</div>
	);
});
