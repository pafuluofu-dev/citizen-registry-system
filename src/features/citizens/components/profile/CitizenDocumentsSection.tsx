import type { Citizen } from '../../../../types/citizen';
import { InfoField } from './InfoField';

export function CitizenDocumentsSection({ citizen }: { citizen: Citizen }) {
	return (
		<div className='space-y-3'>
			{citizen.documents.map((document) => (
				<div
					key={document.id}
					className='gap-x-8 grid md:grid-cols-2 lg:grid-cols-3 p-4 border border-slate-100 rounded-lg'>
					<InfoField
						label='Тип документа'
						value={document.type}
					/>

					<InfoField
						label='Серия'
						value={document.series}
						numeric
					/>

					<InfoField
						label='Номер'
						value={document.number}
						numeric
					/>

					<InfoField
						label='Дата выдачи'
						value={document.issueDate}
						numeric
					/>

					<InfoField
						label='Кем выдан'
						value={document.issuer}
					/>

					<InfoField
						label='Код подразделения'
						value={document.departmentCode}
						numeric
					/>

					<InfoField
						label='Срок действия'
						value={document.expiryDate}
						numeric
					/>
				</div>
			))}
		</div>
	);
}
