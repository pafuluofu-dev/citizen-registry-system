import { useFieldArray, useFormContext } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { FormField } from '../../../components/ui/FormField';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import type { CitizenFormData } from '../schema';
import { FormSectionHeader } from './FormSectionHeader';

export function FamilyEducationSection() {
	const form = useFormContext<CitizenFormData>();
	const relatives = useFieldArray({ control: form.control, name: 'relatives' });
	const education = useFieldArray({ control: form.control, name: 'education' });
	return (
		<div className='space-y-6'>
			<FormField
				label='Семейное положение'
				error={form.formState.errors.familyStatus?.message}>
				<Select {...form.register('familyStatus')}>
					<option>Не женат / не замужем</option>
					<option>Женат / замужем</option>
					<option>В разводе</option>
					<option>Вдовец / вдова</option>
				</Select>
			</FormField>
			<section>
				<FormSectionHeader
					title='Родственники'
					action={
						<Button
							type='button'
							variant='ghost'
							onClick={() =>
								relatives.append({
									id: `relative-${Date.now()}`,
									fullName: '',
									birthDate: '',
									relation: 'Ребёнок',
									details: '',
								})
							}>
							<Plus size={15} />
							Добавить родственника
						</Button>
					}
				/>
				{relatives.fields.map((field, index) => (
					<div
						key={field.id}
						className='gap-3 grid md:grid-cols-4 mb-3 p-4 border border-slate-100 rounded-lg'>
						<FormField
							label='ФИО'
							error={
								form.formState.errors.relatives?.[index]?.fullName?.message
							}>
							<Input {...form.register(`relatives.${index}.fullName`)} />
						</FormField>
						<FormField label='Дата рождения'>
							<Input
								type='date'
								{...form.register(`relatives.${index}.birthDate`)}
							/>
						</FormField>
						<FormField
							label='Родство'
							error={
								form.formState.errors.relatives?.[index]?.relation?.message
							}>
							<Select {...form.register(`relatives.${index}.relation`)}>
								<option>Супруг / супруга</option>
								<option>Ребёнок</option>
								<option>Родитель</option>
								<option>Брат / сестра</option>
								<option>Иное</option>
							</Select>
						</FormField>
						<div className='flex gap-2'>
							<FormField
								label='Дополнительно'
								className='flex-1'>
								<Input {...form.register(`relatives.${index}.details`)} />
							</FormField>
							<Button
								type='button'
								variant='ghost'
								aria-label='Удалить родственника'
								onClick={() => relatives.remove(index)}
								className='mt-6 text-red-600'>
								<Trash2 size={16} />
							</Button>
						</div>
					</div>
				))}
				{form.formState.errors.relatives?.message && (
					<p
						role='alert'
						className='text-red-600 text-xs'>
						{form.formState.errors.relatives.message}
					</p>
				)}
			</section>
			<section>
				<FormSectionHeader
					title='Образование'
					action={
						<Button
							type='button'
							variant='ghost'
							onClick={() =>
								education.append({
									id: `edu-${Date.now()}`,
									level: 'Высшее',
									institution: '',
									specialty: '',
									qualification: '',
									enrollmentYear: '',
									graduationYear: '',
									status: 'Завершено',
								})
							}>
							<Plus size={15} />
							Добавить образование
						</Button>
					}
				/>
				{education.fields.map((field, index) => (
					<div
						key={field.id}
						className='gap-3 grid md:grid-cols-3 mb-3 p-4 border border-slate-100 rounded-lg'>
						<FormField
							label='Уровень'
							error={form.formState.errors.education?.[index]?.level?.message}>
							<Select {...form.register(`education.${index}.level`)}>
								<option>Среднее общее</option>
								<option>Среднее профессиональное</option>
								<option>Высшее</option>
								<option>Аспирантура</option>
							</Select>
						</FormField>
						<FormField
							label='Учебное заведение'
							error={
								form.formState.errors.education?.[index]?.institution?.message
							}>
							<Input {...form.register(`education.${index}.institution`)} />
						</FormField>
						<FormField
							label='Специальность'
							error={
								form.formState.errors.education?.[index]?.specialty?.message
							}>
							<Input {...form.register(`education.${index}.specialty`)} />
						</FormField>
						<FormField
							label='Квалификация'
							error={
								form.formState.errors.education?.[index]?.qualification?.message
							}>
							<Input {...form.register(`education.${index}.qualification`)} />
						</FormField>
						<FormField
							label='Год поступления'
							error={
								form.formState.errors.education?.[index]?.enrollmentYear
									?.message
							}>
							<Input
								type='number'
								{...form.register(`education.${index}.enrollmentYear`)}
							/>
						</FormField>
						<FormField
							label='Год окончания'
							error={
								form.formState.errors.education?.[index]?.graduationYear
									?.message
							}>
							<Input
								type='number'
								{...form.register(`education.${index}.graduationYear`)}
							/>
						</FormField>
						<FormField
							label='Статус обучения'
							error={form.formState.errors.education?.[index]?.status?.message}>
							<Select {...form.register(`education.${index}.status`)}>
								<option>Учится</option>
								<option>Завершено</option>
								<option>Отчислен</option>
							</Select>
						</FormField>
						<Button
							type='button'
							variant='ghost'
							aria-label='Удалить образование'
							onClick={() => education.remove(index)}
							className='self-end text-red-600'>
							<Trash2 size={16} />
						</Button>
					</div>
				))}
				{form.formState.errors.education?.message && (
					<p
						role='alert'
						className='text-red-600 text-xs'>
						{form.formState.errors.education.message}
					</p>
				)}
			</section>
		</div>
	);
}
