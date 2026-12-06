import { Button } from './Button';

interface Props {
	page: number;
	pageCount: number;
	onPageChange: (page: number) => void;
}

export function Pagination({ page, pageCount, onPageChange }: Props) {

	return (
		<div className='flex items-center gap-2'>
			<Button
				variant='outline'
				size='sm'
				disabled={page <= 1}
				onClick={() => onPageChange(page - 1)}
			>
				Назад
			</Button>

			<span className='text-slate-500 text-sm'>
				{page} / {pageCount}
			</span>

			<Button
				variant='outline'
				size='sm'
				disabled={page >= pageCount}
				onClick={() => onPageChange(page + 1)}
			>
				Вперёд
			</Button>
		</div>
	);
}