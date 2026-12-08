import type { Citizen } from '../../../../types/citizen';
import { InfoField } from './InfoField';
import {
	getCitizenRecords,
	getRecordFieldValue,
	recordCollections,
} from '../../../citizen-form/recordCollections';

const auditFields = [
	{ name: 'date', label: 'Дата' },
	{ name: 'actor', label: 'Пользователь' },
	{ name: 'action', label: 'Действие' },
	{ name: 'comment', label: 'Комментарий' },
] as const;

function renderValue(value: unknown) {
	if (value === null || value === undefined || value === '') return '—';
	if (typeof value === 'boolean') return value ? 'Да' : 'Нет';
	return String(value);
}

export function CitizenExtendedRecordsSection({
	citizen,
}: {
	citizen: Citizen;
}) {
	return (
		<div className='space-y-7'>
			{recordCollections.map((collection) => {
				const records = getCitizenRecords(citizen, collection.name);
				return (
					<section key={collection.name}>
						<h3 className='mb-2 font-semibold text-slate-800'>
							{collection.label}{' '}
							<span className='font-normal text-slate-500'>
								({records.length})
							</span>
						</h3>
						{records.length ?
							<div className='space-y-3'>
								{records.map((record, index) => (
									<div
										key={String(record.id ?? index)}
										className='p-4 border border-slate-200 rounded-lg'>
										<p className='mb-3 text-slate-500 text-xs'>
											Запись {index + 1}
										</p>
										<div className='gap-x-8 grid md:grid-cols-2 lg:grid-cols-3'>
											{collection.fields.map((field) => (
												<InfoField
													key={`${String(record.id ?? index)}-${field.name}`}
													label={field.label}
													value={renderValue(
														getRecordFieldValue(record, field.name),
													)}
													numeric={'type' in field && field.type === 'number'}
												/>
											))}
										</div>
									</div>
								))}
							</div>
						:	<p className='py-2 text-slate-500 text-sm'>Записей нет</p>}
					</section>
				);
			})}

			<section>
				<h3 className='mb-2 font-semibold text-slate-800'>
					История изменений{' '}
					<span className='font-normal text-slate-500'>
						({citizen.auditLog.length})
					</span>
				</h3>
				{citizen.auditLog.length ?
					<div className='space-y-3'>
						{citizen.auditLog.map((entry) => (
							<div
								key={entry.id}
								className='gap-x-8 grid md:grid-cols-2 lg:grid-cols-3 p-4 border border-slate-200 rounded-lg'>
								{auditFields.map((field) => (
									<InfoField
										key={`${entry.id}-${field.name}`}
										label={field.label}
										value={entry[field.name]}
									/>
								))}
							</div>
						))}
					</div>
				:	<p className='py-2 text-slate-500 text-sm'>Событий пока нет</p>}
			</section>
		</div>
	);
}
