import { useDeferredValue, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
	flexRender,
	createSortedRowModel,
	rowSortingFeature,
	sortFn_basic,
	tableFeatures,
	useTable,
	type ColumnDef,
	type SortingState,
} from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/ui/Button';
import { Checkbox } from '../components/ui/Checkbox';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { SearchInput } from '../components/ui/SearchInput';
import { Select } from '../components/ui/Select';
import { Textarea } from '../components/ui/Textarea';
import { useAppeals } from '../context/AppealsContext';
import { useCitizens } from '../context/CitizensContext';
import { AppealCard } from '../features/appeals/AppealCard';
import type {
	Appeal,
	AppealKind,
	AppealPriority,
	AppealStatus,
} from '../types/appeal';
import type { Citizen } from '../types/citizen';
import { getCitizenFullName, getLocalDateString } from '../utils/citizen';

const appealKinds: AppealKind[] = [
	'Изменение персональных данных',
	'Уточнение документов',
	'Оформление льгот',
	'Справка из реестра',
	'Жалоба / обращение',
];
const appealStatuses: AppealStatus[] = [
	'Новое',
	'В работе',
	'На согласовании',
	'Исполнено',
];
const appealPriorities: AppealPriority[] = ['Обычный', 'Высокий', 'Срочный'];

const appealFormSchema = z.object({
	citizenId: z.string().min(1, 'Выберите гражданина'),
	kind: z.enum([
		'Изменение персональных данных',
		'Уточнение документов',
		'Оформление льгот',
		'Справка из реестра',
		'Жалоба / обращение',
	]),
	status: z.enum(['Новое', 'В работе', 'На согласовании', 'Исполнено']),
	priority: z.enum(['Обычный', 'Высокий', 'Срочный']),
	dueDate: z.string().min(1, 'Укажите срок исполнения'),
	summary: z
		.string()
		.trim()
		.min(10, 'Описание должно содержать не менее 10 символов'),
});

type AppealFormData = z.infer<typeof appealFormSchema>;

const appealTableFeatures = tableFeatures({
	rowSortingFeature,
	sortedRowModel: createSortedRowModel(),
	sortFns: { basic: sortFn_basic },
});

