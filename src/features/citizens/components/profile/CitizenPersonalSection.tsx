import type { Citizen } from '../../../../types/citizen';
import { InfoField } from './InfoField';

export function CitizenPersonalSection({ citizen }: { citizen: Citizen }) {
	const { personal } = citizen;

	return (
		<div className='gap-x-8 grid md:grid-cols-2 lg:grid-cols-3'>
			<InfoField
				label='Фамилия'
				value={personal.lastName}
			/>

			<InfoField
				label='Имя'
				value={personal.firstName}
			/>

			<InfoField
				label='Отчество'
				value={personal.middleName}
			/>

			<InfoField
				label='Дата рождения'
				value={personal.birthDate}
				numeric
			/>

			<InfoField
				label='Пол'
				value={personal.gender}
			/>

			<InfoField
				label='Место рождения'
				value={personal.birthPlace}
			/>

			<InfoField
				label='Гражданство'
				value={personal.citizenship}
			/>

			<InfoField
				label='Семейное положение'
				value={personal.maritalStatus}
			/>

			<InfoField
				label='Национальность'
				value={personal.nationality}
			/>
		</div>
	);
}
