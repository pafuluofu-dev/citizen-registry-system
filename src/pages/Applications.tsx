import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { useCitizens } from '../context/CitizensContext';
import { getCitizenFullName } from '../utils/citizen';

const applications = [
	{
		id: 'З-2026-1842',
		citizen: 'Иванова Анна Александровна',
		type: 'Изменение адреса',
		date: '02.12.2026',
		status: 'На рассмотрении',
	},
	{
		id: 'З-2026-1841',
		citizen: 'Петров Дмитрий Сергеевич',
		type: 'Уточнение документов',
		date: '01.12.2026',
		status: 'Принято',
	},
	{
		id: 'З-2026-1839',
		citizen: 'Сидоров Максим Андреевич',
		type: 'Смена места работы',
		date: '30.11.2026',
		status: 'Требует данных',
	},
];

export function Applications() {
	const [query, setQuery] = useState('');

	const { citizens } = useCitizens();

	const filtered = applications.filter((item) =>
		`${item.id} ${item.citizen} ${item.type}`
			.toLowerCase()
			.includes(query.toLowerCase()),
	);

	return (
		<div className='space-y-5'>
			<PageHeader
				eyebrow='Документооборот'
				title='Заявления'
				description='Демонстрационный журнал обращений граждан'
			/>

			<div className='bg-white border border-slate-200 rounded-xl'>
				<div className='p-4 border-slate-100 border-b'>
					<label className='flex items-center gap-2 px-3 border border-slate-200 rounded-lg max-w-md h-10'>
						<Search
							size={16}
							className='text-slate-400'
						/>

						<input
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							className='outline-none w-full text-sm'
							placeholder='Поиск заявлений'
						/>
					</label>
				</div>

				<div className='overflow-x-auto'>
					<table className='w-full text-sm text-left'>
						<thead className='bg-slate-50 text-slate-400 text-xs uppercase'>
							<tr>
								<th className='px-5 py-3'>Номер</th>
								<th className='px-5 py-3'>Гражданин</th>
								<th className='px-5 py-3'>Тип заявления</th>
								<th className='px-5 py-3'>Дата</th>
								<th className='px-5 py-3'>Статус</th>
							</tr>
						</thead>

						<tbody>
							{filtered.map((item) => {
								const citizen = citizens.find(
									(candidate) => getCitizenFullName(candidate) === item.citizen,
								);

								return (
									<tr
										key={item.id}
										className='border-slate-100 border-t'>
										<td className='px-5 py-4 font-mono font-medium text-[#1E3A8A]'>
											{item.id}
										</td>

										<td className='px-5 py-4'>
											{citizen ?
												<Link
													to={`/citizens/${citizen.id}`}
													className='text-[#1E3A8A] hover:underline'>
													{item.citizen}
												</Link>
											:	item.citizen}
										</td>

										<td className='px-5 py-4 text-slate-600'>{item.type}</td>
										<td className='px-5 py-4 font-mono text-slate-600'>
											{item.date}
										</td>

										<td className='px-5 py-4'>
											<span className='bg-slate-100 px-2.5 py-1 rounded-full text-slate-600 text-xs'>
												{item.status}
											</span>
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
}
