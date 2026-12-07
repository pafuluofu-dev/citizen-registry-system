import type { Citizen } from '../../../../types/citizen';
import { InfoField } from './InfoField';

export function CitizenContactsSection({ citizen }: { citizen: Citizen }) {
	return (
		<div className='gap-x-8 grid md:grid-cols-2'>
			<InfoField
				label='Основной телефон'
				value={citizen.contacts.primaryPhone}
				numeric
			/>

			<InfoField
				label='Дополнительный телефон'
				value={citizen.contacts.secondaryPhone}
				numeric
			/>

			<InfoField
				label='Электронная почта'
				value={citizen.contacts.email}
			/>

			<InfoField
				label='Предпочтительный способ связи'
				value={citizen.contacts.preferredContact}
			/>
		</div>
	);
}