export function Applications() {
	const { id } = useParams();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const { citizens } = useCitizens();
	const { appeals, createAppeal, updateStatus, toggleControl } = useAppeals();
	const citizensById = useMemo(
		() => new Map(citizens.map((citizen) => [citizen.id, citizen])),
		[citizens],
	);
	const [query, setQuery] = useState('');
	const [citizenQuery, setCitizenQuery] = useState('');
	const [selectedCitizen, setSelectedCitizen] = useState<Citizen | null>(null);
	const deferredCitizenQuery = useDeferredValue(citizenQuery);
	const [statusFilter, setStatusFilter] = useState(
		searchParams.get('status') ?? '',
	);
	const [kindFilter, setKindFilter] = useState('');
	const [assigneeFilter, setAssigneeFilter] = useState('');
	const [overdueOnly, setOverdueOnly] = useState(
		searchParams.get('overdue') === 'true',
	);
	const [todayOnly, setTodayOnly] = useState(
		searchParams.get('due') === 'today',
	);
	const [controlOnly, setControlOnly] = useState(
		searchParams.get('control') === 'true',
	);
	const [createOpen, setCreateOpen] = useState(false);
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [sorting, setSorting] = useState<SortingState>([]);
	const form = useForm<AppealFormData>({
		resolver: zodResolver(appealFormSchema),
		defaultValues: {
			citizenId: '',
			kind: 'Уточнение документов',
			status: 'Новое',
			priority: 'Обычный',
			dueDate: getLocalDateString(),
			summary: '',
		},
	});
	const filtered = useMemo(() => {
		const normalizedQuery = query.trim().toLocaleLowerCase('ru-RU');
		const today = getLocalDateString();

		return appeals.filter((appeal) => {
			const citizen = citizensById.get(appeal.citizenId);
			const searchable =
				`${appeal.number} ${appeal.kind} ${appeal.summary} ${citizen ? getCitizenFullName(citizen) : ''}`.toLocaleLowerCase(
					'ru-RU',
				);
			if (normalizedQuery && !searchable.includes(normalizedQuery))
				return false;
			if (statusFilter && appeal.status !== statusFilter) return false;
			if (kindFilter && appeal.kind !== kindFilter) return false;
			if (assigneeFilter && appeal.assignee !== assigneeFilter) return false;
			if (
				overdueOnly &&
				!(appeal.dueDate < today && appeal.status !== 'Исполнено')
			)
				return false;
			if (
				todayOnly &&
				!(appeal.dueDate === today && appeal.status !== 'Исполнено')
			)
				return false;
			if (controlOnly && !appeal.onControl) return false;

			return true;
		});
	}, [
		appeals,
		assigneeFilter,
		citizensById,
		controlOnly,
		kindFilter,
		overdueOnly,
		query,
		statusFilter,
		todayOnly,
	]);
	const selected =
		id ?
			appeals.find((appeal) => appeal.id === id)
		:	(filtered.find((appeal) => appeal.id === selectedId) ?? null);
	const assignees = useMemo(
		() => [...new Set(appeals.map((appeal) => appeal.assignee))],
		[appeals],
	);
	const columns = useMemo<ColumnDef<typeof appealTableFeatures, Appeal>[]>(
		() => [
			{
				id: 'number',
				accessorFn: (appeal) => appeal.number,
				header: 'Номер',
				cell: ({ row }) => (
					<span className='font-mono font-semibold text-[#1E3A8A]'>
						{row.original.number}
					</span>
				),
			},
			{
				id: 'citizen',
				header: 'Гражданин',
				accessorFn: (appeal) => {
					const citizen = citizensById.get(appeal.citizenId);
					return citizen ? getCitizenFullName(citizen) : 'Нет в картотеке';
				},
			},
			{
				id: 'kind',
				accessorFn: (appeal) => appeal.kind,
				header: 'Вид обращения',
			},
			{
				id: 'dueDate',
				accessorFn: (appeal) => appeal.dueDate,
				header: 'Срок',
				cell: ({ row }) => {
					const today = getLocalDateString();
					const overdue =
						row.original.dueDate < today && row.original.status !== 'Исполнено';
					const todayDue = row.original.dueDate === today;
					return (
						<span
							className={`rounded px-2 py-1 font-mono text-xs ${
								overdue ? 'bg-red-100 text-red-800'
								: todayDue ? 'bg-amber-100 text-amber-900'
								: 'text-slate-600'
							}`}>
							{row.original.dueDate}
						</span>
					);
				},
			},
			{
				id: 'status',
				accessorFn: (appeal) => appeal.status,
				header: 'Статус',
			},
			{
				id: 'assignee',
				accessorFn: (appeal) => appeal.assignee,
				header: 'Исполнитель',
			},
		],
		[citizensById],
	);
	const table = useTable({
		features: appealTableFeatures,
		data: filtered,
		columns,
		state: { sorting },
		onSortingChange: setSorting,
	});
	const rows = table.getRowModel().rows;
	const scrollRef = useRef<HTMLDivElement>(null);
	const rowVirtualizer = useVirtualizer({
		count: rows.length,
		getScrollElement: () => scrollRef.current,
		estimateSize: () => 64,
		overscan: 8,
	});
	const submit = (data: AppealFormData) => {
		createAppeal({ ...data, status: 'Новое' });
		form.reset();
		setCitizenQuery('');
		setSelectedCitizen(null);
		setCreateOpen(false);
	};
	const openCreate = () => {
		form.reset();
		setCitizenQuery('');
		setSelectedCitizen(null);
		setCreateOpen(true);
	};
	const matchingCitizens = useMemo(() => {
		const normalizedQuery = deferredCitizenQuery
			.trim()
			.toLocaleLowerCase('ru-RU');
		if (normalizedQuery.length < 2) return [];
		const matches: Citizen[] = [];
		for (const citizen of citizens) {
			const searchable =
				`${getCitizenFullName(citizen)} ${citizen.id}`.toLocaleLowerCase(
					'ru-RU',
				);
			if (!searchable.includes(normalizedQuery)) continue;
			matches.push(citizen);
			if (matches.length === 20) break;
		}
		return matches;
	}, [citizens, deferredCitizenQuery]);

	if (id) {
		return (
			<div className='space-y-5'>
				<PageHeader
					eyebrow='Документооборот'
					title='Карточка обращения'
					description={selected?.number}
					actions={
						<Button
							variant='outline'
							size='sm'
							onClick={() => navigate('/applications')}>
							К журналу обращений
						</Button>
					}
				/>
				{selected ?
					<AppealCard
						appeal={selected}
						citizenExists={citizensById.has(selected.citizenId)}
						onStatus={(status) => updateStatus(selected.id, status)}
						onToggleControl={() => toggleControl(selected.id)}
					/>
				:	<div className='bg-white p-10 border border-slate-200 rounded-xl text-center'>
						Обращение не найдено
					</div>
				}
			</div>
		);
	}

	return (
		<div className='space-y-5'>
			<PageHeader
				eyebrow='Документооборот'
				title='Обращения'
				description='СЭД и журнал исполнительского процесса'
				actions={
					<Button onClick={openCreate}>
						<Plus size={16} />
						Новое обращение
					</Button>
				}
			/>

			<div className='flex flex-wrap items-end gap-2 bg-white p-4 border border-slate-200 rounded-xl'>
				<SearchInput
					value={query}
					onChange={(event) => setQuery(event.target.value)}
					aria-label='Поиск обращений'
					placeholder='Номер, тема или ФИО'
					className='flex-1 min-w-[220px]'
				/>
				<Select
					aria-label='Фильтр по статусу'
					value={statusFilter}
					onChange={(event) => setStatusFilter(event.target.value)}
					className='!w-auto'>
					<option value=''>Все статусы</option>
					{appealStatuses.map((status) => (
						<option key={status}>{status}</option>
					))}
				</Select>
				<Select
					aria-label='Фильтр по виду обращения'
					value={kindFilter}
					onChange={(event) => setKindFilter(event.target.value)}
					className='!w-auto'>
					<option value=''>Все виды</option>
					{appealKinds.map((kind) => (
						<option key={kind}>{kind}</option>
					))}
				</Select>
				<Select
					aria-label='Фильтр по исполнителю'
					value={assigneeFilter}
					onChange={(event) => setAssigneeFilter(event.target.value)}
					className='!w-auto'>
					<option value=''>Все исполнители</option>
					{assignees.map((assignee) => (
						<option key={assignee}>{assignee}</option>
					))}
				</Select>
				<label className='flex items-center gap-2 h-10 text-slate-700 text-sm'>
					<Checkbox
						checked={overdueOnly}
						onChange={(event) => setOverdueOnly(event.target.checked)}
					/>
					Только просроченные
				</label>
				<label className='flex items-center gap-2 h-10 text-slate-700 text-sm'>
					<Checkbox
						checked={todayOnly}
						onChange={(event) => setTodayOnly(event.target.checked)}
					/>
					На сегодня
				</label>
				<label className='flex items-center gap-2 h-10 text-slate-700 text-sm'>
					<Checkbox
						checked={controlOnly}
						onChange={(event) => setControlOnly(event.target.checked)}
					/>
					На контроле
				</label>
			</div>

			<div className='bg-white px-4 py-3 border border-slate-200 rounded-t-xl text-slate-500 text-sm'>
				Найдено{' '}
				<span className='font-semibold text-slate-800'>{filtered.length}</span>{' '}
				из {appeals.length}
			</div>

			<div
				ref={scrollRef}
				className='relative bg-white border border-slate-200 border-t-0 rounded-b-xl overflow-auto'
				style={{ height: 480 }}>
				<div
					className='top-0 z-10 sticky grid bg-slate-50 border-slate-200 border-b'
					style={{
						gridTemplateColumns: '150px 220px 250px 120px 150px 170px',
						width: 1060,
					}}>
					{table
						.getHeaderGroups()
						.flatMap((headerGroup) => headerGroup.headers)
						.map((header) => (
							<button
								key={header.id}
								type='button'
								onClick={header.column.getToggleSortingHandler()}
								className='px-3 py-3 border-slate-200 border-r font-semibold text-slate-500 text-xs text-left uppercase'>
								{flexRender(
									header.column.columnDef.header,
									header.getContext(),
								)}
							</button>
						))}
				</div>
				<div
					className='relative'
					style={{ height: rowVirtualizer.getTotalSize(), width: 1060 }}>
					{rowVirtualizer.getVirtualItems().map((virtualRow) => {
						const row = rows[virtualRow.index];
						if (!row) return null;
						const overdue =
							row.original.dueDate < getLocalDateString() &&
							row.original.status !== 'Исполнено';
						const todayDue = row.original.dueDate === getLocalDateString();
						return (
							<button
								type='button'
								key={row.id}
								onClick={() => setSelectedId(row.original.id)}
								className={`absolute left-0 grid text-left border-slate-100 border-b ${
									overdue ? 'bg-red-50'
									: todayDue ? 'bg-amber-50'
									: 'bg-white hover:bg-slate-50'
								}`}
								style={{
									gridTemplateColumns: '150px 220px 250px 120px 150px 170px',
									height: virtualRow.size,
									transform: `translateY(${virtualRow.start}px)`,
									width: 1060,
								}}>
								{row.getAllCells().map((cell) => (
									<span
										key={cell.id}
										className='flex items-center px-3 py-2 border-slate-100 border-r text-sm'>
										{flexRender(cell.column.columnDef.cell, cell.getContext())}
									</span>
								))}
							</button>
						);
					})}
				</div>
			</div>

			{selected && (
				<section className='bg-white p-4 border border-slate-200 rounded-xl'>
					<div className='flex justify-between items-center gap-3 mb-4'>
						<h2 className='font-semibold text-slate-900'>
							Карточка процесса: {selected.number}
						</h2>
						<Button
							variant='ghost'
							size='sm'
							onClick={() => navigate(`/applications/${selected.id}`)}>
							Полная карточка
						</Button>
					</div>
					<AppealCard
						appeal={selected}
						citizenExists={citizensById.has(selected.citizenId)}
						onStatus={(status) => updateStatus(selected.id, status)}
						onToggleControl={() => toggleControl(selected.id)}
					/>
				</section>
			)}

			<Modal
				open={createOpen}
				onClose={() => setCreateOpen(false)}
				title='Новое обращение'
				className='max-w-xl'>
				<form
					onSubmit={form.handleSubmit(submit)}
					className='space-y-4'>
					<div className='block'>
						<label
							htmlFor='appeal-citizen'
							className='block mb-1.5 font-medium text-slate-700 text-sm'>
							Гражданин
						</label>
						{selectedCitizen ?
							<div className='flex justify-between items-center gap-3 px-3 border border-slate-200 rounded-lg min-h-10'>
								<span className='text-slate-800 text-sm'>
									{getCitizenFullName(selectedCitizen)} · {selectedCitizen.id}
								</span>
								<Button
									type='button'
									variant='ghost'
									size='sm'
									onClick={() => {
										setSelectedCitizen(null);
										form.setValue('citizenId', '', { shouldValidate: true });
									}}>
									Изменить
								</Button>
							</div>
						:	<SearchInput
								id='appeal-citizen'
								value={citizenQuery}
								onChange={(event) => {
									setCitizenQuery(event.target.value);
									form.setValue('citizenId', '', { shouldValidate: true });
								}}
								aria-label='Найти гражданина для обращения'
								placeholder='Введите ФИО или ID'
							/>
						}
						{form.formState.errors.citizenId?.message && (
							<p
								role='alert'
								className='mt-1 text-red-600 text-xs'>
								{form.formState.errors.citizenId.message}
							</p>
						)}
						{!selectedCitizen && citizenQuery.trim().length >= 2 && (
							<div className='mt-1 border border-slate-200 rounded-lg max-h-48 overflow-y-auto'>
								{matchingCitizens.length ?
									matchingCitizens.map((citizen) => (
										<button
											key={citizen.id}
											type='button'
											className='block hover:bg-slate-50 px-3 py-2 w-full text-sm text-left'
											onClick={() => {
												form.setValue('citizenId', citizen.id, {
													shouldValidate: true,
												});
												setSelectedCitizen(citizen);
												setCitizenQuery('');
											}}>
											{getCitizenFullName(citizen)}{' '}
											<span className='text-slate-500'>· {citizen.id}</span>
										</button>
									))
								:	<p className='px-3 py-2 text-slate-500 text-sm'>
										Гражданин не найден
									</p>
								}
							</div>
						)}
					</div>
					<label className='block'>
						<span className='block mb-1.5 font-medium text-slate-700 text-sm'>
							Вид обращения
						</span>
						<Select
							aria-label='Вид обращения'
							{...form.register('kind')}>
							{appealKinds.map((kind) => (
								<option key={kind}>{kind}</option>
							))}
						</Select>
					</label>
					<div className='gap-3 grid sm:grid-cols-2'>
						<label className='block'>
							<span className='block mb-1.5 font-medium text-slate-700 text-sm'>
								Срок исполнения
							</span>
							<Input
								type='date'
								aria-label='Срок исполнения обращения'
								{...form.register('dueDate')}
							/>
						</label>
						<label className='block'>
							<span className='block mb-1.5 font-medium text-slate-700 text-sm'>
								Приоритет
							</span>
							<Select
								aria-label='Приоритет обращения'
								{...form.register('priority')}>
								{appealPriorities.map((priority) => (
									<option key={priority}>{priority}</option>
								))}
							</Select>
						</label>
					</div>
					<label className='block'>
						<span className='block mb-1.5 font-medium text-slate-700 text-sm'>
							Описание обращения
						</span>
						<Textarea
							aria-label='Описание обращения'
							rows={4}
							{...form.register('summary')}
						/>
					</label>
					{Object.values(form.formState.errors).length > 0 && (
						<div className='text-red-700 text-sm'>
							{Object.values(form.formState.errors)[0]?.message as string}
						</div>
					)}
					<div className='flex justify-end gap-2'>
						<Button
							type='button'
							variant='outline'
							onClick={() => setCreateOpen(false)}>
							Отмена
						</Button>

						<Button type='submit'>Зарегистрировать</Button>
					</div>
				</form>
			</Modal>
		</div>
	);
}
