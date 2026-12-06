import { useMemo, useState } from 'react';
import {
	Bar,
	BarChart,
	CartesianGrid,
	Legend,
	Pie,
	PieChart,
	Rectangle,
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
import { useAppeals } from '../context/AppealsContext';
import { Tabs } from '../components/ui/Tabs';
import { getLocalDateString } from '../utils/citizen';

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
	const { appeals } = useAppeals();
	const [period, setPeriod] = useState('За год');
	const [report, setReport] = useState('citizens');
	const today = getLocalDateString();
	const disciplineData = useMemo(() => {
		const names = [...new Set(appeals.map((appeal) => appeal.assignee))];
		return names.map((name) => {
			const assigned = appeals.filter((appeal) => appeal.assignee === name);
			const completed = assigned.filter(
				(appeal) => appeal.status === 'Исполнено',
			).length;
			const inWork = assigned.filter(
				(appeal) => appeal.status === 'В работе',
			).length;
			const onTime = assigned.filter(
				(appeal) =>
					appeal.completedAt !== null && appeal.completedAt <= appeal.dueDate,
			).length;
			const dueToday = assigned.filter(
				(appeal) => appeal.dueDate === today && appeal.status !== 'Исполнено',
			).length;
			const overdue = assigned.filter(
				(appeal) => appeal.dueDate < today && appeal.status !== 'Исполнено',
			).length;
			const compliance =
				completed === 0 ? 0 : Math.round((onTime / completed) * 100);
			return { name, inWork, onTime, dueToday, overdue, compliance, completed };
		});
	}, [appeals, today]);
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

			<Tabs
				items={[
					{ id: 'citizens', label: 'По картотеке граждан' },
					{ id: 'discipline', label: 'Исполнительская дисциплина' },
				]}
				value={report}
				onChange={setReport}>
				{report === 'discipline' ?
					<div className='space-y-5'>
						<div className='bg-white border border-slate-200 rounded-xl overflow-x-auto'>
							<table className='w-full text-sm text-left'>
								<thead className='bg-slate-50 text-slate-500 text-xs uppercase'>
									<tr>
										<th className='px-4 py-3'>Исполнитель</th>
										<th className='px-4 py-3'>В работе</th>
										<th className='px-4 py-3'>Исполнено в срок</th>
										<th className='px-4 py-3'>На сегодня</th>
										<th className='px-4 py-3'>Просрочено</th>
										<th className='px-4 py-3'>Соблюдение сроков</th>
									</tr>
								</thead>
								<tbody>
									{disciplineData.map((item) => (
										<tr
											key={item.name}
											className='border-slate-100 border-t'>
											<td className='px-4 py-3 font-medium text-slate-800'>
												{item.name}
											</td>
											<td className='px-4 py-3'>{item.inWork}</td>
											<td className='px-4 py-3'>{item.onTime}</td>
											<td className='px-4 py-3'>{item.dueToday}</td>
											<td className='px-4 py-3'>{item.overdue}</td>
											<td className='px-4 py-3 font-mono'>
												{item.compliance}%
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
						<ChartCard title='Исполнено и в срок'>
							<div className='mt-5 h-72'>
								<ResponsiveContainer
									width='100%'
									height='100%'>
									<BarChart
										data={disciplineData}
										margin={{ left: -10 }}>
										<CartesianGrid
											stroke='#eef2f7'
											vertical={false}
										/>
										<XAxis
											dataKey='name'
											tick={{ fill: '#64748b', fontSize: 11 }}
											axisLine={false}
											tickLine={false}
										/>
										<YAxis
											tick={{ fill: '#94a3b8', fontSize: 11 }}
											axisLine={false}
											tickLine={false}
										/>
										<Tooltip />
										<Legend />
										<Bar
											dataKey='completed'
											name='Исполнено'
											fill='#1E3A8A'
											radius={[4, 4, 0, 0]}
										/>
										<Bar
											dataKey='onTime'
											name='В срок'
											fill='#059669'
											radius={[4, 4, 0, 0]}
										/>
									</BarChart>
								</ResponsiveContainer>
							</div>
						</ChartCard>
					</div>
				:	null}
			</Tabs>

			{report === 'citizens' && (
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
										shape={(props) => (
											<Rectangle
												{...props}
												radius={[4, 4, 0, 0]}
											/>
										)}
									/>
								</BarChart>
							</ResponsiveContainer>
						</div>
					</ChartCard>
				</div>
			)}
		</div>
	);
}
