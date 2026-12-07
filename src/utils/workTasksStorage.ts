import { workTasks } from '../data/mockWork';
import type { WorkTask } from '../types/work';

export const WORK_TASKS_STORAGE_KEY = 'registry-work-tasks';

export function mergeSavedWorkTasks(
	seed: readonly WorkTask[],
	saved: readonly WorkTask[],
): WorkTask[] {
	const savedById = new Map(saved.map((task) => [task.id, task]));
	return seed.map((task) => {
		const savedTask = savedById.get(task.id);
		return savedTask ?
				{ ...task, status: savedTask.status, onControl: savedTask.onControl }
			:	task;
	});
}

export function readWorkTasks(): WorkTask[] {
	try {
		const saved = window.localStorage.getItem(WORK_TASKS_STORAGE_KEY);
		if (!saved) return workTasks;

		const parsed: unknown = JSON.parse(saved);
		if (!Array.isArray(parsed)) return workTasks;

		return mergeSavedWorkTasks(workTasks, parsed as WorkTask[]);
	} catch {
		return workTasks;
	}
}
