import type { InputHTMLAttributes } from 'react';

export function Checkbox({
	className = '',
	...props
}: InputHTMLAttributes<HTMLInputElement>) {
	return (
		<input
			{...props}
			type='checkbox'
			className={`h-4 w-4 rounded border-slate-300 text-[#1E3A8A] focus:ring-[#1E3A8A] ${className}`}
		/>
	);
}
