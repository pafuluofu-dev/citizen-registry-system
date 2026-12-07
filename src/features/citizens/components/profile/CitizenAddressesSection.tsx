import type { Citizen } from '../../../../types/citizen';
import { InfoField } from './InfoField';

export function CitizenAddressesSection({ citizen }: { citizen: Citizen }) {
	return (
		<div className='space-y-3'>
			{citizen.addresses.map((address) => (
				<div
					key={address.id}
					className='gap-x-8 grid md:grid-cols-2 lg:grid-cols-3 p-4 border border-slate-100 rounded-lg'>
					<InfoField
						label='Тип адреса'
						value={address.type}
					/>

					<InfoField
						label='Страна'
						value={address.country}
					/>

					<InfoField
						label='Регион'
						value={address.region}
					/>

					<InfoField
						label='Город'
						value={address.city}
					/>

					<InfoField
						label='Улица'
						value={address.street}
					/>

					<InfoField
						label='Дом / корпус'
						value={`${address.house}${address.building ? `, корп. ${address.building}` : ''}`}
						numeric
					/>

					<InfoField
						label='Квартира'
						value={address.apartment}
						numeric
					/>

					<InfoField
						label='Почтовый индекс'
						value={address.postalCode}
						numeric
					/>
				</div>
			))}
		</div>
	);
}
