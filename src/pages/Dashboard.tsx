import { Link } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { Cake, Mars, UserRoundPlus, Users, Venus } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { useCitizens } from '../context/CitizensContext';
import { AgeDistributionChart } from '../features/dashboard/components/AgeDistributionChart';
import { DistributionChart } from '../features/dashboard/components/DistributionChart';
import { RecentCitizens } from '../features/dashboard/components/RecentCitizens';
import { RegistrationChart } from '../features/dashboard/components/RegistrationChart';
import { StatCard } from '../features/dashboard/components/StatCard';
import { useDashboardData } from '../features/dashboard/hooks/useDashboardData';
import { useAppeals } from '../context/AppealsContext';
import {
	calculateAge,
	getCitizenFullName,
	getDaysUntilNextBirthday,
	getLocalDateString,
} from '../utils/citizen';
import { mockNews, type PortalNews } from '../data/mockNews';
import { Modal } from '../components/ui/Modal';
import { readWorkTasks } from '../utils/workTasksStorage';

export function Dashboard() {
	const { citizens } = useCitizens();
	const { appeals } = useAppeals();
	const [selectedNews, setSelectedNews] = useState<PortalNews | null>(null);
	const [tasks] = useState(readWorkTasks);
	const { statistics, ageData, educationData, maritalData, recent, monthly } =
		useDashboardData(citizens);
	const malePercent =
		statistics.total ?
			Math.round((statistics.male / statistics.total) * 100)
		:	0;
	const femalePercent =
		statistics.total ?
			Math.round((statistics.female / statistics.total) * 100)
		:	0;
	const todayDate = getLocalDateString();
	const upcomingBirthdays = useMemo(
		() =>
			citizens
				.map((citizen) => {
					const [, month = 1, day = 1] = citizen.personal.birthDate
						.split('-')
						.map(Number);
					const distance = getDaysUntilNextBirthday(citizen.personal.birthDate);

					return {
						citizen,
						birthday: { month, day },
						distance,
					};
				})
				.filter(({ distance }) => distance <= 14)
				.sort((a, b) => a.distance - b.distance)
				.slice(0, 6),
		[citizens],
	);
	const appealCounters = {
		new: appeals.filter((appeal) => appeal.status === 'Новое').length,
		today: appeals.filter(
			(appeal) => appeal.dueDate === todayDate && appeal.status !== 'Исполнено',
		).length,
		overdue: appeals.filter(
			(appeal) => appeal.dueDate < todayDate && appeal.status !== 'Исполнено',
		).length,
		control: appeals.filter((appeal) => appeal.onControl).length,
	};
	const activeTasks = tasks
		.filter((task) => task.status !== 'Выполнена')
		.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
	const tasksDueToday = activeTasks.filter(
		(task) => task.dueDate === todayDate,
	).length;
	const statCards = [
		{
			label: 'Всего граждан',
			value: statistics.total,
			subtitle: `Активных записей: ${statistics.active}`,
			icon: Users,
			tone: 'bg-amber-50 text-amber-700',
		},
		{
			label: 'Мужчины',
			value: statistics.male,
			subtitle: `${malePercent}% от общего реестра`,
			icon: Mars,
			tone: 'bg-blue-50 text-[#1E3A8A]',
		},
		{
			label: 'Женщины',
			value: statistics.female,
			subtitle: `${femalePercent}% от общего реестра`,
			icon: Venus,
			tone: 'bg-rose-50 text-rose-600',
		},
		{
			label: 'Новые за месяц',
			value: statistics.newMonth,
			subtitle: 'Регистрации с начала месяца',
			icon: UserRoundPlus,
			tone: 'bg-emerald-50 text-emerald-700',
		},
	];

	return (
		<div className='space-y-6'>
			<PageHeader
				title='Обзор системы'
				eyebrow='Аналитика и показатели'
				actions={
					<Link
						to='/citizens/new'
						className='ui-primary-button'>
						Добавить гражданина
					</Link>
				}
			/>

			<div className='gap-4 grid sm:grid-cols-2 xl:grid-cols-4'>
				{statCards.map((card) => (
					<StatCard
						key={card.label}
						{...card}
					/>
				))}
			</div>

			<div className='gap-6 grid lg:grid-cols-2'>
				<section className='bg-white p-5 border border-slate-200 rounded-xl'>
					<h2 className='font-semibold text-slate-900'>Задания и обращения</h2>
					<div className='mt-4'>
						<h3 className='mb-2 font-medium text-slate-600 text-sm'>
							Обращения
						</h3>
						<div className='gap-3 grid sm:grid-cols-2'>
							<Link
								to='/applications?status=Новое'
								className='bg-emerald-50 p-4 border border-emerald-200 rounded-lg'>
								<p className='text-emerald-800 text-xs'>Новые обращения</p>
								<p className='mt-1 font-bold text-emerald-800 text-2xl'>
									{appealCounters.new}
								</p>
							</Link>

							<Link
								to='/applications?due=today'
								className='bg-amber-50 p-4 border border-amber-200 rounded-lg'>
								<p className='text-amber-800 text-xs'>Обращения на сегодня</p>
								<p className='mt-1 font-bold text-amber-900 text-2xl'>
									{appealCounters.today}
								</p>
							</Link>

							<Link
								to='/applications?overdue=true'
								className='bg-rose-50 p-4 border border-rose-200 rounded-lg'>
								<p className='text-rose-800 text-xs'>Просроченные обращения</p>
								<p className='mt-1 font-bold text-rose-900 text-2xl'>
									{appealCounters.overdue}
								</p>
							</Link>

							<Link
								to='/applications?control=true'
								className='bg-violet-50 p-4 border border-violet-200 rounded-lg'>
								<p className='text-violet-800 text-xs'>Обращения на контроле</p>
								<p className='mt-1 font-bold text-violet-900 text-2xl'>
									{appealCounters.control}
								</p>
							</Link>
						</div>
					</div>
					<div className='mt-5 pt-4 border-slate-100 border-t'>
						<div className='flex justify-between items-center mb-2'>
							<h3 className='font-medium text-slate-600 text-sm'>Задачи</h3>

							<Link
								to='/work'
								className='text-[#1E3A8A] text-xs hover:underline'>
								Все задачи
							</Link>
						</div>

						<Link
							to='/work'
							className='flex justify-between items-center gap-3 bg-sky-50 px-4 py-3 border border-sky-200 rounded-lg'>
							<span className='text-sky-900 text-sm'>
								Задачи со сроком сегодня
							</span>
							<span className='font-bold text-sky-900 text-xl'>
								{tasksDueToday}
							</span>
						</Link>
						{activeTasks.length > 0 && (
							<div className='mt-2 divide-y divide-slate-100'>
								{activeTasks.slice(0, 3).map((task) => (
									<Link
										key={task.id}
										to='/work'
										className='flex justify-between gap-3 py-2 text-sm'>
										<span className='text-slate-700'>{task.name}</span>
										<span
											className={`shrink-0 ${
												task.dueDate < todayDate ? 'text-red-700'
												: task.dueDate === todayDate ? 'text-amber-800'
												: 'text-slate-500'
											}`}>
											{task.dueDate < todayDate ?
												'Просрочена'
											: task.dueDate === todayDate ?
												'Сегодня'
											:	task.dueDate}
										</span>
									</Link>
								))}
							</div>
						)}
					</div>
				</section>

				<section className='bg-white p-5 border border-slate-200 rounded-xl'>
					<div className='flex items-center gap-2'>
						<Cake
							size={18}
							className='text-[#1E3A8A]'
						/>
						<h2 className='font-semibold text-slate-900'>
							Ближайшие дни рождения
						</h2>
					</div>
					<div className='mt-3 divide-y divide-slate-100'>
						{upcomingBirthdays.length === 0 ?
							<p className='py-4 text-slate-500 text-sm'>
								В ближайшие 14 дней дней рождения нет
							</p>
						:	upcomingBirthdays.map(({ citizen, birthday, distance }) => (
								<Link
									key={citizen.id}
									to={`/citizens/${citizen.id}`}
									className='flex items-center justify-between gap-3 py-3'>
									<span>
										<span className='block font-medium text-slate-800 text-sm'>
											{getCitizenFullName(citizen)}
										</span>
										<span className='text-slate-500 text-xs'>
											{distance === 0 ? 'Сегодня' : `Через ${distance} дн.`}
										</span>
									</span>
									<span className='text-right'>
										<span className='block font-mono text-slate-700 text-sm'>
											{String(birthday.day).padStart(2, '0')}.
											{String(birthday.month).padStart(2, '0')}
										</span>
										<span className='text-slate-500 text-xs'>
											{calculateAge(citizen.personal.birthDate)} лет
										</span>
									</span>
								</Link>
							))
						}
					</div>
				</section>
			</div>

			<section className='bg-white p-5 border border-slate-200 rounded-xl'>
				<h2 className='font-semibold text-slate-900'>Новости и объявления</h2>
				<div className='gap-3 grid md:grid-cols-2 xl:grid-cols-5 mt-4'>
					{mockNews.map((news) => (
						<button
							key={news.id}
							type='button'
							onClick={() => setSelectedNews(news)}
							className='text-left p-4 border border-slate-200 rounded-lg hover:border-[#93C5FD]'>
							<p className='font-mono text-slate-400 text-xs'>{news.date}</p>
							<p className='mt-2 font-medium text-slate-800 text-sm'>
								{news.title}
							</p>
						</button>
					))}
				</div>
			</section>

			<div className='gap-6 grid xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]'>
				<RegistrationChart data={monthly} />

				<AgeDistributionChart data={ageData} />
			</div>

			<div className='gap-6 grid md:grid-cols-2'>
				<DistributionChart
					title='Уровень образования'
					data={educationData}
				/>

				<DistributionChart
					title='Семейное положение'
					data={maritalData}
					layout='vertical'
					color='#64748b'
				/>
			</div>

			<RecentCitizens citizens={recent} />

			<Modal
				open={selectedNews !== null}
				onClose={() => setSelectedNews(null)}
				title={selectedNews?.title ?? 'Новость'}
				className='max-w-lg'>
				{selectedNews && (
					<>
						<p className='font-mono text-slate-500 text-xs'>
							{selectedNews.date}
						</p>
						<p className='mt-3 text-slate-700 text-sm leading-6'>
							{selectedNews.text}
						</p>
					</>
				)}
			</Modal>
		</div>
	);
}
