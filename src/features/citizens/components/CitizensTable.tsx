import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
	flexRender,
	columnSizingFeature,
	createSortedRowModel,
	rowSortingFeature,
	sortFn_basic,
	tableFeatures,
	useTable,
	type ColumnDef,
	type ColumnVisibilityState,
	type Row,
	type SortingState,
} from '@tanstack/react-table';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { Button } from '../../../components/ui/Button';
import { Checkbox } from '../../../components/ui/Checkbox';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Pagination } from '../../../components/ui/Pagination';
import { Select } from '../../../components/ui/Select';
import type { Citizen } from '../../../types/citizen';
import { getCitizenFullName, calculateAge } from '../../../utils/citizen';
import { CitizenActions } from './CitizenActions';
import { CitizenStatusBadge } from './CitizenStatusBadge';

const tableFeaturesForCitizens = tableFeatures({
	columnSizingFeature,
	rowSortingFeature,
	sortedRowModel: createSortedRowModel(),
	sortFns: { basic: sortFn_basic },
});

const hiddenByDefault: ColumnVisibilityState = {
	phone: false,
	email: false,
	inn: false,
	snils: false,
	city: false,
	employer: false,
};

interface VirtualCitizenRowProps {
	row: Row<typeof tableFeaturesForCitizens, Citizen>;
	ariaRowIndex: number;
	height: number;
	top: number;
	tableWidth: number;
	columnTemplate: string;
}

const VirtualCitizenRow = memo(function VirtualCitizenRow({
	row,
	ariaRowIndex,
	height,
	top,
	tableWidth,
	columnTemplate,
}: VirtualCitizenRowProps) {
	return (
		<div
			role='row'
			aria-rowindex={ariaRowIndex}
			className='left-0 absolute grid bg-white hover:bg-slate-50 border-slate-100 border-b'
			style={{
				height: `${height}px`,
				top,
				width: tableWidth,
				gridTemplateColumns: columnTemplate,
			}}>
			{row.getAllCells().map((cell) => (
				<div
					key={cell.id}
					role='gridcell'
					className='flex items-center px-3 min-w-0 overflow-hidden'>
					{flexRender(cell.column.columnDef.cell, cell.getContext())}
				</div>
			))}
		</div>
	);
});

interface Props {
	citizens: Citizen[];
	totalCount: number;
	onDelete: (id: string) => void;
	isLargeDataset: boolean;
}

