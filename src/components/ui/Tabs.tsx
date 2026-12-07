import type { ReactNode } from 'react';

interface TabItem {
	id: string;
	label: string;
}

interface Props {
	items: TabItem[];
	value: string;
	onChange: (value: string) => void;
	children: ReactNode;
	className?: string;
}

export function Tabs({
	items,
	value,
	onChange,
	children,
	className = '',
}: Props) {
	return (
		<div className={className}>
			<div
				role='tablist'
				className='flex px-3 border-slate-100 border-b min-w-max'>
				{items.map((item) => (
					<button
						key={item.id}
						id={`tab-${item.id}`}
						role='tab'
						type='button'
						aria-selected={value === item.id}
						onClick={() => onChange(item.id)}
						className={`border-b-2 px-3 py-4 text-sm transition-colors ${value === item.id ? 'border-[#1E3A8A] font-semibold text-[#1E3A8A]' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
						{item.label}
					</button>
				))}
			</div>

			<div
				role='tabpanel'
				aria-labelledby={`tab-${value}`}
				className='p-5'>
				{children}
			</div>
		</div>
	);
}
