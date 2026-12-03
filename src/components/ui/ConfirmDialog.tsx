import { Button } from './Button';
import { Modal } from './Modal';

interface Props {
	open: boolean;
	title: string;
	message: string;
	onCancel: () => void;
	onConfirm: () => void;
	confirmLabel?: string;
}

export function ConfirmDialog({
	open,
	title,
	message,
	onCancel,
	onConfirm,
	confirmLabel = 'Удалить',
}: Props) {
	return (
		<Modal
			open={open}
			onClose={onCancel}
			title={title}
			className='max-w-sm'>
			<p className='text-slate-500 text-sm'>{message}</p>
			<div className='flex justify-end gap-2 mt-5'>
				<Button
					type='button'
					variant='outline'
					onClick={onCancel}>
					Отмена
				</Button>

				<Button
					type='button'
					variant='danger'
					onClick={onConfirm}>
					{confirmLabel}
				</Button>
			</div>
		</Modal>
	);
}
