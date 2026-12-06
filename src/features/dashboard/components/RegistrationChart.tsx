import {
	Area,
	AreaChart,
	CartesianGrid,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from 'recharts';
import { ChartCard } from './ChartCard';

interface MonthCount {
	month: string;
	count: number;
}

export function RegistrationChart({ data }: { data: MonthCount[] }) {

	return (
		<ChartCard
			title='Регистрации граждан'
			description='Изменение за последние 6 месяцев'>
			<div className='mt-5 h-72'>
				<ResponsiveContainer
					width='100%'
					height='100%'>
					<AreaChart
						data={data}
						margin={{ left: -20, right: 8 }}>
						<defs>
							<linearGradient
								id='blueFill'
								x1='0'
								y1='0'
								x2='0'
								y2='1'>
								<stop
									offset='0%'
									stopColor='#1E40AF'
									stopOpacity={0.18}
								/>

								<stop
									offset='100%'
									stopColor='#1E40AF'
									stopOpacity={0}
								/>
							</linearGradient>
						</defs>

						<CartesianGrid
							stroke='#eef2f7'
							vertical={false}
						/>

						<XAxis
							dataKey='month'
							tick={{ fill: '#94a3b8', fontSize: 12 }}
							axisLine={false}
							tickLine={false}
						/>

						<YAxis
							tick={{
								fill: '#94a3b8',
								fontSize: 12,
								fontFamily: 'JetBrains Mono',
							}}
							axisLine={false}
							tickLine={false}
						/>

						<Tooltip />

						<Area
							type='monotone'
							dataKey='count'
							stroke='#1E40AF'
							strokeWidth={2}
							fill='url(#blueFill)'
						/>
					</AreaChart>
				</ResponsiveContainer>
			</div>
		</ChartCard>
	);
}
