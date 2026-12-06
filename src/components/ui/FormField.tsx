import { cloneElement, isValidElement, useId, type ReactNode } from 'react';

interface Props {
	label: string;
	htmlFor?: string;
	error?: string;
	hint?: string;
	required?: boolean;
	children: ReactNode;
	className?: string;
}

export function FormField({
	label,
	htmlFor,
	error,
	hint,
	required,
	children,
	className = '',
}: Props) {
	const generatedId = useId();
	const child = isValidElement<Record<string, unknown>>(children)
		? children
		: null;
	const fieldId = htmlFor ?? generatedId;
	const control = child
		? cloneElement(child, {
				id: fieldId,
				'aria-required': required || undefined,
				'aria-invalid': error ? true : undefined,
				'aria-describedby':
					[child.props['aria-describedby'], error && `${fieldId}-error`]
						.filter(Boolean)
						.join(' ') || undefined,
			})
		: children;

	return (
		<div className={`block ${className}`}>
			<label
				htmlFor={fieldId}
				className='block mb-1.5 font-medium text-slate-700 text-sm'
			>
				{label}
				{required && <span aria-hidden='true'> *</span>}
			</label>
			{control}
			{error && (
				<p
					id={`${fieldId}-error`}
					role='alert'
					className='mt-1 text-red-600 text-xs'
				>
					{error}
				</p>
			)}
			{!error && hint && <p className='mt-1 text-slate-400 text-xs'>{hint}</p>}
		</div>
	);
}