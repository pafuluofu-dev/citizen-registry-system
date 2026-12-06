import { useFieldArray, useFormContext } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { FormField } from '../../../components/ui/FormField';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import type { CitizenFormData } from '../schema';
import { FormSectionHeader } from './FormSectionHeader';

export function DocumentsContactsSection() {
	const form = useFormContext<CitizenFormData>();
	const documents = useFieldArray({ control: form.control, name: 'documents' });

	return (
		<div className='space-y-6'>
			<section>
				<FormSectionHeader
					title='Документы'
					action={
						<Button
							type='button'
							variant='ghost'
							onClick={() =>
								documents.append({
									id: `doc-${Date.now()}`,
									type: 'Паспорт гражданина РФ',
									series: '',
									number: '',
									issueDate: '',
									issuer: '',
									departmentCode: '',
									expiryDate: '',
								})
							}
						>
							<Plus size={15} />
							Добавить документ
						</Button>
					}
				/>
				{documents.fields.map((field, index) => (
					<div
						key={field.id}
						className='gap-3 grid md:grid-cols-3 lg:grid-cols-4 mb-3 p-4 border border-slate-100 rounded-lg'
					>
						<FormField
							label='Тип'
							error={form.formState.errors.documents?.[index]?.type?.message}
						>
							<Input {...form.register(`documents.${index}.type`)} />
						</FormField>

						<FormField
							label='Серия'
							error={form.formState.errors.documents?.[index]?.series?.message}
						>
							<Input
								className='font-mono'
								{...form.register(`documents.${index}.series`)}
							/>
						</FormField>

						<FormField
							label='Номер'
							error={form.formState.errors.documents?.[index]?.number?.message}
						>
							<Input
								className='font-mono'
								{...form.register(`documents.${index}.number`)}
							/>
						</FormField>

						<FormField
							label='Дата выдачи'
							error={
								form.formState.errors.documents?.[index]?.issueDate?.message
							}
						>
							<Input
								type='date'
								{...form.register(`documents.${index}.issueDate`)}
							/>
						</FormField>

						<FormField
							label='Кем выдан'
							error={form.formState.errors.documents?.[index]?.issuer?.message}
							className='md:col-span-2'
						>
							<Input {...form.register(`documents.${index}.issuer`)} />
						</FormField>

						<FormField
							label='Код подразделения'
							error={
								form.formState.errors.documents?.[index]?.departmentCode
									?.message
							}
						>
							<Input
								className='font-mono'
								{...form.register(`documents.${index}.departmentCode`)}
							/>
						</FormField>

						<FormField label='Срок действия'>
							<Input
								type='date'
								{...form.register(`documents.${index}.expiryDate`)}
							/>
						</FormField>

						<Button
							type='button'
							variant='ghost'
							aria-label='Удалить документ'
							onClick={() => documents.remove(index)}
							className='self-end text-red-600'
						>
							<Trash2 size={16} />
						</Button>
					</div>
				))}
				{form.formState.errors.documents?.message && (
					<p role='alert' className='text-red-600 text-xs'>
						{form.formState.errors.documents.message}
					</p>
				)}
			</section>

			<section>
				<FormSectionHeader title='Контактная информация' />

				<div className='gap-4 grid md:grid-cols-2'>
					<FormField
						label='Основной телефон'
						required
						error={form.formState.errors.contacts?.primaryPhone?.message}
					>
						<Input
							className='font-mono'
							{...form.register('contacts.primaryPhone')}
						/>
					</FormField>

					<FormField label='Дополнительный телефон'>
						<Input
							className='font-mono'
							{...form.register('contacts.secondaryPhone')}
						/>
					</FormField>

					<FormField
						label='Электронная почта'
						required
						error={form.formState.errors.contacts?.email?.message}
					>
						<Input type='email' {...form.register('contacts.email')} />
					</FormField>

					<FormField label='Предпочтительный способ связи'>
						<Select {...form.register('contacts.preferredContact')}>
							<option>Телефон</option>
							<option>Email</option>
							<option>Сообщение</option>
						</Select>
					</FormField>
				</div>
			</section>
		</div>
	);
}