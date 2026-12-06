import type { ReactNode } from 'react';

interface Props {
	title: string;
	eyebrow?: string;
	description?: string;
	actions?: ReactNode;
}

export function PageHeader({ title, eyebrow, description, actions }: Props) {

	return (
		<div className='flex flex-wrap justify-between items-end gap-3'>
			<div>
				{eyebrow && (
					<p className='mb-1 font-semibold text-slate-400 text-xs uppercase tracking-[0.16em]'>
						{eyebrow}
					</p>
				)}
				<h1 className='ui-page-title'>{title}</h1>
				{description && (
					<p className='mt-1 text-slate-500 text-sm'>{description}</p>
				)}
			</div>
			{actions && <div className='flex gap-2'>{actions}</div>}
		</div>
	);
}