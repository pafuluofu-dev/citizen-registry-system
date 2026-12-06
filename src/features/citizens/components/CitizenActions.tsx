import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2 } from 'lucide-react';

interface Props {
	citizenId: string;
	onDelete: (citizenId: string) => void;
}

export function CitizenActions({ citizenId, onDelete }: Props) {

	return (
		<div className='flex justify-end items-center gap-1'>
			<Link
				to={`/citizens/${citizenId}`}
				className='hover:bg-slate-100 p-1.5 rounded-md text-slate-400 hover:text-slate-700'
				aria-label='Просмотреть'
			>

				<Eye size={16} />
			</Link>

			<Link
				to={`/citizens/${citizenId}/edit`}
				className='hover:bg-slate-100 p-1.5 rounded-md text-slate-400 hover:text-slate-700'
				aria-label='Редактировать'
			>

				<Pencil size={16} />
			</Link>

			<button
				onClick={() => onDelete(citizenId)}
				className='hover:bg-red-50 p-1.5 rounded-md text-slate-400 hover:text-red-600'
				aria-label='Удалить'
			>

				<Trash2 size={16} />
			</button>
		</div>
	);
}