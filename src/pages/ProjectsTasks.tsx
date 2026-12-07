import { useEffect, useState } from 'react';
import {
	CalendarDays,
	CircleCheck,
	CircleDot,
	ClipboardList,
	Flag,
	UserRound,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Select } from '../components/ui/Select';
import { workProjects } from '../data/mockWork';
import type { WorkProject, WorkStatus, WorkTask } from '../types/work';
import {
	readWorkTasks,
	WORK_TASKS_STORAGE_KEY,
} from '../utils/workTasksStorage';
import { getLocalDateString } from '../utils/citizen';

const statuses: WorkStatus[] = [
	'Новая',
	'В работе',
	'На проверке',
	'Выполнена',
];

function formatDate(value: string) {
	return new Intl.DateTimeFormat('ru-RU', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	}).format(new Date(`${value}T00:00:00`));
}

function statusVariant(status: WorkStatus) {
	if (status === 'Выполнена') return 'success';
	if (status === 'На проверке') return 'info';
	if (status === 'В работе') return 'warning';
	return 'neutral';
}

function isOverdue(task: WorkTask) {
	return (
		task.status !== 'Выполнена' &&
		new Date(`${task.dueDate}T23:59:59`) < new Date()
	);
}

function isDueToday(task: WorkTask) {
	return task.status !== 'Выполнена' && task.dueDate === getLocalDateString();
}

