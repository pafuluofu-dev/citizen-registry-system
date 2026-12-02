import { useMemo, useState } from 'react';
import {
	Bar,
	BarChart,
	CartesianGrid,
	Cell,
	Legend,
	Pie,
	PieChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from 'recharts';
import { PageHeader } from '../components/layout/PageHeader';
import { Select } from '../components/ui/Select';
import { useCitizens } from '../context/CitizensContext';
import { ChartCard } from '../features/dashboard/components/ChartCard';
import { chartPalette } from '../features/dashboard/constants/chartPalette';

function getPeriodStartDate(period: string) {
	const now = new Date();
	if (period === 'За месяц')
		return new Date(now.getFullYear(), now.getMonth(), 1);
	if (period === 'За квартал') {
		return new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
	}
	return new Date(now.getFullYear(), 0, 1);
}

export function Analytics() {
	const { citizens } = useCitizens();
	const [period, setPeriod] = useState('За год');
	const periodCitizens = useMemo(() => {
		if (period === 'За всё время') return citizens;
		const start = getPeriodStartDate(period);
		const startDate = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;
		return citizens.filter((citizen) => citizen.registeredAt >= startDate);
	}, [citizens, period]);
	const genderData = useMemo(
		() => [
			{
				name: 'Мужчины',
				fill: chartPalette[0],
				value: periodCitizens.filter(
					(item) => item.personal.gender === 'Мужской',
				).length,
			},
			{
				name: 'Женщины',
				fill: chartPalette[1],
				value: periodCitizens.filter(
					(item) => item.personal.gender === 'Женский',
				).length,
			},
		],
		[periodCitizens],
	);
	const citizenshipData = useMemo(() => {
		const names = [
			...new Set(periodCitizens.map((item) => item.personal.citizenship)),
		];
		return names.map((name, index) => ({
			name,
			value: periodCitizens.filter((item) => item.personal.citizenship === name)
				.length,
			fill: chartPalette[index % chartPalette.length],
		}));
	}, [periodCitizens]);

	return (
		<div className='space-y-6'>
			<PageHeader
				eyebrow='Отчётность'
				title='Аналитика'
				actions={
					<Select
						value={period}
						onChange={(event) => setPeriod(event.target.value)}>
						<option>За месяц</option>
						<option>За квартал</option>
						<option>За год</option>
						<option>За всё время</option>
					</Select>
				}
			/>
			<div className='gap-6 grid lg:grid-cols-2'>
				<ChartCard title='Распределение по полу'>
					<div className='mt-5 h-72'>
						<ResponsiveContainer
							width='100%'
							height='100%'>
							<PieChart>
								<Pie
									data={genderData}
									dataKey='value'
									innerRadius={65}
									outerRadius={105}
									paddingAngle={4}
								/>
								<Legend />
								<Tooltip />
							</PieChart>
						</ResponsiveContainer>
					</div>
				</ChartCard>
				<ChartCard title='Гражданство'>
					<div className='mt-5 h-72'>
						<ResponsiveContainer
							width='100%'
							height='100%'>
							<BarChart
								data={citizenshipData}
								margin={{ left: -20 }}>
								<CartesianGrid
									stroke='#eef2f7'
									vertical={false}
								/>
								<XAxis
									dataKey='name'
									tick={{ fill: '#94a3b8', fontSize: 11 }}
									axisLine={false}
									tickLine={false}
								/>
								<YAxis
									tick={{
										fill: '#94a3b8',
										fontSize: 11,
										fontFamily: 'JetBrains Mono',
									}}
									axisLine={false}
									tickLine={false}
								/>
								<Tooltip />
								<Bar
									dataKey='value'
									radius={[4, 4, 0, 0]}>
									{citizenshipData.map((item) => (
										<Cell
											key={item.name}
											fill={item.fill}
										/>
									))}
								</Bar>
							</BarChart>
						</ResponsiveContainer>
					</div>
				</ChartCard>
			</div>
		</div>
	);
}
