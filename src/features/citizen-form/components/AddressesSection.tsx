import { useFieldArray, useFormContext } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { FormField } from '../../../components/ui/FormField';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import type { CitizenFormData } from '../schema';
import { FormSectionHeader } from './FormSectionHeader';

export function AddressesSection() {
	const form = useFormContext<CitizenFormData>();
	const addresses = useFieldArray({ control: form.control, name: 'addresses' });

	return (
		<section>
			<FormSectionHeader
				title='Адреса'
				action={
					<Button
						type='button'
						variant='ghost'
						onClick={() =>
							addresses.append({
								id: `address-${Date.now()}`,
								type: 'Фактический',
								country: 'Российская Федерация',
								region: '',
								city: '',
								street: '',
								house: '',
								building: '',
								apartment: '',
								postalCode: '',
							})
						}
					>
						<Plus size={15} />
						Добавить адрес
					</Button>
				}
			/>
			{addresses.fields.map((field, index) => (
				<div
					key={field.id}
					className='gap-3 grid md:grid-cols-3 mb-3 p-4 border border-slate-100 rounded-lg'
				>
					<FormField label='Тип адреса'>
						<Select {...form.register(`addresses.${index}.type`)}>
							<option>Регистрация</option>
							<option>Фактический</option>
						</Select>
					</FormField>

					<FormField
						label='Страна'
						error={form.formState.errors.addresses?.[index]?.country?.message}
					>
						<Input {...form.register(`addresses.${index}.country`)} />
					</FormField>

					<FormField
						label='Регион'
						error={form.formState.errors.addresses?.[index]?.region?.message}
					>
						<Input {...form.register(`addresses.${index}.region`)} />
					</FormField>

					<FormField
						label='Город'
						error={form.formState.errors.addresses?.[index]?.city?.message}
					>
						<Input {...form.register(`addresses.${index}.city`)} />
					</FormField>

					<FormField
						label='Улица'
						error={form.formState.errors.addresses?.[index]?.street?.message}
					>
						<Input {...form.register(`addresses.${index}.street`)} />
					</FormField>

					<div className='gap-2 grid grid-cols-3'>
						<FormField
							label='Дом'
							error={form.formState.errors.addresses?.[index]?.house?.message}
						>
							<Input
								className='font-mono'
								{...form.register(`addresses.${index}.house`)}
							/>
						</FormField>

						<FormField label='Корпус'>
							<Input
								className='font-mono'
								{...form.register(`addresses.${index}.building`)}
							/>
						</FormField>

						<FormField label='Квартира'>
							<Input
								className='font-mono'
								{...form.register(`addresses.${index}.apartment`)}
							/>
						</FormField>
					</div>

					<FormField
						label='Индекс'
						error={
							form.formState.errors.addresses?.[index]?.postalCode?.message
						}
					>
						<Input
							className='font-mono'
							{...form.register(`addresses.${index}.postalCode`)}
						/>
					</FormField>

					<Button
						type='button'
						variant='ghost'
						aria-label='Удалить адрес'
						onClick={() => addresses.remove(index)}
						className='self-end text-red-600'
					>
						<Trash2 size={16} />
					</Button>
				</div>
			))}
			{form.formState.errors.addresses?.message && (
				<p role='alert' className='text-red-600 text-xs'>
					{form.formState.errors.addresses.message}
				</p>
			)}
		</section>
	);
}