export function ProjectsTasks() {
	const [tasks, setTasks] = useState(readWorkTasks);
	const [selectedProjectId, setSelectedProjectId] = useState(
		workProjects[0].id,
	);
	const [statusFilter, setStatusFilter] = useState<'Все' | WorkStatus>('Все');
	const project =
		workProjects.find(({ id }) => id === selectedProjectId) ?? workProjects[0];
	const projectTasks = tasks.filter((task) => task.projectId === project.id);
	const visibleTasks =
		statusFilter === 'Все' ? projectTasks : (
			projectTasks.filter((task) => task.status === statusFilter)
		);
	const completedCount = projectTasks.filter(
		(task) => task.status === 'Выполнена',
	).length;

	useEffect(() => {
		try {
			window.localStorage.setItem(
				WORK_TASKS_STORAGE_KEY,
				JSON.stringify(tasks),
			);
		} catch (error) {
			console.warn('Не удалось сохранить задачи в браузере.', error);
		}
	}, [tasks]);

	function updateTask(id: string, changes: Partial<WorkTask>) {
		setTasks((current) =>
			current.map((task) => (task.id === id ? { ...task, ...changes } : task)),
		);
	}

	function advanceTask(task: WorkTask) {
		const index = statuses.indexOf(task.status);
		updateTask(task.id, {
			status: statuses[Math.min(index + 1, statuses.length - 1)],
		});
	}

	return (
		<div className='space-y-6'>
			<PageHeader
				title='Проекты и задачи'
				eyebrow='Рабочие процессы'
				description='Планы подразделений, исполнители, сроки и контроль поручений.'
			/>
			<div className='gap-5 grid lg:grid-cols-[280px_minmax(0,1fr)]'>
				<aside className='space-y-3'>
					<h2 className='font-semibold text-slate-800'>
						Проекты{' '}
						<span className='font-normal text-slate-400'>
							({workProjects.length})
						</span>
					</h2>
					{workProjects.map((item) => {
						const count = tasks.filter(
							(task) =>
								task.projectId === item.id && task.status !== 'Выполнена',
						).length;

						return (
							<button
								key={item.id}
								type='button'
								onClick={() => setSelectedProjectId(item.id)}
								className={`block w-full rounded-xl border p-4 text-left transition-colors ${item.id === project.id ? 'border-blue-300 bg-blue-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
								<span className='font-semibold text-slate-800 text-sm'>
									{item.name}
								</span>
								<span className='block mt-2 text-slate-500 text-xs'>
									{item.department}
								</span>
								<span className='flex justify-between mt-3 text-xs'>
									<span className='text-slate-500'>Открытых задач</span>
									<span className='font-semibold text-slate-700'>{count}</span>
								</span>
							</button>
						);
					})}
				</aside>

				<div className='space-y-5 min-w-0'>
					<ProjectSummary
						project={project}
						taskCount={projectTasks.length}
						completedCount={completedCount}
					/>

					<section className='space-y-4'>
						<div className='flex flex-wrap justify-between items-center gap-3'>
							<div>
								<h2 className='font-semibold text-slate-800'>Задачи</h2>
								<p className='text-slate-500 text-xs'>
									Изменения статусов сохраняются в этом браузере.
								</p>
							</div>
							<Select
								aria-label='Фильтр по статусу'
								className='max-w-48'
								value={statusFilter}
								onChange={(event) =>
									setStatusFilter(event.target.value as 'Все' | WorkStatus)
								}>
								<option>Все</option>
								{statuses.map((status) => (
									<option key={status}>{status}</option>
								))}
							</Select>
						</div>

						{visibleTasks.length === 0 ?
							<EmptyState
								title='Задач нет'
								description='Для выбранного статуса в проекте пока нет задач.'
							/>
						:	<div className='space-y-3'>
								{visibleTasks.map((task) => (
									<TaskCard
										key={task.id}
										task={task}
										onAdvance={() => advanceTask(task)}
										onToggleControl={() =>
											updateTask(task.id, {
												onControl: !task.onControl,
											})
										}
									/>
								))}
							</div>
						}
					</section>
				</div>
			</div>
		</div>
	);
}

function ProjectSummary({
	project,
	taskCount,
	completedCount,
}: {
	project: WorkProject;
	taskCount: number;
	completedCount: number;
}) {
	return (
		<section className='space-y-4 bg-white p-5 border border-slate-200 rounded-xl'>
			<div className='flex flex-wrap justify-between gap-3'>
				<div>
					<p className='text-slate-400 text-xs uppercase tracking-wide'>
						Карточка проекта
					</p>
					<h2 className='mt-1 font-semibold text-slate-900 text-lg'>
						{project.name}
					</h2>
				</div>

				<Badge
					variant='info'
					className='min-w-[220px] items-center justify-center text-center'>
					{completedCount} из {taskCount} задач завершено
				</Badge>
			</div>
			<p className='text-slate-600 text-sm'>{project.goal}</p>
			<div className='gap-4 grid sm:grid-cols-3 text-sm'>
				<p className='flex items-center gap-2 text-slate-600'>
					<UserRound
						size={16}
						className='text-slate-400'
					/>
					{project.manager}
				</p>
				<p className='flex items-center gap-2 text-slate-600'>
					<ClipboardList
						size={16}
						className='text-slate-400'
					/>
					{project.department}
				</p>
				<p className='flex items-center gap-2 text-slate-600'>
					<CalendarDays
						size={16}
						className='text-slate-400'
					/>
					{formatDate(project.startDate)} — {formatDate(project.endDate)}
				</p>
			</div>
		</section>
	);
}

function TaskCard({
	task,
	onAdvance,
	onToggleControl,
}: {
	task: WorkTask;
	onAdvance: () => void;
	onToggleControl: () => void;
}) {
	const overdue = isOverdue(task);
	const dueToday = isDueToday(task);

	return (
		<article
			className={`space-y-3 bg-white p-4 border rounded-xl ${dueToday ? 'border-amber-300 bg-amber-50' : 'border-slate-200'}`}>
			<div className='flex flex-wrap justify-between items-start gap-3'>
				<div>
					<h3 className='font-medium text-slate-800'>{task.name}</h3>
					<p className='mt-1 text-slate-500 text-sm'>{task.assignee}</p>
				</div>
				<div className='flex items-center gap-2'>
					<Badge
						variant={
							overdue ? 'danger'
							: dueToday ?
								'warning'
							:	statusVariant(task.status)
						}>
						{overdue ?
							'Просрочена'
						: dueToday ?
							'Срок сегодня'
						:	task.status}
					</Badge>

					{task.onControl && <Badge variant='warning'>На контроле</Badge>}
				</div>
			</div>
			<div className='flex flex-wrap justify-between items-center gap-3'>
				<p
					className={`flex items-center gap-1.5 text-xs ${
						overdue ? 'text-red-600'
						: dueToday ? 'text-amber-800'
						: 'text-slate-500'
					}`}>
					<CalendarDays size={14} />
					Срок: {formatDate(task.dueDate)}
				</p>
				<div className='flex flex-wrap gap-2'>
					<Button
						size='sm'
						variant='outline'
						onClick={onToggleControl}>
						<Flag size={14} />
						{task.onControl ? 'Снять с контроля' : 'На контроль'}
					</Button>
					{task.status !== 'Выполнена' && (
						<Button
							size='sm'
							variant='secondary'
							onClick={onAdvance}>
							{task.status === 'На проверке' ?
								<CircleCheck size={14} />
							:	<CircleDot size={14} />}
							{task.status === 'На проверке' ? 'Завершить' : 'Следующий статус'}
						</Button>
					)}
				</div>
			</div>
		</article>
	);
}
