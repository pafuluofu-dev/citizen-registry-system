import {
	Bar,
	BarChart,
	CartesianGrid,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from 'recharts';
import { ChartCard } from './ChartCard';

interface DistributionItem {
	name: string;
	value: number;
}

interface Props {
	title: string;
	data: DistributionItem[];
	layout?: 'horizontal' | 'vertical';
	color?: string;
}

export function DistributionChart({
	title,
	data,
	layout = 'horizontal',
	color = '#1E40AF',
}: Props) {
	const vertical = layout === 'vertical';

	return (
		<ChartCard title={title}>
			<div className='mt-5 h-56'>
				<ResponsiveContainer
					width='100%'
					height='100%'>
					<BarChart
						data={data}
						layout={vertical ? 'vertical' : 'horizontal'}
						margin={{ left: vertical ? 25 : -25 }}>
						<CartesianGrid
							stroke='#eef2f7'
							vertical={!vertical}
							horizontal={vertical}
						/>

						<XAxis
							type={vertical ? 'number' : 'category'}
							dataKey={vertical ? undefined : 'name'}
							tick={{
								fill: '#94a3b8',
								fontSize: 11,
								fontFamily: vertical ? 'JetBrains Mono' : 'Golos Text',
							}}
							axisLine={false}
							tickLine={false}
						/>

						<YAxis
							type={vertical ? 'category' : 'number'}
							dataKey={vertical ? 'name' : undefined}
							tick={{
								fill: vertical ? '#64748b' : '#94a3b8',
								fontSize: 11,
								fontFamily: vertical ? 'Golos Text' : 'JetBrains Mono',
							}}
							axisLine={false}
							tickLine={false}
						/>

						<Tooltip />

						<Bar
							dataKey='value'
							fill={color}
							radius={vertical ? [0, 4, 4, 0] : [4, 4, 0, 0]}
						/>
					</BarChart>
				</ResponsiveContainer>
			</div>
		</ChartCard>
	);
}
