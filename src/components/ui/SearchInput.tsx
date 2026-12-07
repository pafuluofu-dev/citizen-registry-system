import { Search } from 'lucide-react';
import type { InputHTMLAttributes } from 'react';
import { Input } from './Input';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

export function SearchInput({ className = '', ...props }: Props) {
	return (
		<label
			className={`flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400 ${className}`}>
			<Search
				size={17}
				aria-hidden='true'
			/>

			<Input
				{...props}
				type='search'
				className='bg-transparent p-0 border-0 focus:border-0 focus:ring-0 h-auto'
			/>
		</label>
	);
}
