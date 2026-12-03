import type { Citizen } from '../../../../types/citizen';
import { InfoField } from './InfoField';

export function CitizenAdditionalSection({ citizen }: { citizen: Citizen }) {
	return (
		<div className='gap-x-8 grid md:grid-cols-2'>
			<InfoField
				label='Иностранные языки'
				value={citizen.additional.languages.join(', ')}
			/>

			<InfoField
				label='Дополнительные квалификации'
				value={citizen.additional.qualifications.join(', ')}
			/>

			<InfoField
				label='Водительские категории'
				value={citizen.additional.driverCategories.join(', ')}
			/>

			<InfoField
				label='Комментарии'
				value={citizen.additional.comments}
			/>

			<InfoField
				label='Дата создания'
				value={citizen.additional.createdAt}
				numeric
			/>

			<InfoField
				label='Дата изменения'
				value={citizen.additional.updatedAt}
				numeric
			/>
		</div>
	);
}
