import type { ReactNode } from 'react';

export function FormSectionHeader({
	title,
	action,
}: {
	title: string;
	action?: ReactNode;
}) {

	return (
		<div className='flex justify-between items-center mb-3'>
			<h2 className='font-semibold text-slate-900'>{title}</h2>
			{action}
		</div>
	);
}
