import type { Citizen } from '../../../types/citizen';
import { getCitizenFullName, getLocalDateString } from '../../../utils/citizen';
import {
	getCitizenRecords,
	getRecordFieldValue,
	recordCollections,
	type RecordCollectionName,
} from '../../citizen-form/recordCollections';

function collectionSummary(
	citizen: Citizen,
	collectionName: RecordCollectionName,
) {
	const collection = recordCollections.find(
		({ name }) => name === collectionName,
	);
	if (!collection) return '';
	const records = getCitizenRecords(citizen, collection.name);
	return records
		.map((record) =>
			collection.fields
				.map(
					(field) =>
						`${field.label}: ${String(getRecordFieldValue(record, field.name) ?? '')}`,
				)
				.filter((value) => !value.endsWith(': '))
				.join(', '),
		)
		.filter(Boolean)
		.join('; ');
}

const columns: Array<[string, (citizen: Citizen) => string]> = [
	['ID', (citizen) => citizen.id],
	['ФИО', getCitizenFullName],
	['Дата рождения', (citizen) => citizen.personal.birthDate],
	['Гражданство', (citizen) => citizen.personal.citizenship],
	[
		'Номер документа',
		(citizen) =>
			citizen.documents.map((document) => document.number).join(', '),
	],
	[
		'Тип документа',
		(citizen) => citizen.documents.map((document) => document.type).join(', '),
	],
	['Основной телефон', (citizen) => citizen.contacts.primaryPhone],
	['Дополнительный телефон', (citizen) => citizen.contacts.secondaryPhone],
	['Email', (citizen) => citizen.contacts.email],
	[
		'Адрес регистрации',
		(citizen) =>
			citizen.addresses
				.filter((address) => address.type === 'Регистрация')
				.map((address) =>
					[address.city, address.street, address.house, address.apartment]
						.filter(Boolean)
						.join(', '),
				)
				.join('; '),
	],
	['Семейное положение', (citizen) => citizen.personal.maritalStatus],
	[
		'Родственники',
		(citizen) =>
			citizen.relatives
				.map((relative) => `${relative.fullName} (${relative.relation})`)
				.join('; '),
	],
	[
		'Образование',
		(citizen) =>
			citizen.education
				.map(
					(education) =>
						`${education.level}: ${education.institution}, ${education.specialty}`,
				)
				.join('; '),
	],
	[
		'Трудовая деятельность',
		(citizen) =>
			citizen.employments
				.map(
					(employment) => `${employment.organization} — ${employment.position}`,
				)
				.join('; '),
	],
	['ИНН', (citizen) => citizen.benefits.inn],
	['СНИЛС', (citizen) => citizen.benefits.snils],
	['ОМС', (citizen) => citizen.benefits.omsNumber],
	['Группа крови', (citizen) => citizen.personal.bloodGroup ?? ''],
	[
		'Экстренный контакт',
		(citizen) =>
			`${citizen.personal.emergencyContactName ?? ''} ${citizen.personal.emergencyContactPhone ?? ''}`.trim(),
	],
	[
		'Адрес регистрации (доп.)',
		(citizen) => citizen.personal.registrationPlace ?? '',
	],
	['Адрес проживания', (citizen) => citizen.personal.residencePlace ?? ''],
	['Мессенджеры', (citizen) => (citizen.personal.messengers ?? []).join(', ')],
	...recordCollections.map(
		(collection) =>
			[
				collection.label,
				(citizen: Citizen) => collectionSummary(citizen, collection.name),
			] as [string, (citizen: Citizen) => string],
	),
	['Статус', (citizen) => citizen.status],
	['Дата регистрации', (citizen) => citizen.registeredAt],
];

export function escapeCsvValue(value: string, phone = false) {
	const isRussianPhone =
		phone &&
		/^\+7[\d\s()-]+$/.test(value) &&
		value.replace(/\D/g, '').length === 11;
	const safeValue =
		!isRussianPhone && /^[\s\t\r]*[=+\-@]/.test(value) ? `'${value}` : value;

	return `"${safeValue.replaceAll('"', '""')}"`;
}

export function downloadCitizensCsv(citizens: Citizen[]) {
	const chunks: string[] = [
		'\uFEFF',
		columns.map(([label]) => escapeCsvValue(label)).join(';'),
		'\r\n',
	];
	for (let offset = 0; offset < citizens.length; offset += 500) {
		const chunk = citizens
			.slice(offset, offset + 500)
			.map((citizen) =>
				columns
					.map(([, getValue]) => {
						const value = getValue(citizen);
						const isPhone =
							value.startsWith('+7') && value.replace(/\D/g, '').length === 11;
						return escapeCsvValue(value, isPhone);
					})
					.join(';'),
			)
			.join('\r\n');
		chunks.push(chunk);
		if (offset + 500 < citizens.length) chunks.push('\r\n');
	}
	const blob = new Blob(chunks, {
		type: 'text/csv;charset=utf-8',
	});
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = `registry-citizens-${getLocalDateString()}.csv`;
	document.body.appendChild(link);
	link.click();
	link.remove();
	window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
