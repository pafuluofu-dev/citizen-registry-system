import { z } from 'zod';
import { citizenFormSchema } from '../features/citizen-form/schema';
import type { Citizen } from '../types/citizen';

export const CITIZENS_STORAGE_KEY = 'registry-citizens';

const storedCollections = {
	certifications: z
		.array(
			citizenFormSchema.shape.certifications.element.extend({
				name: z.string(),
			}),
		)
		.default([]),
	militaryRecords: z
		.array(
			citizenFormSchema.shape.militaryRecords.element.extend({
				registrationNumber: z.string(),
			}),
		)
		.default([]),
	benefitPayments: z
		.array(
			citizenFormSchema.shape.benefitPayments.element.extend({
				category: z.string(),
			}),
		)
		.default([]),
	taxRecords: z
		.array(
			citizenFormSchema.shape.taxRecords.element.extend({ type: z.string() }),
		)
		.default([]),
	vehicles: z
		.array(
			citizenFormSchema.shape.vehicles.element.extend({ type: z.string() }),
		)
		.default([]),
	properties: z
		.array(
			citizenFormSchema.shape.properties.element.extend({ type: z.string() }),
		)
		.default([]),
	bankAccounts: z
		.array(
			citizenFormSchema.shape.bankAccounts.element.extend({
				bankName: z.string(),
			}),
		)
		.default([]),
	medicalRecords: z
		.array(
			citizenFormSchema.shape.medicalRecords.element.extend({
				type: z.string(),
			}),
		)
		.default([]),
	vaccinations: z
		.array(
			citizenFormSchema.shape.vaccinations.element.extend({ name: z.string() }),
		)
		.default([]),
	awards: z
		.array(citizenFormSchema.shape.awards.element.extend({ name: z.string() }))
		.default([]),
	penalties: z
		.array(
			citizenFormSchema.shape.penalties.element.extend({ type: z.string() }),
		)
		.default([]),
};

export const citizenStorageSchema = citizenFormSchema.extend({
	id: z.string(),
	registeredAt: z.string(),
	...storedCollections,
	auditLog: citizenFormSchema.shape.auditLog.default([]),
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

	const validItems: Citizen[] = [];
	let invalidCount = 0;
	for (const item of items) {
		const result = citizenStorageSchema.safeParse(item);
		if (result.success) validItems.push(result.data as Citizen);
		else invalidCount += 1;
	}

	if (invalidCount > 0) {
		throw new Error(
			`Не удалось загрузить все записи картотеки: ${invalidCount} из ${items.length} имеют неверный формат.`,
		);
	}

	return validItems;
}

export function serializeCitizenStoragePayload(citizens: Citizen[]): string {
	const payload: CitizenStoragePayload = { version: 1, items: citizens };
	return JSON.stringify(payload);
}
