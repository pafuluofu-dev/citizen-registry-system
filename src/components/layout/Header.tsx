import { memo, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown, Menu, Settings } from 'lucide-react';
import { SearchInput } from '../ui/SearchInput';
import { readSettings, subscribeSettings } from '../../utils/settingsStorage';

interface Props {
	title: string;
	onOpenMobile: () => void;
	onToggleSidebar: () => void;
}

export const Header = memo(function Header({
	title,
	onOpenMobile,
	onToggleSidebar,
}: Props) {
	const [userOpen, setUserOpen] = useState(false);
	const [generalSettings, setGeneralSettings] = useState(readSettings);
	const [searchParams] = useSearchParams();
	const [searchValue, setSearchValue] = useState(searchParams.get('q') ?? '');
	const menuRef = useRef<HTMLDivElement>(null);
	const navigate = useNavigate();

	useEffect(() => {
		return subscribeSettings(() => setGeneralSettings(readSettings()));
	}, []);

	useEffect(() => {
		setSearchValue(searchParams.get('q') ?? '');
	}, [searchParams]);

	useEffect(() => {
		if (!userOpen) return;

		const closeOnOutsideClick = (event: MouseEvent) => {
			if (
				event.target instanceof Node &&
				!menuRef.current?.contains(event.target)
			) {
				setUserOpen(false);
			}
		};
		const closeOnEscape = (event: globalThis.KeyboardEvent) => {
			if (event.key === 'Escape') setUserOpen(false);
		};
		document.addEventListener('mousedown', closeOnOutsideClick);
		window.addEventListener('keydown', closeOnEscape);

		return () => {
			document.removeEventListener('mousedown', closeOnOutsideClick);
			window.removeEventListener('keydown', closeOnEscape);
		};
	}, [userOpen]);

	const submitSystemSearch = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key !== 'Enter') return;
		event.preventDefault();

		const query = searchValue.trim();
		navigate({
			pathname: '/citizens',
			search: query ? `?q=${encodeURIComponent(query)}` : '',
		});
	};

	return (
		<header className='top-0 z-20 sticky flex justify-between items-center bg-white px-4 sm:px-6 lg:px-8 border-slate-200 border-b h-[72px]'>
			<div className='flex items-center gap-3'>
				<button
					onClick={onOpenMobile}
					className='lg:hidden flex justify-center items-center border border-slate-200 rounded-lg w-9 h-9 text-slate-600'
					aria-label='Открыть меню'
				>

					<Menu size={19} />
				</button>

				<button
					onClick={onToggleSidebar}
					className='hidden lg:flex justify-center items-center border border-slate-200 rounded-lg w-9 h-9 text-slate-600'
					aria-label='Свернуть боковое меню'
				>

					<Menu size={19} />
				</button>

				<div className='hidden sm:block'>
					<p className='text-slate-400 text-xs'>
						{generalSettings.organization}
					</p>
					<p className='font-semibold text-slate-800 text-sm'>{title}</p>
					<p className='text-slate-400 text-[11px]'>{generalSettings.region}</p>
				</div>
			</div>

			<div className='flex items-center gap-2'>
				<SearchInput
					value={searchValue}
					onChange={(event) => setSearchValue(event.target.value)}
					onKeyDown={submitSystemSearch}
					aria-label='Поиск по системе'
					className='hidden md:flex w-64'
					placeholder='Поиск по системе'
				/>
				{generalSettings.notifications && (
					<span
						aria-label='Уведомления включены'
						title='Уведомления включены'
						className='bg-amber-500 border-2 border-white rounded-full w-2.5 h-2.5'
					/>
				)}

				<div ref={menuRef} className='relative'>
					<button
						onClick={() => setUserOpen((value) => !value)}
						aria-expanded={userOpen}
						aria-haspopup='menu'
						className='flex items-center gap-2 hover:bg-slate-50 px-1.5 rounded-lg h-10'
					>
						<div className='flex justify-center items-center bg-slate-800 rounded-full w-8 h-8 font-semibold text-white text-xs'>
							ГП
						</div>

						<div
							title='Павлов-Косов Георгий Игоревич'
							className='hidden md:block text-left'
						>
							<p className='font-semibold text-slate-800 text-xs'>Георгий П.</p>
							<p className='text-[11px] text-slate-400'>Оператор</p>
						</div>

						<ChevronDown size={14} className='hidden md:block text-slate-400' />
					</button>
					{userOpen && (
						<div
							role='menu'
							className='top-12 right-0 absolute bg-white shadow-lg p-2 border border-slate-200 rounded-xl w-52'
						>
							<NavLink
								to='/settings'
								role='menuitem'
								onClick={() => setUserOpen(false)}
								className='flex items-center gap-2 hover:bg-slate-50 px-3 py-2 rounded-lg text-slate-600 text-sm'
							>

								<Settings size={16} />
								Настройки
							</NavLink>
						</div>
					)}
				</div>
			</div>
		</header>
	);
});