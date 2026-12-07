import type { Citizen } from '../../../../types/citizen';
import { InfoField } from './InfoField';

export function CitizenEducationSection({ citizen }: { citizen: Citizen }) {
	return (
		<div className='space-y-3'>
			{citizen.education.map((item) => (
				<div
					key={item.id}
					className='gap-x-8 grid md:grid-cols-2 lg:grid-cols-3 p-4 border border-slate-100 rounded-lg'>
					<InfoField
						label='Уровень образования'
						value={item.level}
					/>

					<InfoField
						label='Учебное заведение'
						value={item.institution}
					/>

					<InfoField
						label='Специальность'
						value={item.specialty}
					/>

					<InfoField
						label='Квалификация'
						value={item.qualification}
					/>

					<InfoField
						label='Год поступления'
						value={item.enrollmentYear}
						numeric
					/>

					<InfoField
						label='Год окончания'
						value={item.graduationYear}
						numeric
					/>

					<InfoField
						label='Статус обучения'
						value={item.status}
					/>
				</div>
			))}
		</div>
	);
}
