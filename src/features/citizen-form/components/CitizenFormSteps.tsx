import { AddressesSection } from './AddressesSection';
import { DocumentsContactsSection } from './DocumentsContactsSection';
import { EmploymentAdditionalSection } from './EmploymentAdditionalSection';
import { FamilyEducationSection } from './FamilyEducationSection';
import { FormSummary } from './FormSummary';
import { PersonalInfoSection } from './PersonalInfoSection';
import { ExtendedRecordsSection } from './ExtendedRecordsSection';

export function CitizenFormSteps({ step }: { step: number }) {
	switch (step) {
		case 0:
			return <PersonalInfoSection />;
		case 1:
			return <DocumentsContactsSection />;
		case 2:
			return <AddressesSection />;
		case 3:
			return <FamilyEducationSection />;
		case 4:
			return <EmploymentAdditionalSection />;
		case 5:
			return <ExtendedRecordsSection />;
		case 6:
			return <FormSummary />;
		default:
			return null;
	}
}
