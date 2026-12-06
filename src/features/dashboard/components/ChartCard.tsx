import type { ReactNode } from 'react';

interface Props {
	title: string;
	description?: string;
	children: ReactNode;
	className?: string;
}

export function ChartCard({
	title,
	description,
	children,
	className = '',
}: Props) {

	return (
		<section className={`ui-card-padded ${className}`}>
			<h2 className='font-semibold text-slate-900'>{title}</h2>
			{description && (
				<p className='mt-1 text-slate-400 text-xs'>{description}</p>
			)}
			{children}
		</section>
	);
}
