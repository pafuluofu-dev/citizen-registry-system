import { memo, useCallback, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

const routeTitles = [
	{ path: '/', title: 'Обзор' },
	{ path: '/citizens', title: 'Картотека граждан' },
	{ path: '/analytics', title: 'Аналитика' },
	{ path: '/applications', title: 'Заявления' },
	{ path: '/settings', title: 'Настройки' },
];

const StableOutlet = memo(Outlet);

export function MainLayout() {
	const [collapsed, setCollapsed] = useState(false);

	const [mobileOpen, setMobileOpen] = useState(false);

	const { pathname } = useLocation();

	const closeMobile = useCallback(() => setMobileOpen(false), []);

	const openMobile = useCallback(() => setMobileOpen(true), []);

	const toggleSidebar = useCallback(() => setCollapsed((value) => !value), []);

	const title =
		routeTitles.find(({ path }) =>
			path === '/' ? pathname === '/' : pathname.startsWith(path),
		)?.title ?? 'Картотека граждан';

	return (
		<div className='bg-[#F6F7F9] min-h-screen'>
			<Sidebar
				collapsed={collapsed}
				mobileOpen={mobileOpen}
				onCloseMobile={closeMobile}
				onToggleCollapsed={toggleSidebar}
			/>

			<div className={collapsed ? 'lg:pl-[76px]' : 'lg:pl-[244px]'}>
				<Header
					title={title}
					onOpenMobile={openMobile}
					onToggleSidebar={toggleSidebar}
				/>

				<main className='p-4 sm:p-6 lg:p-8'>
					<StableOutlet />
				</main>
			</div>
		</div>
	);
}
