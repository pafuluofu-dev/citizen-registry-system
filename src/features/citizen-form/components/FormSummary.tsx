import { useFormContext } from 'react-hook-form';
import type { CitizenFormData } from '../schema';

const personalFields: {
	key: keyof CitizenFormData['personal'];
	label: string;
}[] = [
	{ key: 'lastName', label: 'Фамилия' },
	{ key: 'firstName', label: 'Имя' },
	{ key: 'middleName', label: 'Отчество' },
	{ key: 'birthDate', label: 'Дата рождения' },
	{ key: 'gender', label: 'Пол' },
	{ key: 'birthPlace', label: 'Место рождения' },
	{ key: 'citizenship', label: 'Гражданство' },
	{ key: 'maritalStatus', label: 'Семейное положение' },
	{ key: 'nationality', label: 'Национальность' },
];

export function FormSummary() {
	const { watch } = useFormContext<CitizenFormData>();

	const data = watch();

	const registrationAddress =
		data.addresses.find((address) => address.type === 'Регистрация') ??
		data.addresses[0];
	const benefitsAndStatusesCount = [
		data.benefits.benefitCategory !== 'Нет',
		data.benefits.disabilityGroup !== 'Нет',
		data.benefits.pensioner,
		data.benefits.taxDeduction,
	].filter(Boolean).length;

	const summaryItems = [
		{ label: 'Основной телефон', value: data.contacts.primaryPhone },
		{ label: 'Электронная почта', value: data.contacts.email },
		{
			label: 'Адрес регистрации',
			value:
				registrationAddress ?
					[
						registrationAddress.country,
						registrationAddress.region,
						registrationAddress.city,
						registrationAddress.street,
						registrationAddress.house,
					]
						.filter(Boolean)
						.join(', ')
				:	'',
		},
		{ label: 'Иностранные языки', value: data.additional.languages.join(', ') },
		{
			label: 'Водительские категории',
			value: data.additional.driverCategories.join(', '),
		},
		{ label: 'ИНН', value: data.benefits.inn },
		{ label: 'СНИЛС', value: data.benefits.snils },
		{ label: 'Льготная категория', value: data.benefits.benefitCategory },
	];

	return (
		<div>
			<h2 className='font-semibold text-slate-900'>
				Проверьте данные перед сохранением
			</h2>

			<div className='gap-4 grid md:grid-cols-2 lg:grid-cols-3 mt-4'>
				{personalFields.map(({ key, label }) => (
					<div
						key={key}
						className='bg-slate-50 p-3 rounded-lg'>
						<p className='text-slate-400 text-xs'>{label}</p>
						<p className='mt-1 font-medium text-slate-800 text-sm'>
							{data.personal[key] || '—'}
						</p>
					</div>
				))}
			</div>

			<div className='gap-4 grid md:grid-cols-2 lg:grid-cols-3 mt-4'>
				{summaryItems.map(({ label, value }) => (
					<div
						key={label}
						className='bg-slate-50 p-3 rounded-lg'>
						<p className='text-slate-400 text-xs'>{label}</p>
						<p className='mt-1 font-medium text-slate-800 text-sm'>
							{value || '—'}
						</p>
					</div>
				))}
			</div>

			<p className='mt-5 text-slate-500 text-sm'>
				Документов: {data.documents.length} · Адресов: {data.addresses.length} ·
				Родственников: {data.relatives.length} · Записей об образовании:{' '}
				{data.education.length} · Мест работы: {data.employments.length} · Льгот
				и статусов: {benefitsAndStatusesCount}
			</p>
		</div>
	);
}
