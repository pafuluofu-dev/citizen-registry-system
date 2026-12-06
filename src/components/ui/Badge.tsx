import type { ReactNode } from 'react';

type Variant = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

const variants: Record<Variant, string> = {
	neutral: 'bg-slate-100 text-slate-600',
	success: 'bg-emerald-50 text-emerald-700',
	warning: 'bg-amber-50 text-amber-700',
	danger: 'bg-red-50 text-red-700',
	info: 'bg-blue-50 text-[#1E3A8A]',
};

export function Badge({
	children,
	variant = 'neutral',
	className = '',
}: {
	children: ReactNode;
	variant?: Variant;
	className?: string;
}) {

	return (
		<span
			className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${variants[variant]} ${className}`}
		>
			{children}
		</span>
	);
}
