import type { SelectHTMLAttributes } from 'react';

export function Select({
	className = '',
	children,
	...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
	return (
		<select
			{...props}
			className={`ui-input ${className}`}>
			{children}
		</select>
	);
}
