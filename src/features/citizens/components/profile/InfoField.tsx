interface Props {
	label: string;
	value?: string;
	numeric?: boolean;
}

export function InfoField({ label, value, numeric = false }: Props) {

	return (
		<div className='py-3 border-slate-100 border-b'>
			<p className='text-slate-500 text-xs'>{label}</p>
			<p
				className={`mt-1 font-medium text-slate-800 text-sm${numeric ? ' font-mono' : ''}`}
			>
				{value || '—'}
			</p>
		</div>
	);
}