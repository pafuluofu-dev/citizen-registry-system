import type { ReactNode } from 'react';

export function EmptyState({
	title,
	description,
	action,
}: {
	title: string;
	description?: string;
	action?: ReactNode;
}) {
	return (
		<div className='bg-white px-6 py-10 border border-slate-300 border-dashed rounded-xl text-center'>
			<h2 className='font-semibold text-slate-800'>{title}</h2>
			{description && (
				<p className='mt-1 text-slate-500 text-sm'>{description}</p>
			)}
			{action && <div className='mt-4'>{action}</div>}
		</div>
	);
}
