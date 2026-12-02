import { LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
	variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
	size?: 'sm' | 'md' | 'lg';
	loading?: boolean;
};

const variants = {
	primary: 'bg-[#1E3A8A] text-white hover:bg-[#172554]',
	secondary: 'bg-slate-100 text-slate-700 hover:bg-slate-200',
	outline: 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
	ghost: 'text-slate-600 hover:bg-slate-100',
	danger: 'bg-red-600 text-white hover:bg-red-700',
};

const sizes = {
	sm: 'h-8 px-3 text-xs',
	md: 'h-10 px-4 text-sm',
	lg: 'h-11 px-5 text-sm',
};

export function Button({
	variant = 'primary',
	size = 'md',
	loading = false,
	disabled,
	className = '',
	children,
	...props
}: Props) {
	return (
		<button
			{...props}
			disabled={disabled || loading}
			className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}>
			{loading && (
				<LoaderCircle
					size={16}
					className='animate-spin'
					aria-hidden='true'
				/>
			)}
			{children}
		</button>
	);
}
