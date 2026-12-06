import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type FieldErrors } from 'react-hook-form';
import { useCitizens } from '../../../context/CitizensContext';
import type { Citizen } from '../../../types/citizen';
import {
	citizenFormSchema,
	getCitizenFormDefaults,
	type CitizenFormData,
} from '../schema';
import { createCitizenRecord } from '../utils/createCitizenRecord';

function getStepErrors(errors: FieldErrors<CitizenFormData>) {
	return [
		Boolean(errors.personal),
		Boolean(errors.documents || errors.contacts),
		Boolean(errors.addresses),
		Boolean(errors.relatives || errors.education),
		Boolean(
			errors.employments ||
			errors.additional ||
			errors.benefits ||
			errors.status,
		),
		Boolean(
			errors.certifications ||
			errors.militaryRecords ||
			errors.benefitPayments ||
			errors.taxRecords ||
			errors.vehicles ||
			errors.properties ||
			errors.bankAccounts ||
			errors.medicalRecords ||
			errors.vaccinations ||
			errors.awards ||
			errors.penalties,
		),
		false,
	];
}

export function useCitizenForm(
	existing?: Citizen,
	onInvalidStep?: (step: number) => void,
) {
	const navigate = useNavigate();
	const { addCitizen, updateCitizen } = useCitizens();
	const [saved, setSaved] = useState(false);
	const [navigationTarget, setNavigationTarget] = useState<string | null>(null);
	const [defaultValues] = useState(() => getCitizenFormDefaults(existing));
	const form = useForm<CitizenFormData>({
		resolver: zodResolver(citizenFormSchema),
		defaultValues,
		mode: 'onBlur',
		reValidateMode: 'onChange',
		shouldFocusError: true,
	});
	const stepErrors = getStepErrors(form.formState.errors);

	useEffect(() => {
		if (!navigationTarget) return;

		const timeoutId = window.setTimeout(() => navigate(navigationTarget), 700);

		return () => window.clearTimeout(timeoutId);
	}, [navigate, navigationTarget]);

	const save = form.handleSubmit(
		(data) => {
			const citizen = createCitizenRecord(data, existing);

			if (existing) updateCitizen(citizen);
			else addCitizen(citizen);
			setSaved(true);
			setNavigationTarget(existing ? `/citizens/${citizen.id}` : '/citizens');
		},
		(errors) => {
			const firstInvalidStep = getStepErrors(errors).findIndex(Boolean);

			if (firstInvalidStep !== -1) onInvalidStep?.(firstInvalidStep);
		},
	);

	return { form, save, saved, stepErrors };
}
