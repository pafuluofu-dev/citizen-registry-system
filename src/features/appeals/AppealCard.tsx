import { Link } from 'react-router-dom';
import { FileText, ShieldCheck } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import type { Appeal } from '../../types/appeal';

interface Props {
	appeal: Appeal;
	citizenExists?: boolean;
	onStatus: (status: Appeal['status']) => void;
	onToggleControl: () => void;
}

export function AppealCard({ appeal, citizenExists = true, onStatus, onToggleControl }: Props) {

	return (
		<div className='grid gap-5 lg:grid-cols-[minmax(240px,0.8fr)_minmax(0,1.4fr)]'>
			<div className='space-y-5'>

				<section className='bg-white p-4 border border-slate-200 rounded-xl'>
					<h3 className='font-semibold text-slate-900'>
						Системная информация
					</h3>
					<dl className='mt-3 space-y-3 text-sm'>
						<div className='flex justify-between gap-3'>
							<dt className='text-slate-500'>Номер</dt>
							<dd className='font-mono font-semibold'>{appeal.number}</dd>
						</div>
						<div className='flex justify-between gap-3'>
							<dt className='text-slate-500'>Статус</dt>
							<dd>{appeal.status}</dd>
						</div>
						<div className='flex justify-between gap-3'>
							<dt className='text-slate-500'>Приоритет</dt>
							<dd>{appeal.priority}</dd>
						</div>
						<div className='flex justify-between gap-3'>
							<dt className='text-slate-500'>Регистратор</dt>
							<dd>{appeal.registrar}</dd>
						</div>
						<div className='flex justify-between gap-3'>
							<dt className='text-slate-500'>Исполнитель</dt>
							<dd>{appeal.assignee}</dd>
						</div>
						<div className='flex justify-between gap-3'>
							<dt className='text-slate-500'>Срок</dt>
							<dd className='font-mono'>{appeal.dueDate}</dd>
						</div>
						<div className='flex justify-between gap-3'>
							<dt className='text-slate-500'>Контроль</dt>
							<dd>{appeal.onControl ? 'На контроле' : 'Не установлен'}</dd>
						</div>
					</dl>
					{citizenExists ? (
						<Link
							to={`/citizens/${appeal.citizenId}`}
							className='inline-block mt-4 text-[#1E3A8A] text-sm hover:underline'>
							Открыть карточку гражданина
						</Link>
					) : (
						<p className='mt-4 text-amber-700 text-sm'>
							Гражданин удалён или отсутствует в картотеке.
						</p>
					)}
				</section>

				<section className='bg-white p-4 border border-slate-200 rounded-xl'>
					<div className='flex items-center gap-2'>

						<FileText size={17} className='text-slate-500' />
						<h3 className='font-semibold text-slate-900'>Файлы</h3>
					</div>
					{appeal.files.length === 0 ? (
						<p className='mt-3 text-slate-500 text-sm'>Файлы не приложены</p>
					) : (
						<div className='mt-3 space-y-2'>
							{appeal.files.map((file) => (
								<div
									key={file.id}
									className='flex justify-between gap-3 border-slate-100 border-b pb-2 text-sm'
								>
									<span>{file.name}</span>
									<span className='text-slate-500'>
										{Math.ceil(file.size / 1024)} КБ
									</span>
								</div>
							))}
						</div>
					)}
				</section>

				<div className='flex flex-wrap gap-2'>
					{appeal.status === 'Новое' && (
						<Button size='sm' onClick={() => onStatus('В работе')}>
							Взять в работу
						</Button>
					)}
					{appeal.status === 'В работе' && (
						<Button
							size='sm'
							variant='outline'
							onClick={() => onStatus('На согласовании')}
						>
							На согласование
						</Button>
					)}
					{appeal.status !== 'Исполнено' && (
						<Button
							size='sm'
							variant='secondary'
							onClick={() => onStatus('Исполнено')}
						>
							Исполнить
						</Button>
					)}

					<Button size='sm' variant='ghost' onClick={onToggleControl}>

						<ShieldCheck size={15} />
						{appeal.onControl ? 'Снять с контроля' : 'Поставить на контроль'}
					</Button>
				</div>
			</div>

			<section className='bg-white p-4 border border-slate-200 rounded-xl'>
				<h3 className='font-semibold text-slate-900'>
					Хронология согласования и исполнения
				</h3>
				<div className='mt-4 space-y-4'>
					{appeal.history.map((entry) => (
						<div
							key={entry.id}
							className='pl-4 border-l-2 border-slate-200'
						>
							<div className='flex flex-wrap justify-between gap-2'>
								<p className='font-medium text-slate-800 text-sm'>
									{entry.action}
								</p>
								<p className='font-mono text-slate-500 text-xs'>
									{entry.date}
								</p>
							</div>
							<p className='mt-1 text-slate-500 text-xs'>{entry.actor}</p>
							<p className='mt-2 text-slate-700 text-sm'>
								{entry.comment}
							</p>
						</div>
					))}
				</div>
			</section>
		</div>
	);
}
