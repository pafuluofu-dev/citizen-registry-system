import type { Appeal } from '../types/appeal';

type DisciplineAppeal = Pick<
	Appeal,
	'assignee' | 'status' | 'completedAt' | 'dueDate'
>;

export interface DisciplineRow {
	name: string;
	completed: number;
	onTime: number;
	inWork: number;
	dueToday: number;
	overdue: number;
	compliance: number;
}

export function getDisciplineRows(
	appeals: readonly DisciplineAppeal[],
	today: string,
): DisciplineRow[] {
	const rows = new Map<string, DisciplineRow>();

	for (const appeal of appeals) {
		let row = rows.get(appeal.assignee);
		if (!row) {
			row = {
				name: appeal.assignee,
				completed: 0,
				onTime: 0,
				inWork: 0,
				dueToday: 0,
				overdue: 0,
				compliance: 0,
			};
			rows.set(appeal.assignee, row);
		}

		if (appeal.status === 'Исполнено') {
			row.completed += 1;
			if (appeal.completedAt && appeal.completedAt <= appeal.dueDate) {
				row.onTime += 1;
			}
		} else {
			if (appeal.status === 'В работе') row.inWork += 1;
			if (appeal.dueDate === today) row.dueToday += 1;
			if (appeal.dueDate < today) row.overdue += 1;
		}
	}

	for (const row of rows.values()) {
		row.compliance =
			row.completed === 0 ? 0 : Math.round((row.onTime / row.completed) * 100);
	}

	return [...rows.values()];
}
