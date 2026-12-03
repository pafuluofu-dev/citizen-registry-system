import { useMemo, useState } from 'react';
import { EmptyState } from '../../../../components/ui/EmptyState';
import { SearchInput } from '../../../../components/ui/SearchInput';
import { Tabs } from '../../../../components/ui/Tabs';
import type { Citizen } from '../../../../types/citizen';
import { CitizenAdditionalSection } from './CitizenAdditionalSection';
import { CitizenAddressesSection } from './CitizenAddressesSection';
import { CitizenBenefitsSection } from './CitizenBenefitsSection';
import { CitizenContactsSection } from './CitizenContactsSection';
import { CitizenDocumentsSection } from './CitizenDocumentsSection';
import { CitizenEducationSection } from './CitizenEducationSection';
import { CitizenEmploymentSection } from './CitizenEmploymentSection';
import { CitizenFamilySection } from './CitizenFamilySection';
import { CitizenPersonalSection } from './CitizenPersonalSection';

const tabs = [
	{ id: 'personal', label: 'Основные сведения' },
	{ id: 'documents', label: 'Документы' },
	{ id: 'contacts', label: 'Контакты' },
	{ id: 'addresses', label: 'Адреса' },
	{ id: 'family', label: 'Семья' },
	{ id: 'education', label: 'Образование' },
	{ id: 'employment', label: 'Трудовая деятельность' },
	{ id: 'additional', label: 'Дополнительно' },
	{ id: 'benefits', label: 'Учёт и льготы' },
];

const sectionSearchTerms: Record<string, string> = {
	personal:
		'фио фамилия имя отчество дата рождения пол гражданство место рождения',
	documents:
		'паспорт документ серия номер дата выдачи кем выдан код подразделения',
	contacts: 'телефон электронная почта email способ связи',
	addresses:
		'адрес регистрация фактический город улица дом корпус квартира индекс',
	family: 'семья родственник родство дата рождения',
	education:
		'образование вуз университет колледж специальность квалификация год поступления',
	employment:
		'работа организация должность сфера деятельности дата трудоустройства телефон',
	additional:
		'дополнительно языки квалификации водительские категории комментарии дата создания',
	benefits:
		'льготы инн снилс полис омс воинская обязанность инвалидность налоговый вычет пенсионер',
};

interface Props {
	citizen: Citizen;
	selectedTab: string;
	onTabChange: (tab: string) => void;
}

export function CitizenProfileSections({
	citizen,
	selectedTab,
	onTabChange,
}: Props) {
	const [query, setQuery] = useState('');

	const sections: Record<string, React.ReactNode> = {
		personal: <CitizenPersonalSection citizen={citizen} />,
		documents: <CitizenDocumentsSection citizen={citizen} />,
		contacts: <CitizenContactsSection citizen={citizen} />,
		addresses: <CitizenAddressesSection citizen={citizen} />,
		family: <CitizenFamilySection citizen={citizen} />,
		education: <CitizenEducationSection citizen={citizen} />,
		employment: <CitizenEmploymentSection citizen={citizen} />,
		additional: <CitizenAdditionalSection citizen={citizen} />,
		benefits: <CitizenBenefitsSection citizen={citizen} />,
	};

	const matchingTabs = useMemo(() => {
		const normalizedQuery = query.trim().toLocaleLowerCase('ru-RU');

		if (!normalizedQuery) return tabs;

		const dataBySection: Record<string, unknown> = {
			personal: citizen.personal,
			documents: citizen.documents,
			contacts: citizen.contacts,
			addresses: citizen.addresses,
			family: {
				familyStatus: citizen.familyStatus,
				relatives: citizen.relatives,
			},
			education: citizen.education,
			employment: citizen.employments,
			additional: citizen.additional,
			benefits: citizen.benefits,
		};

		return tabs.filter(({ id, label }) => {
			const searchableText = [
				label,
				sectionSearchTerms[id],
				JSON.stringify(dataBySection[id]),
			]
				.join(' ')
				.toLocaleLowerCase('ru-RU');
			return searchableText.includes(normalizedQuery);
		});
	}, [citizen, query]);

	const activeTab =
		matchingTabs.some((tab) => tab.id === selectedTab) ? selectedTab : (
			(matchingTabs[0]?.id ?? '')
		);

	return (
		<div className='bg-white border border-slate-200 rounded-xl overflow-x-auto'>
			<SearchInput
				value={query}
				onChange={(event) => setQuery(event.target.value)}
				aria-label='Поиск по параметрам карточки гражданина'
				placeholder='Найти раздел или параметр (например: ИНН, паспорт, вуз, адрес)...'
				className='mx-5 mt-5 w-[calc(100%-2.5rem)] max-w-xl'
			/>
			{matchingTabs.length > 0 ?
				<Tabs
					items={matchingTabs}
					value={activeTab}
					onChange={onTabChange}>
					{sections[activeTab]}
				</Tabs>
			:	<div className='p-5'>
					<EmptyState
						title='Совпадений не найдено'
						description='Проверьте запрос или попробуйте другое название параметра'
					/>
				</div>
			}
		</div>
	);
}
