import type { Citizen } from '../types/citizen';

export function getCitizenFullName(citizen: Citizen) {
	return `${citizen.personal.lastName} ${citizen.personal.firstName} ${citizen.personal.middleName}`;
}

export function calculateAge(birthDate: string) {
	const [year = 0, month = 1, day = 1] = birthDate.split('-').map(Number);

	const birth = new Date(year, month - 1, day);

	const today = new Date();

	let age = today.getFullYear() - birth.getFullYear();

	if (
		today.getMonth() < birth.getMonth() ||
		(today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
	)
		age -= 1;
	return age;
}

export function getLocalDateString() {
	const today = new Date();

	const year = today.getFullYear();

	const month = String(today.getMonth() + 1).padStart(2, '0');

	const day = String(today.getDate()).padStart(2, '0');

	return `${year}-${month}-${day}`;
}
