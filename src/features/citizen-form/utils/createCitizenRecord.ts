import type { Citizen } from '../../../types/citizen';
import { getLocalDateString } from '../../../utils/citizen';
import type { CitizenFormData } from '../schema';

let fallbackIdCounter = 0;

function createCitizenId() {
	const uuid = globalThis.crypto?.randomUUID?.();

	if (uuid) return `REG-${uuid.slice(0, 8).toUpperCase()}`;

	fallbackIdCounter += 1;

	return `REG-${Date.now().toString(36).toUpperCase()}-${fallbackIdCounter.toString(36).toUpperCase()}`;
}

export function createCitizenRecord(
	data: CitizenFormData,
	existing?: Citizen,
): Citizen {
	const today = getLocalDateString();
	const auditLog = existing?.auditLog ?? [];
	const auditEntryId =
		globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${auditLog.length}`;

	return {
		id: existing?.id ?? createCitizenId(),
		...data,
		auditLog: [
			...auditLog,
			{
				id: `audit-${auditEntryId}`,
				date: today,
				actor: 'Система',
				action: existing ? 'Данные обновлены' : 'Запись создана',
				comment:
					existing ?
						'Изменения сохранены через карточку гражданина.'
					:	'Карточка гражданина создана.',
			},
		],
		additional: {
			...data.additional,
			updatedAt: today,
			createdAt: existing?.additional.createdAt ?? data.additional.createdAt,
		},
	};
}
