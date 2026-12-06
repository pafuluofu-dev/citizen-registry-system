export type AppealKind =
	| 'Изменение персональных данных'
	| 'Уточнение документов'
	| 'Оформление льгот'
	| 'Справка из реестра'
	| 'Жалоба / обращение';

export type AppealStatus =
	| 'Новое'
	| 'В работе'
	| 'На согласовании'
	| 'Исполнено';

export type AppealPriority = 'Обычный' | 'Высокий' | 'Срочный';

export interface AppealFile {
	id: string;
	name: string;
	size: number;
	uploadedAt: string;
}

export interface AppealHistoryEntry {
	id: string;
	date: string;
	actor: string;
	action: string;
	comment: string;
}

export interface Appeal {
	id: string;
	number: string;
	citizenId: string;
	kind: AppealKind;
	status: AppealStatus;
	priority: AppealPriority;
	dueDate: string;
	createdAt: string;
	completedAt: string | null;
	registrar: string;
	assignee: string;
	summary: string;
	onControl: boolean;
	files: AppealFile[];
	history: AppealHistoryEntry[];
}
