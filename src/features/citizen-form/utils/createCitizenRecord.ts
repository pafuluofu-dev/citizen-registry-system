import type { Citizen } from '../../../types/citizen';
import { getLocalDateString } from '../../../utils/citizen.ts';
import type { CitizenFormData } from '../schema';

let fallbackIdCounter = 0;

function createCitizenId() {
	const uuid = globalThis.crypto?.randomUUID?.();
	if (uuid) return `CIV-${uuid.slice(0, 8).toUpperCase()}`;

	fallbackIdCounter += 1;
	return `CIV-${Date.now().toString(36).toUpperCase()}-${fallbackIdCounter.toString(36).toUpperCase()}`;
}

export function createCitizenRecord(
	data: CitizenFormData,
	existing?: Citizen,
): Citizen {
	return {
		id: existing?.id ?? createCitizenId(),
		...data,
		familyStatus: data.personal.maritalStatus,
		additional: {
			...data.additional,
			updatedAt: getLocalDateString(),
			createdAt: existing?.additional.createdAt ?? data.additional.createdAt,
		},
	};
}
