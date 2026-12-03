import { useFormContext } from 'react-hook-form';
import { FormField } from '../../../components/ui/FormField';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import type { CitizenFormData } from '../schema';

export function PersonalInfoSection() {
	const {
		register,
		formState: { errors },
	} = useFormContext<CitizenFormData>();

	const fields = errors.personal;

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
		</div>
	);
}
