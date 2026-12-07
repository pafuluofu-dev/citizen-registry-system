import type { Citizen } from '../../../../types/citizen';
import { InfoField } from './InfoField';

export function CitizenFamilySection({ citizen }: { citizen: Citizen }) {
	return (
		<div>
			<div className='mb-4'>
				<InfoField
					label='Семейное положение'
					value={citizen.personal.maritalStatus}
				/>
			</div>
			{citizen.relatives.length ?
				citizen.relatives.map((member) => (
					<div
						key={member.id}
						className='gap-x-8 grid md:grid-cols-2 p-4 border border-slate-100 rounded-lg'>
						<InfoField
							label='ФИО'
							value={member.fullName}
						/>

						<InfoField
							label='Дата рождения'
							value={member.birthDate}
							numeric
						/>

						<InfoField
							label='Степень родства'
							value={member.relation}
						/>

						<InfoField
							label='Дополнительная информация'
							value={member.details}
						/>
					</div>
				))
			:	<p className='bg-slate-50 p-4 rounded-lg text-slate-500 text-sm'>
					Сведения о родственниках не указаны.
				</p>
			}
		</div>
	);
}
