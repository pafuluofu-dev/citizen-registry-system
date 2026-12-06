import type { Citizen } from '../../../types/citizen';
import { getCitizenFullName, getLocalDateString } from '../../../utils/citizen';

const columns: Array<[string, (citizen: Citizen) => string]> = [
	['ID', (citizen) => citizen.id],
	['ФИО', getCitizenFullName],
	['Дата рождения', (citizen) => citizen.personal.birthDate],
	['Гражданство', (citizen) => citizen.personal.citizenship],
	['Документы', (citizen) => JSON.stringify(citizen.documents)],
	['Контакты', (citizen) => JSON.stringify(citizen.contacts)],
	['Адреса', (citizen) => JSON.stringify(citizen.addresses)],
	['Семейное положение', (citizen) => citizen.personal.maritalStatus],
	['Родственники', (citizen) => JSON.stringify(citizen.relatives)],
	['Образование', (citizen) => JSON.stringify(citizen.education)],
	['Трудовая деятельность', (citizen) => JSON.stringify(citizen.employments)],
	['Дополнительные сведения', (citizen) => JSON.stringify(citizen.additional)],
	['Учёт и льготы', (citizen) => JSON.stringify(citizen.benefits)],
	['Статус', (citizen) => citizen.status],
	['Дата регистрации', (citizen) => citizen.registeredAt],
];

function escapeCsvValue(value: string) {
	const safeValue = /^[\s\t\r]*[=+\-@]/.test(value) ? `'${value}` : value;

	return `"${safeValue.replaceAll('"', '""')}"`;
}

export function downloadCitizensCsv(citizens: Citizen[]) {
	const csv = [
		columns.map(([label]) => escapeCsvValue(label)).join(';'),
		...citizens.map((citizen) =>
			columns
				.map(([, getValue]) => escapeCsvValue(getValue(citizen)))
				.join(';'),
		),
	].join('\r\n');
	const blob = new Blob([`\uFEFF${csv}`], {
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