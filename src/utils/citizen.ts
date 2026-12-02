import type { Citizen } from '../types/citizen';

export function getCitizenFullName(citizen: Citizen) {
	return `${citizen.personal.lastName} ${citizen.personal.firstName} ${citizen.personal.middleName}`;
}

export function calculateAge(birthDate: string) {
	const birth = new Date(birthDate);
	const today = new Date();
	let age = today.getFullYear() - birth.getFullYear();
	if (
		today.getMonth() < birth.getMonth() ||
		(today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
	)
		age -= 1;
	return age;
}