export const CitizensTable = memo(function CitizensTable({
	citizens,
	totalCount,
	onDelete,
	isLargeDataset,
}: Props) {
	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnMenuOpen, setColumnMenuOpen] = useState(false);
	const columnMenuRef = useRef<HTMLDivElement>(null);
	const [columnStorageError, setColumnStorageError] = useState('');
	const [columnVisibility, setColumnVisibility] =
		useState<ColumnVisibilityState>(() => {
			try {
				const saved = window.localStorage.getItem('registry-citizen-columns');
				return saved ?
						{
							...hiddenByDefault,
							...(JSON.parse(saved) as ColumnVisibilityState),
						}
					:	hiddenByDefault;
			} catch {
				return hiddenByDefault;
			}
		});
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(isLargeDataset ? 0 : 25);
	const [deleteId, setDeleteId] = useState<string | null>(null);

	useEffect(() => setPage(1), [citizens]);

	useEffect(() => {
		try {
			window.localStorage.setItem(
				'registry-citizen-columns',
				JSON.stringify(columnVisibility),
			);
			setColumnStorageError('');
		} catch {
			setColumnStorageError(
				'Настройки колонок не удалось сохранить в этом браузере.',
			);
		}
	}, [columnVisibility]);

	useEffect(() => {
		setPage(1);
		setPageSize(isLargeDataset ? 0 : 25);
	}, [isLargeDataset]);
	useEffect(() => {
		if (!columnMenuOpen) return;

		const closeOnOutsideClick = (event: PointerEvent) => {
			if (!columnMenuRef.current?.contains(event.target as Node)) {
				setColumnMenuOpen(false);
			}
		};
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setColumnMenuOpen(false);
		};

		document.addEventListener('pointerdown', closeOnOutsideClick);
		document.addEventListener('keydown', closeOnEscape);
		return () => {
			document.removeEventListener('pointerdown', closeOnOutsideClick);
			document.removeEventListener('keydown', closeOnEscape);
		};
	}, [columnMenuOpen]);

	const columnDefinitions = useMemo<
		ColumnDef<typeof tableFeaturesForCitizens, Citizen>[]
	>(
		() => [
			{
				id: 'id',
				accessorFn: (row) => row.id,
				header: 'ID',
				cell: ({ row }) => (
					<Link
						to={`/citizens/${row.original.id}`}
						className='font-mono font-semibold text-[#1E3A8A]'>
						{row.original.id}
					</Link>
				),
				size: 110,
			},
			{
				id: 'fullName',
				header: 'ФИО',
				accessorFn: getCitizenFullName,
				cell: ({ row }) => (
					<div>
						<p className='font-medium text-slate-800'>
							{getCitizenFullName(row.original)}
						</p>

						<p className='text-slate-400 text-xs'>
							{row.original.personal.citizenship}
						</p>
					</div>
				),
				size: 220,
			},
			{
				id: 'birthDate',
				header: 'Дата рождения',
				accessorFn: (row) => row.personal.birthDate,
				cell: ({ getValue }) => (
					<span className='font-mono'>{getValue<string>()}</span>
				),
				size: 130,
			},
			{
				id: 'age',
				header: 'Возраст',
				accessorFn: (row) => calculateAge(row.personal.birthDate),
				cell: ({ getValue }) => (
					<span className='font-mono'>{getValue<number>()}</span>
				),
				size: 90,
			},
			{
				id: 'gender',
				header: 'Пол',
				accessorFn: (row) => row.personal.gender,
				size: 100,
			},
			{
				id: 'citizenship',
				header: 'Гражданство',
				accessorFn: (row) => row.personal.citizenship,
				size: 180,
			},
			{
				id: 'phone',
				header: 'Телефон',
				accessorFn: (row) => row.contacts.primaryPhone,
				size: 160,
			},
			{
				id: 'email',
				header: 'Email',
				accessorFn: (row) => row.contacts.email,
				size: 220,
			},
			{
				id: 'inn',
				header: 'ИНН',
				accessorFn: (row) => row.benefits.inn,
				size: 150,
			},
			{
				id: 'snils',
				header: 'СНИЛС',
				accessorFn: (row) => row.benefits.snils,
				size: 160,
			},
			{
				id: 'city',
				header: 'Город',
				accessorFn: (row) =>
					row.addresses.find((address) => address.type === 'Регистрация')
						?.city ?? '',
				size: 160,
			},
			{
				id: 'employer',
				header: 'Работодатель',
				accessorFn: (row) =>
					row.employments.find((employment) => employment.current)
						?.organization ??
					row.employments[0]?.organization ??
					'',
				size: 220,
			},
			{
				id: 'marital',
				header: 'Семейное положение',
				accessorFn: (row) => row.personal.maritalStatus,
				size: 190,
			},
			{
				id: 'education',
				header: 'Образование',
				accessorFn: (row) => row.education[0]?.level ?? '',
				size: 180,
			},
			{
				id: 'registeredAt',
				header: 'Дата регистрации',
				accessorFn: (row) => row.registeredAt,
				cell: ({ getValue }) => (
					<span className='font-mono'>{getValue<string>()}</span>
				),
				size: 150,
			},
			{
				id: 'status',
				header: 'Статус',
				accessorFn: (row) => row.status,
				cell: ({ row }) => <CitizenStatusBadge status={row.original.status} />,
				size: 140,
			},
			{
				id: 'actions',
				header: '',
				cell: ({ row }) => (
					<CitizenActions
						citizenId={row.original.id}
						onDelete={setDeleteId}
					/>
				),
				size: 120,
			},
		],
		[],
	);

	const columns = useMemo(
		() =>
			columnDefinitions.filter(
				(column) => columnVisibility[column.id ?? ''] !== false,
			),
		[columnDefinitions, columnVisibility],
	);
	const table = useTable({
		features: tableFeaturesForCitizens,
		data: citizens,
		columns,
		defaultColumn: { sortFn: 'basic' },
		state: { sorting },
		onSortingChange: setSorting,
	});
	const tableColumns = table.getAllLeafColumns();
	const columnTemplate = tableColumns
		.map((column) => `${column.getSize()}px`)
		.join(' ');
	const tableWidth = tableColumns.reduce(
		(total, column) => total + column.getSize(),
		0,
	);
	const rows = table.getRowModel().rows;
	const pageCount =
		pageSize === 0 ? 1 : Math.max(1, Math.ceil(rows.length / pageSize));
	const currentPage = Math.min(page, pageCount);
	const visibleRows =
		pageSize === 0 ? rows : (
			rows.slice((currentPage - 1) * pageSize, currentPage * pageSize)
		);
	const rangeStart =
		rows.length === 0 ? 0
		: pageSize === 0 ? 1
		: (currentPage - 1) * pageSize + 1;
	const rangeEnd =
		pageSize === 0 ?
			rows.length
		:	Math.min(currentPage * pageSize, rows.length);
	const scrollRef = useRef<HTMLDivElement>(null);
	const rowVirtualizer = useVirtualizer({
		count: visibleRows.length,
		getScrollElement: () => scrollRef.current,
		estimateSize: () => 64,
		overscan: 8,
	});

	return (
		<>
			<div className='bg-white border border-slate-200 rounded-xl overflow-hidden'>
				{columnStorageError && (
					<p
						role='status'
						className='px-4 py-2 text-amber-800 text-xs'>
						{columnStorageError}
					</p>
				)}
				<div className='flex justify-between items-center px-4 py-3 border-slate-100 border-b'>
					<p className='text-slate-500 text-sm'>
						Найдено записей:{' '}
						<span className='font-semibold text-slate-800'>{rows.length}</span>
						{' из '}
						<span className='font-semibold text-slate-800'>{totalCount}</span>
						{pageSize === 0 && (
							<span className='ml-2 text-[#1E3A8A]'>· виртуальный список</span>
						)}
					</p>
					<div
						className='relative'
						ref={columnMenuRef}>
						<Button
							type='button'
							size='sm'
							variant='outline'
							onClick={() => setColumnMenuOpen((open) => !open)}>
							Настройка колонок
						</Button>
						{columnMenuOpen && (
							<div className='top-10 right-0 z-20 absolute bg-white shadow-lg p-3 border border-slate-200 rounded-lg w-64'>
								<div className='space-y-2 max-h-72 overflow-y-auto'>
									{columnDefinitions
										.filter((column) => column.id !== 'actions')
										.map((column) => {
											const columnId = column.id ?? '';
											return (
												<label
													key={columnId}
													className='flex items-center gap-2 text-slate-700 text-sm'>
													<Checkbox
														checked={columnVisibility[columnId] !== false}
														onChange={(event) =>
															setColumnVisibility((current) => ({
																...current,
																[columnId]: event.target.checked,
															}))
														}
													/>
													{typeof column.header === 'string' ?
														column.header
													:	columnId || 'Колонка'}
												</label>
											);
										})}
								</div>
								<Button
									type='button'
									size='sm'
									variant='ghost'
									className='mt-3'
									onClick={() => setColumnVisibility(hiddenByDefault)}>
									Сбросить
								</Button>
							</div>
						)}
					</div>
				</div>
				{rows.length === 0 ?
					<EmptyState
						title='Записи не найдены'
						description='Попробуйте изменить параметры поиска или сбросить фильтры'
					/>
				:	<div
						ref={scrollRef}
						className='h-[560px] overflow-auto'>
						<div
							role='grid'
							aria-rowcount={rows.length + 1}
							className='text-sm text-left'
							style={{ minWidth: tableWidth }}>
							<div className='top-0 z-10 sticky bg-slate-50'>
								{table.getHeaderGroups().map((group) => (
									<div
										key={group.id}
										role='row'
										className='grid'
										style={{
											gridTemplateColumns: columnTemplate,
											width: tableWidth,
										}}>
										{group.headers.map((header) => (
											<div
												key={header.id}
												role='columnheader'
												aria-sort={
													header.column.getIsSorted() === 'asc' ? 'ascending'
													: header.column.getIsSorted() === 'desc' ?
														'descending'
													:	'none'
												}
												className='flex items-center px-3 py-3 border-slate-200 border-b font-semibold text-slate-500 text-xs uppercase'>
												<button
													type='button'
													onClick={header.column.getToggleSortingHandler()}
													className='flex items-center gap-1'>
													{flexRender(
														header.column.columnDef.header,
														header.getContext(),
													)}
													{header.column.getIsSorted() === 'asc' ?
														' ↑'
													: header.column.getIsSorted() === 'desc' ?
														' ↓'
													:	''}
												</button>
											</div>
										))}
									</div>
								))}
							</div>

							<div
								role='rowgroup'
								className='relative'
								style={{
									height: `${rowVirtualizer.getTotalSize()}px`,
									width: tableWidth,
								}}>
								{rowVirtualizer.getVirtualItems().map((virtualRow) => {
									const row = visibleRows[virtualRow.index];

									return (
										<VirtualCitizenRow
											key={row.id}
											row={row}
											ariaRowIndex={
												(currentPage - 1) * pageSize + virtualRow.index + 2
											}
											height={virtualRow.size}
											top={virtualRow.start}
											tableWidth={tableWidth}
											columnTemplate={columnTemplate}
										/>
									);
								})}
							</div>
						</div>
					</div>
				}
				<div className='flex flex-wrap justify-between items-center gap-3 px-4 py-3 border-slate-100 border-t'>
					<div className='flex items-center gap-2 text-slate-500 text-sm'>
						<span>На странице</span>
						<Select
							value={pageSize}
							aria-label='Количество записей на странице'
							onChange={(event) => {
								setPageSize(Number(event.target.value));
								setPage(1);
							}}
							className='!w-auto !h-8 px-2'>
							<option value={0}>Все (виртуально)</option>
							<option value={25}>25</option>
							<option value={50}>50</option>
							<option value={100}>100</option>
						</Select>
					</div>

					<div className='flex items-center gap-3'>
						<span className='text-slate-500 text-sm'>
							{rangeStart}–{rangeEnd} из {rows.length}
						</span>

						<Pagination
							page={currentPage}
							pageCount={pageCount}
							onPageChange={setPage}
						/>
					</div>
				</div>
			</div>

			<ConfirmDialog
				open={deleteId !== null}
				title='Удалить запись?'
				message='Запись гражданина будет удалена из картотеки.'
				onCancel={() => setDeleteId(null)}
				onConfirm={() => {
					if (deleteId) onDelete(deleteId);
					setDeleteId(null);
				}}
			/>
		</>
	);
});
