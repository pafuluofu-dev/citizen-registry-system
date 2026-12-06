import { useFormContext, useWatch } from 'react-hook-form';
import { useState } from 'react';
import { FormSectionHeader } from './FormSectionHeader';
import { Checkbox } from '../../../components/ui/Checkbox';
import { FormField } from '../../../components/ui/FormField';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import type { CitizenFormData } from '../schema';

export function PersonalInfoSection() {
	const [messengerInput, setMessengerInput] = useState('');
	const {
		control,
		register,
		setValue,
		getValues,
		formState: { errors },
	} = useFormContext<CitizenFormData>();
	const fields = errors.personal;
	const messengers = useWatch({ control, name: 'personal.messengers' }) ?? [];
	const standardMessengers = ['Telegram', 'WhatsApp', 'VK Мессенджер', 'Другое'];
	const messengerOptions = [
		...standardMessengers,
		...messengers.filter((messenger) => !standardMessengers.includes(messenger)),
	];

	function addMessenger() {
		const value = messengerInput.trim();
		if (!value) return;

		const current = getValues('personal.messengers') ?? [];
		if (!current.includes(value)) {
			setValue('personal.messengers', [...current, value], {
				shouldDirty: true,
				shouldTouch: true,
			});
		}
		setMessengerInput('');
	}

	return (
		<div className='gap-4 grid md:grid-cols-2 lg:grid-cols-3'>
			<FormField
				label='Фамилия'
				required
				error={fields?.lastName?.message}>
				<Input {...register('personal.lastName')} />
			</FormField>

			<FormField
				label='Имя'
				required
				error={fields?.firstName?.message}>
				<Input {...register('personal.firstName')} />
			</FormField>

			<FormField
				label='Отчество'
				required
				error={fields?.middleName?.message}>
				<Input {...register('personal.middleName')} />
			</FormField>

			<FormField
				label='Дата рождения'
				required
				error={fields?.birthDate?.message}>
				<Input
					type='date'
					{...register('personal.birthDate')}
				/>
			</FormField>

			<FormField
				label='Пол'
				required>
				<Select {...register('personal.gender')}>
					<option>Мужской</option>
					<option>Женский</option>
				</Select>
			</FormField>

			<FormField
				label='Место рождения'
				required
				error={fields?.birthPlace?.message}>
				<Input {...register('personal.birthPlace')} />
			</FormField>

			<FormField
				label='Гражданство'
				required
				error={fields?.citizenship?.message}>
				<Input {...register('personal.citizenship')} />
			</FormField>

			<FormField
				label='Семейное положение'
				required>
				<Select {...register('personal.maritalStatus')}>
					<option>Не женат / не замужем</option>
					<option>Женат / замужем</option>
					<option>В разводе</option>
					<option>Вдовец / вдова</option>
				</Select>
			</FormField>

			<FormField
				label='Национальность'
				required
				error={fields?.nationality?.message}>
				<Input {...register('personal.nationality')} />
			</FormField>
			<div className='md:col-span-2 lg:col-span-3 mt-2 pt-4 border-slate-100 border-t'>
				<FormSectionHeader title='Дополнительные контактные сведения' />
			</div>
			<FormField label='Группа крови'>
				<Input {...register('personal.bloodGroup')} />
			</FormField>
			<FormField label='Полис ОМС'>
				<Input
					className='font-mono'
					{...register('personal.omsNumber')}
				/>
			</FormField>
			<FormField label='Телефон экстренного контакта'>
				<Input
					className='font-mono'
					{...register('personal.emergencyContactPhone')}
				/>
			</FormField>
			<FormField label='Экстренный контакт'>
				<Input {...register('personal.emergencyContactName')} />
			</FormField>
			<FormField label='Адрес регистрации'>
				<Input {...register('personal.registrationPlace')} />
			</FormField>
			<FormField label='Адрес проживания'>
				<Input {...register('personal.residencePlace')} />
			</FormField>
			<div className='md:col-span-2 lg:col-span-3'>
				<p className='mb-2 font-medium text-slate-700 text-sm'>Мессенджеры</p>
				<div className='flex flex-wrap gap-4'>
					{messengerOptions.map((messenger) => (
							<label
								key={messenger}
								className='flex items-center gap-2 text-slate-700 text-sm'>
								<Checkbox
									checked={messengers.includes(messenger)}
									onChange={(event) => {
										const current = getValues('personal.messengers') ?? [];
										setValue(
											'personal.messengers',
											event.target.checked ?
												[...current, messenger]
											:	current.filter((item) => item !== messenger),
											{ shouldDirty: true },
										);
									}}
								/>
								{messenger}
							</label>
						))}
				</div>
				<div className='flex gap-2 mt-3 max-w-md'>
					<Input
						value={messengerInput}
						onChange={(event) => setMessengerInput(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === 'Enter') {
								event.preventDefault();
								addMessenger();
							}
						}}
						placeholder='Добавить другой мессенджер'
					/>
					<Button
						type='button'
						variant='outline'
						size='sm'
						onClick={addMessenger}>
						Добавить
					</Button>
				</div>
			</div>
		</div>
	);
}
