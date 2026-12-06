import type { WorkProject, WorkTask } from '../types/work';
import { getLocalDateString } from '../utils/citizen';

function dateOffset(days: number) {
	const date = new Date(`${getLocalDateString()}T12:00:00`);
	date.setDate(date.getDate() + days);
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export const workProjects: WorkProject[] = [
	{
		id: 'proj-reo-2026',
		name: 'Развитие системы ППК РЭО',
		department: 'Отдел цифровых решений',
		manager: 'Елена Смирнова',
		startDate: dateOffset(-90),
		endDate: dateOffset(45),
		goal: 'Обновить реестр и перевести внутренние процессы в единый портал.',
	},
	{
		id: 'proj-registry',
		name: 'Актуализация картотеки граждан',
		department: 'Управление по работе с гражданами',
		manager: 'Алексей Петров',
		startDate: dateOffset(-60),
		endDate: dateOffset(30),
		goal: 'Проверить полноту карточек и актуальность контактных сведений.',
	},
	{
		id: 'proj-services',
		name: 'Электронные услуги',
		department: 'Центр обслуживания',
		manager: 'Мария Волкова',
		startDate: dateOffset(-30),
		endDate: dateOffset(60),
		goal: 'Сократить срок обработки обращений и повысить доступность услуг.',
	},
];

export const workTasks: WorkTask[] = [
	{
		id: 'task-101',
		projectId: 'proj-reo-2026',
		name: 'Согласовать структуру раздела обращений',
		assignee: 'Ирина Белова',
		startDate: dateOffset(-10),
		dueDate: dateOffset(-1),
		status: 'Выполнена',
		onControl: false,
	},
	{
		id: 'task-102',
		projectId: 'proj-reo-2026',
		name: 'Подготовить перечень документов для карточки гражданина',
		assignee: 'Дмитрий Орлов',
		startDate: dateOffset(-5),
		dueDate: dateOffset(0),
		status: 'На проверке',
		onControl: true,
	},
	{
		id: 'task-103',
		projectId: 'proj-reo-2026',
		name: 'Описать роли и права доступа',
		assignee: 'Елена Смирнова',
		startDate: dateOffset(-4),
		dueDate: dateOffset(7),
		status: 'В работе',
		onControl: true,
	},
	{
		id: 'task-104',
		projectId: 'proj-reo-2026',
		name: 'Собрать обратную связь сотрудников',
		assignee: 'Ирина Белова',
		startDate: dateOffset(-3),
		dueDate: dateOffset(15),
		status: 'Новая',
		onControl: false,
	},
	{
		id: 'task-201',
		projectId: 'proj-registry',
		name: 'Проверить карточки с неполными адресами',
		assignee: 'Алексей Петров',
		startDate: dateOffset(-12),
		dueDate: dateOffset(-3),
		status: 'В работе',
		onControl: true,
	},
	{
		id: 'task-202',
		projectId: 'proj-registry',
		name: 'Сверить контакты с заявлениями граждан',
		assignee: 'Ольга Соколова',
		startDate: dateOffset(-6),
		dueDate: dateOffset(2),
		status: 'Новая',
		onControl: false,
	},
	{
		id: 'task-301',
		projectId: 'proj-services',
		name: 'Составить схему обработки электронного заявления',
		assignee: 'Мария Волкова',
		startDate: dateOffset(-8),
		dueDate: dateOffset(7),
		status: 'В работе',
		onControl: true,
	},
	{
		id: 'task-302',
		projectId: 'proj-services',
		name: 'Согласовать шаблоны уведомлений',
		assignee: 'Павел Кузнецов',
		startDate: dateOffset(-2),
		dueDate: dateOffset(20),
		status: 'Новая',
		onControl: false,
	},
];
