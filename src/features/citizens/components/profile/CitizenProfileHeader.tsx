import { Link } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import type { Citizen } from '../../../../types/citizen';
import { calculateAge, getCitizenFullName } from '../../../../utils/citizen';
import { InfoField } from './InfoField';
import { AvatarUpload } from '../../../../components/ui/AvatarUpload';

interface Props {
	citizen: Citizen;
	onDelete: () => void;
	onAvatarChange: (value?: string) => void;
}

export function CitizenProfileHeader({
	citizen,
	onDelete,
	onAvatarChange,
}: Props) {
	return (
		<>
			<Link
				to='/citizens'
				className='flex items-center gap-2 font-medium text-slate-500 hover:text-slate-800 text-sm'>
				<ArrowLeft size={16} />К картотеке граждан
			</Link>

			<section className='bg-white p-5 border border-slate-200 rounded-xl'>
				<div className='flex flex-wrap justify-between items-start gap-4'>
					<div className='flex items-center gap-4'>
						<AvatarUpload
							name={getCitizenFullName(citizen)}
							value={citizen.avatarUrl}
							onChange={onAvatarChange}
						/>

						<div>
							<h1 className='font-bold text-slate-900 text-xl'>
								{getCitizenFullName(citizen)}
							</h1>

							<p className='mt-1 text-slate-400 text-sm'>
								<span className='font-mono'>{citizen.id}</span> ·{' '}
								{citizen.status}
							</p>
						</div>
					</div>

					<div className='flex gap-2'>
						<Link
							to={`/citizens/${citizen.id}/edit`}
							className='ui-secondary-button'>
							<Pencil size={15} />
							Редактировать
						</Link>

						<Button
							type='button'
							variant='outline'
							className='hover:bg-red-50 border-red-200 text-red-600'
							onClick={onDelete}>
							<Trash2 size={15} />
							Удалить
						</Button>
					</div>
				</div>

				<div className='gap-4 grid sm:grid-cols-2 lg:grid-cols-6 mt-5 pt-4 border-slate-100 border-t'>
					<InfoField
						label='Дата рождения'
						value={citizen.personal.birthDate}
						numeric
					/>

					<InfoField
						label='Возраст'
						value={`${calculateAge(citizen.personal.birthDate)} лет`}
						numeric
					/>

					<InfoField
						label='Пол'
						value={citizen.personal.gender}
					/>

					<InfoField
						label='Гражданство'
						value={citizen.personal.citizenship}
					/>

					<InfoField
						label='Семейное положение'
						value={citizen.personal.maritalStatus}
					/>

					<InfoField
						label='Статус записи'
						value={citizen.status}
					/>
				</div>
			</section>
		</>
	);
}
