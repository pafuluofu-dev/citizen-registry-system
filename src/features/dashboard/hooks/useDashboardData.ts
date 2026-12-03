import { useMemo } from 'react';
import type { Citizen } from '../../../types/citizen';
import { calculateAge } from '../../../utils/citizen';
import { chartPalette } from '../constants/chartPalette';

function getLastSixCalendarMonths() {
	const now = new Date();

	return Array.from({ length: 6 }, (_, index) => {
		const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);

		const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

		return {
			key,
			month: date.toLocaleString('ru-RU', { month: 'long' }),
			count: 0,
		};
	});
}

export function useDashboardData(citizens: Citizen[]) {
	const statistics = useMemo(
		() => ({
			total: citizens.length,
			active: citizens.filter((item) => item.status === 'Активная').length,
			male: citizens.filter((item) => item.personal.gender === 'Мужской')
				.length,
			female: citizens.filter((item) => item.personal.gender === 'Женский')
				.length,
			newMonth: citizens.filter((item) =>
				item.registeredAt.startsWith(getCurrentMonthKey()),
			).length,
			updated: citizens.filter((item) =>
				item.additional.updatedAt.startsWith(getCurrentMonthKey()),
			).length,
		}),
		[citizens],
	);

	const ageData = useMemo(() => {
		const counts = [0, 0, 0, 0];
		citizens.forEach((citizen) => {
			const age = calculateAge(citizen.personal.birthDate);

			if (age < 18) return;

			if (age >= 18 && age <= 30) counts[0] += 1;
			else if (age <= 45) counts[1] += 1;
			else if (age <= 60) counts[2] += 1;
			else counts[3] += 1;
		});

		return [
			{ name: '18–30', fill: chartPalette[0], value: counts[0] },
			{ name: '31–45', fill: chartPalette[1], value: counts[1] },
			{ name: '46–60', fill: chartPalette[2], value: counts[2] },
			{ name: '60+', fill: chartPalette[3], value: counts[3] },
		];
	}, [citizens]);

	const educationData = useMemo(() => {
		const levels = [
			'Среднее общее',
			'Среднее профессиональное',
			'Высшее',
			'Аспирантура',
		];

		return levels.map((name) => ({
			name: name.replace('Среднее ', 'СР.'),
			value: citizens.filter((item) => item.education[0]?.level === name)
				.length,
		}));
	}, [citizens]);

	const maritalData = useMemo(
		() => [
			{
				name: 'Не женаты',
				value: citizens.filter((item) =>
					item.personal.maritalStatus.startsWith('Не'),
				).length,
			},
			{
				name: 'Женаты',
				value: citizens.filter((item) =>
					item.personal.maritalStatus.startsWith('Женат'),
				).length,
			},
			{
				name: 'В разводе',
				value: citizens.filter(
					(item) => item.personal.maritalStatus === 'В разводе',
				).length,
			},
			{
				name: 'Вдовы',
				value: citizens.filter((item) =>
					item.personal.maritalStatus.startsWith('Вдов'),
				).length,
			},
		],
		[citizens],
	);

	const recent = useMemo(
		() =>
			[...citizens]
				.sort((a, b) => b.registeredAt.localeCompare(a.registeredAt))
				.slice(0, 5),
		[citizens],
	);

	const monthly = useMemo(() => {
		const months = getLastSixCalendarMonths();

		const countsByMonth = new Map(months.map(({ key }) => [key, 0]));
		for (const citizen of citizens) {
			const monthKey = citizen.registeredAt.slice(0, 7);

			const count = countsByMonth.get(monthKey);

			if (count !== undefined) countsByMonth.set(monthKey, count + 1);
		}

		return months.map(({ key, month }) => ({
			month: month.charAt(0).toLocaleUpperCase('ru-RU') + month.slice(1),
			count: countsByMonth.get(key) ?? 0,
		}));
	}, [citizens]);

	return { statistics, ageData, educationData, maritalData, recent, monthly };
}

function getCurrentMonthKey() {
	const now = new Date();

	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}
