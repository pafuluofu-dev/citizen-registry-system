import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Citizen } from '../../../types/citizen';
import { calculateAge, getCitizenFullName } from '../../../utils/citizen';

export interface CitizenFilterValues {
	query: string;
	gender: string;
	marital: string;
	education: string;
	status: string;
	age: string;
}

const initialFilters: CitizenFilterValues = {
	query: '',
	gender: '',
	marital: '',
	education: '',
	status: '',
	age: '',
};

export function useCitizenFilters(citizens: Citizen[]) {
	const [searchParams, setSearchParams] = useSearchParams();
	const queryFromUrl = searchParams.get('q') ?? '';
	const [queryInput, setQueryInput] = useState(queryFromUrl);
	const syncedQuery = useRef(queryFromUrl);
	const lastWrittenQuery = useRef<string | null>(null);
	const [filters, setFilters] = useState(initialFilters);
	const currentFilters = { ...filters, query: queryInput };
	const deferredQuery = useDeferredValue(currentFilters.query);

	useEffect(() => {
		if (syncedQuery.current === queryFromUrl) return;

		syncedQuery.current = queryFromUrl;
		if (lastWrittenQuery.current === queryFromUrl) {
			lastWrittenQuery.current = null;
			return;
		}

		lastWrittenQuery.current = null;
		setQueryInput(queryFromUrl);
	}, [queryFromUrl]);

	useEffect(() => {
		if (queryInput === queryFromUrl) return;

		const timeoutId = window.setTimeout(() => {
			lastWrittenQuery.current = queryInput;
			setSearchParams(
				(current) => {
					const next = new URLSearchParams(current);

					if (queryInput.trim()) next.set('q', queryInput);
					else next.delete('q');

					return next;
				},
				{ replace: true },
			);
		}, 150);

		return () => window.clearTimeout(timeoutId);
	}, [queryFromUrl, queryInput, setSearchParams]);

	const filteredCitizens = useMemo(() => {
		const query = deferredQuery.trim().toLowerCase();

		return citizens.filter((citizen) => {
			const age = calculateAge(citizen.personal.birthDate);
			const matchesAge =
				!currentFilters.age ||
				(currentFilters.age === '18-30' && age >= 18 && age <= 30) ||
				(currentFilters.age === '31-45' && age >= 31 && age <= 45) ||
				(currentFilters.age === '46-60' && age >= 46 && age <= 60) ||
				(currentFilters.age === '60+' && age > 60);

			return (
				(!query ||
					getCitizenFullName(citizen).toLowerCase().includes(query) ||
					citizen.id.toLowerCase().includes(query) ||
					citizen.contacts.primaryPhone.toLowerCase().includes(query) ||
					citizen.contacts.secondaryPhone.toLowerCase().includes(query) ||
					citizen.contacts.email.toLowerCase().includes(query) ||
					citizen.benefits.inn.includes(query) ||
					citizen.benefits.snils.toLowerCase().includes(query) ||
					citizen.documents.some((document) =>
						document.number.toLowerCase().includes(query),
					)) &&
				(!currentFilters.gender ||
					citizen.personal.gender === currentFilters.gender) &&
				(!currentFilters.marital ||
					citizen.personal.maritalStatus === currentFilters.marital) &&
				(!currentFilters.education ||
					citizen.education[0]?.level === currentFilters.education) &&
				(!currentFilters.status || citizen.status === currentFilters.status) &&
				matchesAge
			);
		});
	}, [
		citizens,
		deferredQuery,
		currentFilters.age,
		currentFilters.education,
		currentFilters.gender,
		currentFilters.marital,
		currentFilters.status,
	]);

	const updateFilter = (key: keyof CitizenFilterValues, value: string) => {
		if (key === 'query') {
			setQueryInput(value);
		} else {
			setFilters((current) => ({ ...current, [key]: value }));
		}
	};
	const resetFilters = () => {
		setFilters(initialFilters);
		setQueryInput('');
	};
	const hasFilters = Object.values(currentFilters).some(Boolean);

	return {
		filters: currentFilters,
		filteredCitizens,
		updateFilter,
		resetFilters,
		hasFilters,
	};
}
