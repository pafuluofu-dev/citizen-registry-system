import type { Citizen } from '../../../../types/citizen';
import { InfoField } from './InfoField';

export function CitizenBenefitsSection({ citizen }: { citizen: Citizen }) {
	const { benefits } = citizen;

	return (
		<div className='gap-x-8 grid md:grid-cols-2 lg:grid-cols-3'>
			<InfoField
				label='ИНН'
				value={benefits.inn}
				numeric
			/>

			<InfoField
				label='СНИЛС'
				value={benefits.snils}
				numeric
			/>

			<InfoField
				label='Полис ОМС'
				value={benefits.omsNumber}
				numeric
			/>

			<InfoField
				label='Отношение к воинской обязанности'
				value={benefits.militaryStatus}
			/>

			<InfoField
				label='Воинское звание'
				value={benefits.militaryRank}
			/>

			<InfoField
				label='Группа инвалидности'
				value={benefits.disabilityGroup}
			/>

			<InfoField
				label='Льготная категория'
				value={benefits.benefitCategory}
			/>

			<InfoField
				label='Право на налоговый вычет'
				value={benefits.taxDeduction ? 'Да' : 'Нет'}
			/>

			<InfoField
				label='Пенсионный статус'
				value={benefits.pensioner ? 'Да' : 'Нет'}
			/>
		</div>
	);
}
