import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
	label: string;
	to?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
	return (
		<nav
			aria-label='Навигационная цепочка'
			className='flex items-center gap-1.5 text-slate-500 text-sm'>
			{items.map((item, index) => (
				<span
					key={`${item.label}-${index}`}
					className='flex items-center gap-1.5'>
					{index > 0 && (
						<ChevronRight
							size={14}
							aria-hidden='true'
						/>
					)}
					{item.to && index < items.length - 1 ?
						<Link
							to={item.to}
							className='hover:text-slate-800'>
							{item.label}
						</Link>
					:	<span aria-current={index === items.length - 1 ? 'page' : undefined}>
							{item.label}
						</span>
					}
				</span>
			))}
		</nav>
	);
}
