import { useRef, useState } from 'react';
import { ImagePlus, Trash2, UserRound } from 'lucide-react';
import { Button } from './Button';

interface Props {
	name: string;
	value?: string;
	onChange: (value?: string) => void;
}

export function AvatarUpload({ name, value, onChange }: Props) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [error, setError] = useState('');
	const initials = name
		.split(' ')
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0])
		.join('')
		.toUpperCase();

	const selectFile = (file?: File) => {
		if (!file) return;
		setError('');
		if (!file.type.startsWith('image/')) {
			setError('Выберите файл изображения.');
			return;
		}
		if (file.size > 10 * 1024 * 1024) {
			setError('Размер исходного изображения не должен превышать 10 МБ.');
			return;
		}

		void createImageBitmap(file)
			.then((image) => {
				const canvas = document.createElement('canvas');
				const size = 256;
				canvas.width = size;
				canvas.height = size;
				const cropSize = Math.min(image.width, image.height);
				const cropX = (image.width - cropSize) / 2;
				const cropY = (image.height - cropSize) / 2;
				const context = canvas.getContext('2d');
				if (!context) throw new Error('Не удалось обработать изображение.');
				context.drawImage(
					image,
					cropX,
					cropY,
					cropSize,
					cropSize,
					0,
					0,
					size,
					size,
				);
				image.close();
				onChange(canvas.toDataURL('image/jpeg', 0.82));
			})
			.catch(() =>
				setError('Не удалось обработать изображение. Выберите другой файл.'),
			);
	};

	return (
		<div className='flex items-center gap-4'>
			{value ?
				<img
					src={value}
					alt={name}
					className='border border-slate-200 rounded-full w-20 h-20 object-cover'
				/>
			:	<div className='flex justify-center items-center bg-slate-800 rounded-full w-20 h-20 font-semibold text-white'>
					{initials || (
						<UserRound
							size={28}
							aria-hidden='true'
						/>
					)}
				</div>
			}
			<div className='space-y-2'>
				<input
					ref={inputRef}
					type='file'
					accept='image/*'
					className='hidden'
					onChange={(event) => selectFile(event.target.files?.[0])}
				/>

				<Button
					type='button'
					size='sm'
					variant='outline'
					onClick={() => inputRef.current?.click()}>
					<ImagePlus size={15} />
					{value ? 'Сменить фото' : 'Загрузить фото'}
				</Button>
				{value && (
					<Button
						type='button'
						size='sm'
						variant='ghost'
						onClick={() => onChange(undefined)}>
						<Trash2 size={15} />
						Удалить
					</Button>
				)}
				{error && (
					<p
						role='alert'
						className='text-red-600 text-xs'>
						{error}
					</p>
				)}
			</div>
		</div>
	);
}
