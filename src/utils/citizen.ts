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
	return toLocalDateString(new Date());
}

export function toLocalDateString(date: Date) {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');

	return `${year}-${month}-${day}`;
}

export function getDaysUntilNextBirthday(
	birthDate: string,
	today = new Date(),
) {
	const [, birthMonth = 1, birthDay = 1] = birthDate.split('-').map(Number);
	const todayDate = Date.UTC(
		today.getFullYear(),
		today.getMonth(),
		today.getDate(),
	);
	let nextBirthday = Date.UTC(today.getFullYear(), birthMonth - 1, birthDay);

	if (nextBirthday < todayDate) {
		nextBirthday = Date.UTC(today.getFullYear() + 1, birthMonth - 1, birthDay);
	}

	return Math.round((nextBirthday - todayDate) / 86_400_000);
}
