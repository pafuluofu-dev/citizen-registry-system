import type { Citizen } from '../../../../types/citizen';
import { InfoField } from './InfoField';

export function CitizenEmploymentSection({ citizen }: { citizen: Citizen }) {
	return (
		<div className='space-y-3'>
			{citizen.employments.map((item) => (
				<div
					key={item.id}
					className='gap-x-8 grid md:grid-cols-2 lg:grid-cols-3 p-4 border border-slate-100 rounded-lg'>
					<InfoField
						label='Организация'
						value={item.organization}
					/>

					<InfoField
						label='Должность'
						value={item.position}
					/>

					<InfoField
						label='Сфера деятельности'
						value={item.industry}
					/>

					<InfoField
						label='Дата трудоустройства'
						value={item.startDate}
						numeric
					/>

					<InfoField
						label='Дата увольнения'
						value={item.endDate}
						numeric
					/>

					<InfoField
						label='Текущая работа'
						value={item.current ? 'Да' : 'Нет'}
					/>

					<InfoField
						label='Рабочий телефон'
						value={item.workPhone}
						numeric
					/>
				</div>
			))}
		</div>
	);
}
