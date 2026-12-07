import { useEffect, useState } from 'react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Checkbox } from '../../../components/ui/Checkbox';
import { FormField } from '../../../components/ui/FormField';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Textarea } from '../../../components/ui/Textarea';
import type { CitizenFormData } from '../schema';
import { FormSectionHeader } from './FormSectionHeader';

function EmploymentFields({
	index,
	onRemove,
}: {
	index: number;
	onRemove: () => void;
}) {
	const { control, formState, getValues, register, setValue } =
		useFormContext<CitizenFormData>();
	const currentFieldName = `employments.${index}.current` as const;
	const endDateFieldName = `employments.${index}.endDate` as const;
	const current = useWatch({ control, name: currentFieldName });

	useEffect(() => {
		if (current && getValues(endDateFieldName)) {
			setValue(endDateFieldName, '', { shouldDirty: true });
		}
	}, [current, endDateFieldName, getValues, setValue]);

	return (
		<div className='gap-3 grid md:grid-cols-3 mb-3 p-4 border border-slate-100 rounded-lg'>
			<FormField
				label='Организация'
				error={formState.errors.employments?.[index]?.organization?.message}>

				<Input {...register(`employments.${index}.organization`)} />
			</FormField>

			<FormField
				label='Должность'
				error={formState.errors.employments?.[index]?.position?.message}>

				<Input {...register(`employments.${index}.position`)} />
			</FormField>

			<FormField
				label='Сфера деятельности'
				error={formState.errors.employments?.[index]?.industry?.message}>

				<Input {...register(`employments.${index}.industry`)} />
			</FormField>

			<FormField
				label='Дата трудоустройства'
				error={formState.errors.employments?.[index]?.startDate?.message}>
				<Input
					type='date'
					{...register(`employments.${index}.startDate`)}
				/>
			</FormField>

			<FormField
				label='Дата увольнения'
				required={!current}
				error={formState.errors.employments?.[index]?.endDate?.message}>
				<Input
					type='date'
					disabled={current}
					{...register(endDateFieldName)}
				/>
			</FormField>

			<FormField label='Рабочий телефон'>
				<Input
					className='font-mono'
					{...register(`employments.${index}.workPhone`)}
				/>
			</FormField>

			<label className='flex items-end gap-2 pb-2 h-10 text-slate-700 text-sm'>
				<Checkbox {...register(currentFieldName)} />
				Текущее место работы
			</label>

			<Button
				type='button'
				variant='ghost'
				aria-label='Удалить место работы'
				onClick={onRemove}
				className='self-end text-red-600'>

				<Trash2 size={16} />
			</Button>
		</div>
	);
}

