import type { Appeal } from '../types/appeal';

export function getNextAppealNumber(
	appeals: readonly Pick<Appeal, 'number'>[],
	createdAt: string,
) {
	const prefix = `ОБР-${createdAt.slice(0, 4)}-`;
	const lastNumber = appeals.reduce((max, appeal) => {
		if (!appeal.number.startsWith(prefix)) return max;

		const suffix = Number(appeal.number.slice(prefix.length));
		return Number.isSafeInteger(suffix) ? Math.max(max, suffix) : max;
	}, 10000);

	return `${prefix}${lastNumber + 1}`;
}
