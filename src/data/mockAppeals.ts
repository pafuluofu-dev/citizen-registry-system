import type { Citizen } from '../types/citizen';
import type { Appeal, AppealKind, AppealPriority, AppealStatus } from '../types/appeal';
import { createSeededRandom } from '../utils/seededRandom';

function dateString(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');

	return `${year}-${month}-${day}`;
}

function validateCount(count: number): void {
	if (!Number.isInteger(count) || count < 0) {
		throw new RangeError('Количество обращений должно быть целым неотрицательным числом');
	}
}

const summaries: Record<AppealKind, string[]> = {
	'Изменение персональных данных': [
		'Заявитель просит обновить адрес регистрации.',
		'Необходимо исправить сведения о документе в карточке гражданина.',
	],
	'Уточнение документов': [
		'Нужно проверить комплект документов, приложенных к заявлению.',
		'Заявитель просит уточнить статус переданных документов.',
	],
	'Оформление льгот': [
		'Проверить право на региональную меру поддержки.',
		'Нужно уточнить дату начала выплаты.',
	],
	'Справка из реестра': [
		'Подготовить справку о сведениях, внесённых в реестр.',
		'Заявитель просит повторно направить справку.',
	],
	'Жалоба / обращение': [
		'Заявитель сообщает о задержке ответа.',
		'Просьба проверить ход рассмотрения предыдущего обращения.',
	],
};

export function generateAppeals(
	citizens: Citizen[],
	count = 48,
	offset = 0,
): Appeal[] {
	validateCount(count);

	if (!Number.isInteger(offset) || offset < 0) {
		throw new RangeError('Смещение должно быть целым неотрицательным числом');
	}
	if (citizens.length === 0) return [];

	const kinds: AppealKind[] = [
		'Изменение персональных данных',
		'Уточнение документов',
		'Оформление льгот',
		'Справка из реестра',
		'Жалоба / обращение',
	];
	const statuses: AppealStatus[] = ['Новое', 'В работе', 'На согласовании', 'Исполнено'];
	const priorities: AppealPriority[] = ['Обычный', 'Высокий', 'Срочный'];
	const assignees = ['Иванова Е.А.', 'Петров С.М.', 'Сидорова А.В.', 'Кузнецов Р.Д.', 'Николаева О.П.'];
	const today = new Date();

	return Array.from({ length: count }, (_, index) => {
		const recordIndex = offset + index;
		const random = createSeededRandom(recordIndex + 2026);
		const citizen = citizens[Math.floor(random() * citizens.length)]!;
		const kind = kinds[Math.floor(random() * kinds.length)]!;
		const status = statuses[Math.floor(random() * statuses.length)]!;
		const priority = priorities[Math.floor(random() * priorities.length)]!;
		const dueOffsets = [0, -1, -3, -7, 2, 5, 10];
		const dueOffset = dueOffsets[Math.floor(random() * dueOffsets.length)]!;
		const dueDate = new Date(today);
		dueDate.setDate(today.getDate() + dueOffset);
		const created = new Date(today);
		created.setDate(today.getDate() - (1 + Math.floor(random() * 20)));
		const completedAt = status === 'Исполнено' ? dateString(today) : null;
		const summaryOptions = summaries[kind];

		return {
			id: `appeal-${recordIndex + 1}`,
			number: `ОБР-${today.getFullYear()}-${String(10001 + recordIndex)}`,
			citizenId: citizen.id,
			kind,
			status,
			priority,
			dueDate: dateString(dueDate),
			createdAt: dateString(created),
			completedAt,
			registrar: 'Гаврилова Н.А.',
			assignee: assignees[Math.floor(random() * assignees.length)]!,
			summary: summaryOptions[Math.floor(random() * summaryOptions.length)]!,
			onControl: random() < 0.2,
			files: random() < 1 / 3
				? [{
						id: `file-${recordIndex}-1`,
						name: 'Заявление.pdf',
						size: 240_000 + Math.floor(random() * 90_000),
						uploadedAt: dateString(created),
					}]
				: [],
			history: [
				{
					id: `history-${recordIndex}-1`,
					date: dateString(created),
					actor: 'Гаврилова Н.А.',
					action: 'Обращение зарегистрировано',
					comment: 'Поступившие сведения приняты к рассмотрению.',
				},
			],
		};
	});
}
