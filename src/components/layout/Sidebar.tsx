import { memo, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
	ChartNoAxesCombined,
	ChevronLeft,
	FileText,
	FolderKanban,
	LayoutDashboard,
	Settings,
	Users,
	UserRoundPlus,
} from 'lucide-react';

const navigationGroups = [
	{
		title: 'Портал',
		items: [{ to: '/', label: 'Обзор', icon: LayoutDashboard }],
	},
	{
		title: 'Картотека',
		items: [
			{ to: '/citizens', label: 'Граждане', icon: Users },
			{
				to: '/citizens/new',
				label: 'Добавить гражданина',
				icon: UserRoundPlus,
			},
		],
	},
	{
		title: 'Документооборот',
		items: [{ to: '/applications', label: 'Обращения', icon: FileText }],
	},
	{
		title: 'Проекты',
		items: [{ to: '/work', label: 'Проекты и задачи', icon: FolderKanban }],
	},
	{
		title: 'Отчёты',
		items: [
			{ to: '/analytics', label: 'Аналитика', icon: ChartNoAxesCombined },
		],
	},
	{
		title: 'Администрирование',
		items: [{ to: '/settings', label: 'Настройки', icon: Settings }],
	},
];

interface Props {
	collapsed: boolean;
	mobileOpen: boolean;
	onCloseMobile: () => void;
	onToggleCollapsed: () => void;
}

export const Sidebar = memo(function Sidebar({
	collapsed,
	mobileOpen,
	onCloseMobile,
	onToggleCollapsed,
}: Props) {
	const { pathname } = useLocation();
	const citizenDetailRoute =
		pathname.startsWith('/citizens/') && pathname !== '/citizens/new';

	useEffect(() => {
		if (!mobileOpen) return;

		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === 'Escape') onCloseMobile();
		};

		window.addEventListener('keydown', closeOnEscape);

		return () => window.removeEventListener('keydown', closeOnEscape);
	}, [mobileOpen, onCloseMobile]);

	return (
		<>
			{mobileOpen && (
				<button
					aria-label='Закрыть меню'
					className='lg:hidden z-30 fixed inset-0 bg-slate-950/30'
					onClick={onCloseMobile}
				/>
			)}
			<aside
				className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#1F2937] bg-[#111827] transition-transform duration-200 ${collapsed ? 'w-[76px]' : 'w-[244px]'} ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
				<div className='flex items-center px-5 border-[#1F2937] border-b h-[72px]'>
					<img
						src={`${import.meta.env.BASE_URL}favicon.svg`}
						alt=''
						className='w-9 h-9 object-contain shrink-0'
					/>
					{!collapsed && (
						<div className='ml-3'>
							<p className='font-bold text-[15px] text-white tracking-tight'>
								Учёт граждан
							</p>

							<p className='font-semibold text-[10px] text-slate-400 uppercase tracking-[0.14em]'>
								Государственная система
							</p>
						</div>
					)}
				</div>

				<nav className='flex-1 space-y-4 px-3 py-5 overflow-y-auto'>
					{navigationGroups.map((group) => (
						<div key={group.title}>
							{!collapsed && (
								<p className='mb-1 px-3 font-semibold text-[10px] text-slate-500 uppercase tracking-[0.12em]'>
									{group.title}
								</p>
							)}
							<div className='space-y-1'>
								{group.items.map(({ to, label, icon: Icon }) => (
									<NavLink
										key={to}
										to={to}
										end={to === '/' || to === '/citizens'}
										onClick={onCloseMobile}
										aria-label={label}
										title={label}
										className={({ isActive }) => {
											const active =
												isActive || (to === '/citizens' && citizenDetailRoute);
											return `flex h-11 items-center border-l-2 rounded-lg text-sm font-medium transition-colors ${collapsed ? 'justify-center px-0' : 'gap-3 px-3'} ${active ? 'border-[#3B82F6] bg-[#1E40AF]/25 text-[#93C5FD]' : 'border-transparent text-slate-300 hover:bg-slate-700 hover:text-white'}`;
										}}>
										<Icon
											size={19}
											strokeWidth={1.8}
										/>
										{!collapsed && <span>{label}</span>}
									</NavLink>
								))}
							</div>
						</div>
					))}
				</nav>

				<button
					onClick={onToggleCollapsed}
					className='hidden lg:flex justify-center items-center hover:bg-slate-700 mr-3 mb-4 ml-auto border border-slate-600 rounded-lg w-9 h-9 text-slate-300'
					aria-label={
						collapsed ? 'Развернуть боковое меню' : 'Свернуть боковое меню'
					}>
					<ChevronLeft
						className={`transition-transform ${collapsed ? 'rotate-180' : ''}`}
						size={18}
					/>
				</button>
			</aside>
		</>
	);
});
