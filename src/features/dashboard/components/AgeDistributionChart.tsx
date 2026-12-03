import { Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ChartCard } from './ChartCard';

interface AgeGroup {
	name: string;
	value: number;
	fill: string;
}

export function AgeDistributionChart({ data }: { data: AgeGroup[] }) {
	return (
		<ChartCard
			title='Возрастные группы'
			description='Распределение записей'>
			<div className='mt-5 h-72'>
				<ResponsiveContainer
					width='100%'
					height='100%'>
					<PieChart>
						<Pie
							data={data}
							dataKey='value'
							innerRadius={58}
							outerRadius={92}
							paddingAngle={3}
						/>

						<Tooltip />

						<Legend />
					</PieChart>
				</ResponsiveContainer>
			</div>
		</ChartCard>
	);
}
