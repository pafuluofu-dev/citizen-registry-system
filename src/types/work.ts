export type WorkStatus = 'Новая' | 'В работе' | 'На проверке' | 'Выполнена';

export interface WorkProject {
	id: string;
	name: string;
	department: string;
	manager: string;
	startDate: string;
	endDate: string;
	goal: string;
}

export interface WorkTask {
	id: string;
	projectId: string;
	name: string;
	assignee: string;
	startDate: string;
	dueDate: string;
	status: WorkStatus;
	onControl: boolean;
}