export function EmploymentAdditionalSection() {
	const form = useFormContext<CitizenFormData>();
	const [newLanguage, setNewLanguage] = useState('');
	const [newQualification, setNewQualification] = useState('');
	const employments = useFieldArray({
		control: form.control,
		name: 'employments',
	});
	const languages = useWatch({
		control: form.control,
		name: 'additional.languages',
	});
	const qualifications = useWatch({
		control: form.control,
		name: 'additional.qualifications',
	});
	const driverCategories = useWatch({
		control: form.control,
		name: 'additional.driverCategories',
	});
	const addAdditionalValue = (
		field: 'languages' | 'qualifications',
		value: string,
	) => {
		const normalizedValue = value.trim();

		if (!normalizedValue) return;

		const current = form.getValues(`additional.${field}`);

		if (
			current.some(
				(item) => item.toLowerCase() === normalizedValue.toLowerCase(),
			)
		)
			return;
		form.setValue(`additional.${field}`, [...current, normalizedValue], {
			shouldDirty: true,
		});
	};

	return (
		<div>
			<section>
				<FormSectionHeader
					title='Места работы'
					action={
						<Button
							type='button'
							variant='ghost'
							onClick={() =>
								employments.append({
									id: `emp-${Date.now()}`,
									organization: '',
									position: '',
									industry: '',
									startDate: '',
									endDate: '',
									current: true,
									workPhone: '',
								})
							}>

							<Plus size={15} />
							Добавить место работы
						</Button>
					}
				/>
				{employments.fields.map((field, index) => (
					<EmploymentFields
						key={field.id}
						index={index}
						onRemove={() => employments.remove(index)}
					/>
				))}
			</section>

			<div className='gap-4 grid md:grid-cols-2 mt-6'>
				<FormField label='Комментарии'>
					<Textarea
						rows={4}
						{...form.register('additional.comments')}
					/>
				</FormField>

				<FormField label='Статус записи'>
					<Select {...form.register('status')}>
						<option>Активная</option>
						<option>На проверке</option>
						<option>Архивная</option>
					</Select>
				</FormField>
			</div>

			<section className='mt-6 pt-5 border-slate-100 border-t'>
				<FormSectionHeader title='Дополнительные сведения' />

				<div className='gap-4 grid md:grid-cols-2'>
					<div className='block'>
						<label
							htmlFor='additional-languages'
							className='block mb-1.5 font-medium text-slate-700 text-sm'>
							Иностранные языки
						</label>

						<div className='flex gap-2'>
							<Input
								id='additional-languages'
								value={newLanguage}
								onChange={(event) => setNewLanguage(event.target.value)}
								onKeyDown={(event) => {
									if (event.key === 'Enter') {
										event.preventDefault();
										addAdditionalValue('languages', newLanguage);
										setNewLanguage('');
									}
								}}
								placeholder='Например, английский'
							/>

							<Button
								type='button'
								variant='outline'
								onClick={() => {
									addAdditionalValue('languages', newLanguage);
									setNewLanguage('');
								}}>
								Добавить
							</Button>
						</div>

						<div className='flex flex-wrap gap-2 mt-2'>
							{languages.map((language) => (
								<span
									key={language}
									className='inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-full text-slate-700 text-xs'>
									{language}
									<button
										type='button'
										aria-label={`Удалить язык ${language}`}
										onClick={() =>
											form.setValue(
												'additional.languages',
												languages.filter((item) => item !== language),
												{ shouldDirty: true },
											)
										}
										className='font-semibold text-slate-500 hover:text-red-600'>
										×
									</button>
								</span>
							))}
						</div>
					</div>

					<div className='block'>
						<label
							htmlFor='additional-qualifications'
							className='block mb-1.5 font-medium text-slate-700 text-sm'>
							Дополнительные квалификации
						</label>

						<div className='flex gap-2'>
							<Input
								id='additional-qualifications'
								value={newQualification}
								onChange={(event) => setNewQualification(event.target.value)}
								onKeyDown={(event) => {
									if (event.key === 'Enter') {
										event.preventDefault();
										addAdditionalValue('qualifications', newQualification);
										setNewQualification('');
									}
								}}
								placeholder='Например, управление проектами'
							/>

							<Button
								type='button'
								variant='outline'
								onClick={() => {
									addAdditionalValue('qualifications', newQualification);
									setNewQualification('');
								}}>
								Добавить
							</Button>
						</div>

						<div className='flex flex-wrap gap-2 mt-2'>
							{qualifications.map((qualification) => (
								<span
									key={qualification}
									className='inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-full text-slate-700 text-xs'>
									{qualification}
									<button
										type='button'
										aria-label={`Удалить квалификацию ${qualification}`}
										onClick={() =>
											form.setValue(
												'additional.qualifications',
												qualifications.filter((item) => item !== qualification),
												{ shouldDirty: true },
											)
										}
										className='font-semibold text-slate-500 hover:text-red-600'>
										×
									</button>
								</span>
							))}
						</div>
					</div>
				</div>

				<div className='mt-5'>
					<p className='mb-2 font-medium text-slate-700 text-sm'>
						Водительские категории
					</p>

					<div className='flex flex-wrap gap-4'>
						{['A', 'B', 'C', 'D', 'E'].map((category) => (
							<label
								key={category}
								className='flex items-center gap-2 text-slate-700 text-sm'>
								<Checkbox
									checked={driverCategories.includes(category)}
									onChange={(event) => {
										const current = form.getValues(
											'additional.driverCategories',
										);
										form.setValue(
											'additional.driverCategories',
											event.target.checked ?
												[...current, category]
											:	current.filter((item) => item !== category),
											{ shouldDirty: true },
										);
									}}
								/>
								{category}
							</label>
						))}
					</div>
				</div>
			</section>

			<section className='mt-6 pt-5 border-slate-100 border-t'>
				<FormSectionHeader title='Учёт и льготы' />

				<div className='gap-4 grid md:grid-cols-2 lg:grid-cols-3'>
					<FormField
						label='ИНН'
						error={form.formState.errors.benefits?.inn?.message}>
						<Input
							className='font-mono'
							{...form.register('benefits.inn')}
						/>
					</FormField>

					<FormField
						label='СНИЛС'
						error={form.formState.errors.benefits?.snils?.message}>
						<Input
							className='font-mono'
							{...form.register('benefits.snils')}
						/>
					</FormField>

					<FormField label='Полис ОМС'>
						<Input
							className='font-mono'
							{...form.register('benefits.omsNumber')}
						/>
					</FormField>

					<FormField label='Отношение к воинской обязанности'>
						<Select {...form.register('benefits.militaryStatus')}>
							<option>Не военнообязанный</option>
							<option>Военнообязанный</option>
							<option>В запасе</option>
							<option>Освобождён</option>
						</Select>
					</FormField>

					<FormField label='Воинское звание'>
						<Input {...form.register('benefits.militaryRank')} />
					</FormField>

					<FormField label='Группа инвалидности'>
						<Select {...form.register('benefits.disabilityGroup')}>
							<option>Нет</option>
							<option>I группа</option>
							<option>II группа</option>
							<option>III группа</option>
						</Select>
					</FormField>

					<FormField label='Льготная категория'>
						<Select {...form.register('benefits.benefitCategory')}>
							<option>Нет</option>
							<option>Ветеран труда</option>
							<option>Многодетная семья</option>
							<option>Инвалид</option>
							<option>Пенсионер</option>
						</Select>
					</FormField>

					<label className='flex items-center gap-2 text-slate-700 text-sm'>
						<Checkbox {...form.register('benefits.taxDeduction')} />
						Право на налоговый вычет
					</label>

					<label className='flex items-center gap-2 text-slate-700 text-sm'>
						<Checkbox {...form.register('benefits.pensioner')} />
						Пенсионный статус
					</label>
				</div>
			</section>
		</div>
	);
}
