import { Link } from 'react-router-dom';
import { CitizenStatusBadge } from '../../citizens/components/CitizenStatusBadge';
import type { Citizen } from '../../../types/citizen';
import { getCitizenFullName } from '../../../utils/citizen';

export function RecentCitizens({ citizens }: { citizens: Citizen[] }) {

	return (
		<section className='bg-white border border-slate-200 rounded-xl overflow-hidden'>
			<div className='flex justify-between items-center px-5 py-4 border-slate-100 border-b'>
				<div>
					<h2 className='font-semibold text-slate-900'>Последние записи</h2>
					<p className='mt-1 text-slate-400 text-xs'>
						Недавно добавленные граждане
					</p>
				</div>

				<Link
					to='/citizens'
					className='font-semibold text-[#1E3A8A] text-sm'>
					Все записи
				</Link>
			</div>
			{citizens.length === 0 ?
				<p className='p-5 text-slate-500 text-sm'>
					В картотеке пока нет записей.
				</p>
			:	<div className='overflow-x-auto'>

					<table className='w-full text-sm text-left'>
						<thead className='bg-slate-50 text-slate-400 text-xs uppercase'>
							<tr>
								<th className='px-5 py-3'>ФИО</th>
								<th className='px-5 py-3'>Дата рождения</th>
								<th className='px-5 py-3'>Дата добавления</th>
								<th className='px-5 py-3'>Статус</th>
							</tr>
						</thead>

						<tbody>
							{citizens.map((citizen) => (
								<tr
									key={citizen.id}
									className='border-slate-100 border-t'>
									<td className='px-5 py-3'>
										<Link
											to={`/citizens/${citizen.id}`}
											className='font-medium text-slate-800 hover:text-[#1E3A8A]'>
											{getCitizenFullName(citizen)}
										</Link>
									</td>

									<td className='px-5 py-3 font-mono text-slate-600'>
										{citizen.personal.birthDate}
									</td>

									<td className='px-5 py-3 font-mono text-slate-600'>
										{citizen.registeredAt}
									</td>

									<td className='px-5 py-3'>

										<CitizenStatusBadge status={citizen.status} />
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			}
		</section>
	);
}
