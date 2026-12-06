import { z } from 'zod';
import type { Citizen } from '../types/citizen';

export const CITIZENS_STORAGE_KEY = 'registry-citizens';

export const citizenStorageSchema = z.object({
	id: z.string(),
	avatarUrl: z.string().optional(),
	personal: z.object({
		lastName: z.string(),
		firstName: z.string(),
		middleName: z.string(),
		birthDate: z.string(),
		gender: z.enum(['Мужской', 'Женский']),
		birthPlace: z.string(),
		citizenship: z.string(),
		maritalStatus: z.string(),
		nationality: z.string(),
		bloodGroup: z.string().optional(),
		omsNumber: z.string().optional(),
		registrationPlace: z.string().optional(),
		residencePlace: z.string().optional(),
		emergencyContactName: z.string().optional(),
		emergencyContactPhone: z.string().optional(),
		messengers: z.array(z.string()).optional(),
	}),
	documents: z.array(z.object({
		id: z.string(),
		type: z.string(),
		series: z.string(),
		number: z.string(),
		issueDate: z.string(),
		issuer: z.string(),
		departmentCode: z.string(),
		expiryDate: z.string(),
	})),
	contacts: z.object({
		primaryPhone: z.string(),
		secondaryPhone: z.string(),
		email: z.string(),
		preferredContact: z.enum(['Телефон', 'Email', 'Сообщение']),
	}),
	addresses: z.array(z.object({
		id: z.string(),
		type: z.enum(['Регистрация', 'Фактический']),
		country: z.string(),
		region: z.string(),
		city: z.string(),
		street: z.string(),
		house: z.string(),
		building: z.string(),
		apartment: z.string(),
		postalCode: z.string(),
	})),
	relatives: z.array(z.object({
		id: z.string(),
		fullName: z.string(),
		birthDate: z.string(),
		relation: z.string(),
		details: z.string(),
	})),
	education: z.array(z.object({
		id: z.string(),
		level: z.string(),
		institution: z.string(),
		specialty: z.string(),
		qualification: z.string(),
		enrollmentYear: z.string(),
		graduationYear: z.string(),
		status: z.enum(['Учится', 'Завершено', 'Отчислен']),
	})),
	employments: z.array(z.object({
		id: z.string(),
		organization: z.string(),
		position: z.string(),
		industry: z.string(),
		startDate: z.string(),
		endDate: z.string(),
		current: z.boolean(),
		workPhone: z.string(),
	})),
	certifications: z.array(z.object({ id: z.string(), name: z.string(), issuer: z.string(), issueDate: z.string(), expiryDate: z.string(), number: z.string() })).default([]),
	militaryRecords: z.array(z.object({ id: z.string(), registrationNumber: z.string(), commission: z.string(), rank: z.string(), category: z.string(), validUntil: z.string() })).default([]),
	benefitPayments: z.array(z.object({ id: z.string(), category: z.string(), type: z.string(), amount: z.number(), startDate: z.string(), endDate: z.string(), status: z.string() })).default([]),
	taxRecords: z.array(z.object({ id: z.string(), year: z.number(), type: z.string(), amount: z.number(), status: z.string(), authority: z.string() })).default([]),
	vehicles: z.array(z.object({ id: z.string(), type: z.string(), brand: z.string(), model: z.string(), registrationNumber: z.string(), vin: z.string() })).default([]),
	properties: z.array(z.object({ id: z.string(), type: z.string(), address: z.string(), cadastralNumber: z.string(), area: z.number(), ownershipShare: z.number() })).default([]),
	bankAccounts: z.array(z.object({ id: z.string(), bankName: z.string(), accountNumber: z.string(), bik: z.string(), currency: z.string() })).default([]),
	medicalRecords: z.array(z.object({ id: z.string(), type: z.string(), policyNumber: z.string(), clinic: z.string(), date: z.string(), result: z.string(), nextDate: z.string() })).default([]),
	vaccinations: z.array(z.object({ id: z.string(), name: z.string(), date: z.string(), dose: z.string(), clinic: z.string() })).default([]),
	awards: z.array(z.object({ id: z.string(), name: z.string(), issuer: z.string(), date: z.string(), number: z.string() })).default([]),
	penalties: z.array(z.object({ id: z.string(), type: z.string(), date: z.string(), authority: z.string(), status: z.string(), amount: z.number() })).default([]),
	auditLog: z.array(z.object({ id: z.string(), date: z.string(), actor: z.string(), action: z.string(), comment: z.string() })).default([]),
	additional: z.object({
		languages: z.array(z.string()),
		qualifications: z.array(z.string()),
		driverCategories: z.array(z.string()),
		comments: z.string(),
		createdAt: z.string(),
		updatedAt: z.string(),
	}),
	benefits: z.object({
		inn: z.string(),
		snils: z.string(),
		omsNumber: z.string(),
		militaryStatus: z.enum(['Не военнообязанный', 'Военнообязанный', 'В запасе', 'Освобождён']),
		militaryRank: z.string(),
		disabilityGroup: z.enum(['Нет', 'I группа', 'II группа', 'III группа']),
		benefitCategory: z.enum(['Нет', 'Ветеран труда', 'Многодетная семья', 'Инвалид', 'Пенсионер']),
		taxDeduction: z.boolean(),
		pensioner: z.boolean(),
	}),
	status: z.enum(['Активная', 'На проверке', 'Архивная']),
	registeredAt: z.string(),
});

export interface CitizenStoragePayload {
	version: 1;
	items: Citizen[];
}

export function parseCitizenStoragePayload(raw: string): Citizen[] {
	const parsed: unknown = JSON.parse(raw);

	let items: unknown[];
	if (Array.isArray(parsed)) {
		items = parsed;
	} else if (
		typeof parsed === 'object' &&
		parsed !== null &&
		'version' in parsed &&
		'items' in parsed &&
		parsed.version === 1 &&
		Array.isArray(parsed.items)
	) {
		items = parsed.items;
	} else {
		throw new Error('Сохранённые данные имеют неверный формат.');
	}

	return items.flatMap((item) => {
		const result = citizenStorageSchema.safeParse(item);
		return result.success ? [result.data as Citizen] : [];
	});
}

export function serializeCitizenStoragePayload(citizens: Citizen[]): string {
	const payload: CitizenStoragePayload = { version: 1, items: citizens };

	return JSON.stringify(payload);
}

