import type { LucideIcon } from 'lucide-react';

interface Props {
	label: string;
	value: number;
	subtitle: string;
	icon: LucideIcon;
	tone: string;
}

export function StatCard({ label, value, subtitle, icon: Icon, tone }: Props) {

	return (
		<section className='bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-5 border border-slate-200/90 rounded-xl'>
			<div className='flex justify-between items-start'>
				<div>
					<p className='font-medium text-slate-500 text-sm'>{label}</p>
					<p className='mt-2 font-mono font-bold tabular-nums text-slate-900 text-3xl tracking-tight'>
						{value.toLocaleString('ru-RU')}
					</p>
				</div>

				<div
					className={`flex h-10 w-10 items-center justify-center rounded-lg ${tone}`}>
					<Icon
						size={19}
						strokeWidth={1.9}
					/>
				</div>
			</div>

			<p className='mt-3.5 pt-3 border-slate-100 border-t text-slate-500 text-xs'>
				{subtitle}
			</p>
		</section>
	);
}
