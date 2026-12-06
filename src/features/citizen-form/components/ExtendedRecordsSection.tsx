import {
	useFieldArray,
	useFormContext,
	type FieldArrayPath,
	type Path,
} from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { FormField } from '../../../components/ui/FormField';
import { Input } from '../../../components/ui/Input';
import type { CitizenFormData } from '../schema';
import { recordCollections } from '../recordCollections';
import { FormSectionHeader } from './FormSectionHeader';

type Collection = (typeof recordCollections)[number];

function CollectionEditor({ collection }: { collection: Collection }) {
	const { control, register, getFieldState, formState } = useFormContext<CitizenFormData>();
	const name = collection.name as FieldArrayPath<CitizenFormData>;
	const { fields, append, remove } = useFieldArray({ control, name });

	return (
		<section className='mt-5'>
			<FormSectionHeader
				title={`${collection.label} (${fields.length})`}
				action={
					<Button
						type='button'
						variant='outline'
						size='sm'
						onClick={() =>
							append({
								id: `${collection.name}-${Date.now()}`,
								...collection.empty,
							} as never)
						}>

						<Plus size={14} /> Добавить запись
					</Button>
				}
			/>
			{fields.length === 0 ?
				<p className='py-3 text-slate-500 text-sm'>Записей пока нет</p>
			:	fields.map((record, index) => (
					<div
						key={record.id}
						className='gap-3 grid md:grid-cols-2 lg:grid-cols-3 mb-3 p-4 border border-slate-100 rounded-lg'>
						{collection.fields.map((field) => {
							const path =
								`${collection.name}.${index}.${field.name}` as Path<CitizenFormData>;
							const isNumber = 'type' in field && field.type === 'number';
							const error = getFieldState(path, formState).error?.message;
							return (
								<FormField
									key={field.name}
									label={field.label}
									error={error}
									required={'required' in field && field.required}>
									<Input
										type={'type' in field ? field.type : 'text'}
										{...register(
											path,
											isNumber ?
												{
													setValueAs: (value: string) =>
														value === '' ? 0 : Number(value),
												}
											:	{},
										)}
									/>
								</FormField>
							);
						})}
						<div className='flex items-end'>
							<Button
								type='button'
								variant='ghost'
								size='sm'
								className='text-red-600'
								onClick={() => remove(index)}>

								<Trash2 size={15} /> Удалить
							</Button>
						</div>
					</div>
				))
			}
		</section>
	);
}

export function ExtendedRecordsSection() {

	return (
		<div>

			<FormSectionHeader title='Дополнительные связанные записи' />
			<p className='mb-4 text-slate-500 text-sm'>
				Добавляйте связанные сведения только при наличии данных. Журнал
				изменений формируется системой и редактированию не подлежит.
			</p>
			{recordCollections.map((collection) => (
				<CollectionEditor
					key={collection.name}
					collection={collection}
				/>
			))}
		</div>
	);
}
