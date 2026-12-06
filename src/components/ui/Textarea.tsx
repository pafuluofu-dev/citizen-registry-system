import type { TextareaHTMLAttributes } from 'react';

export function Textarea({
	className = '',
	...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {

	return (
		<textarea
			{...props}
			className={`w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15 ${className}`}
		/>
	);
}