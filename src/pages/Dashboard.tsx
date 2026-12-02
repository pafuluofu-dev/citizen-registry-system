import { memo } from 'react';
import { Link } from 'react-router-dom';
import { UserRound, UserRoundPlus, Users, VenusAndMars } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { useCitizens } from '../context/CitizensContext';
import { AgeDistributionChart } from '../features/dashboard/components/AgeDistributionChart';
import { DistributionChart } from '../features/dashboard/components/DistributionChart';
import { RecentCitizens } from '../features/dashboard/components/RecentCitizens';
import { RegistrationChart } from '../features/dashboard/components/RegistrationChart';
import { StatCard } from '../features/dashboard/components/StatCard';
import { useDashboardData } from '../features/dashboard/hooks/useDashboardData';

export const Dashboard = memo(function Dashboard() {
	const { citizens } = useCitizens();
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
	const statCards = [
		{
			label: 'Всего граждан',
			value: statistics.total,
			subtitle: `Активных записей: ${statistics.active}`,
			icon: Users,
			tone: 'bg-blue-50 text-[#1E3A8A]',
		},
		{
			label: 'Мужчины',
			value: statistics.male,
			subtitle: `${malePercent}% от общего реестра`,
			icon: UserRound,
			tone: 'bg-teal-50 text-teal-700',
		},
		{
			label: 'Женщины',
			value: statistics.female,
			subtitle: `${femalePercent}% от общего реестра`,
			icon: VenusAndMars,
			tone: 'bg-amber-50 text-amber-700',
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
		</div>
	);
});
