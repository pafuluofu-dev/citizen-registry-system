import { getLocalDateString, toLocalDateString } from '../utils/citizen';

export interface PortalNews {
	id: string;
	title: string;
	date: string;
	text: string;
}

function dateOffset(daysAgo: number) {
	const date = new Date(`${getLocalDateString()}T12:00:00`);
	date.setDate(date.getDate() - daysAgo);
	return toLocalDateString(date);
}

export const mockNews: PortalNews[] = [
	{
		id: 'news-1',
		title: 'Обновление порядка подачи заявлений',
		date: dateOffset(1),
		text: 'В портале ППК РЭО обновлена форма регистрации обращений граждан. Рекомендуется указывать точный срок исполнения и прикладывать подтверждающие документы.',
	},
	{
		id: 'news-2',
		title: 'Плановые работы в системе',
		date: dateOffset(3),
		text: 'Технические работы по обновлению справочников планируются в ночное время. Ранее созданные карточки и обращения сохранятся без изменений.',
	},
	{
		id: 'news-3',
		title: 'Уточнение правил исполнительской отчётности',
		date: dateOffset(6),
		text: 'Исполнителям следует актуализировать статусы обращений до отправки ежемесячного отчёта. Просроченные сроки выделяются в журнале красным цветом.',
	},
	{
		id: 'news-4',
		title: 'Новые справочники льгот',
		date: dateOffset(9),
		text: 'В справочнике льгот опубликованы актуальные категории для региональных и федеральных мер поддержки.',
	},
	{
		id: 'news-5',
		title: 'Рекомендации по защите данных',
		date: dateOffset(12),
		text: 'При работе с карточками граждан используйте только необходимые сведения и не передавайте персональные данные через сторонние каналы.',
	},
];
