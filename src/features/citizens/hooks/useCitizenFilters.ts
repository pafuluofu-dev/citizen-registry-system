import { useDeferredValue, useEffect, useMemo, useState } from 'react';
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

	const [filters, setFilters] = useState({
		...initialFilters,
		query: queryFromUrl,
	});

	const deferredQuery = useDeferredValue(filters.query);

	useEffect(() => {
		setFilters((current) =>
			current.query === queryFromUrl ?
				current
			:	{ ...current, query: queryFromUrl },
		);
	}, [queryFromUrl]);

	const filteredCitizens = useMemo(() => {
		const query = deferredQuery.trim().toLowerCase();

		return citizens.filter((citizen) => {
			const age = calculateAge(citizen.personal.birthDate);

			const matchesAge =
				!filters.age ||
				(filters.age === '18-30' && age >= 18 && age <= 30) ||
				(filters.age === '31-45' && age >= 31 && age <= 45) ||
				(filters.age === '46-60' && age >= 46 && age <= 60) ||
				(filters.age === '60+' && age > 60);

			return (
				(!query ||
					getCitizenFullName(citizen).toLowerCase().includes(query) ||
					citizen.id.toLowerCase().includes(query)) &&
				(!filters.gender || citizen.personal.gender === filters.gender) &&
				(!filters.marital ||
					citizen.personal.maritalStatus === filters.marital) &&
				(!filters.education ||
					citizen.education[0]?.level === filters.education) &&
				(!filters.status || citizen.status === filters.status) &&
				matchesAge
			);
		});
	}, [
		citizens,
		deferredQuery,
		filters.age,
		filters.education,
		filters.gender,
		filters.marital,
		filters.status,
	]);

	const updateFilter = (key: keyof CitizenFilterValues, value: string) => {
		setFilters((current) => ({ ...current, [key]: value }));

		if (key === 'query') {
			setSearchParams(
				(current) => {
					const next = new URLSearchParams(current);

					if (value.trim()) next.set('q', value);
					else next.delete('q');

					return next;
				},
				{ replace: true },
			);
		}
	};

	const resetFilters = () => {
		setFilters(initialFilters);

		if (searchParams.has('q')) {
			setSearchParams(
				(current) => {
					const next = new URLSearchParams(current);
					next.delete('q');

					return next;
				},
				{ replace: true },
			);
		}
	};

	const hasFilters = Object.values(filters).some(Boolean);

	return { filters, filteredCitizens, updateFilter, resetFilters, hasFilters };
}
