import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface Props {
	open: boolean;
	onClose: () => void;
	title: string;
	children: ReactNode;
	className?: string;
}

export function Modal({
	open,
	onClose,
	title,
	children,
	className = '',
}: Props) {
	const dialogRef = useRef<HTMLElement>(null);
	const onCloseRef = useRef(onClose);

	useEffect(() => {
		onCloseRef.current = onClose;
	}, [onClose]);

	useEffect(() => {
		if (!open) return;

		const previousActiveElement =
			document.activeElement instanceof HTMLElement
				? document.activeElement
				: null;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		const dialog = dialogRef.current;
		const getFocusableElements = () =>
			Array.from(
				dialog?.querySelectorAll<HTMLElement>(
					'a[href], button, input, select, textarea, [tabindex]',
				) ?? [],
			).filter(
				(element) =>
					element.tabIndex >= 0 &&
					!element.hasAttribute('disabled') &&
					element.getAttribute('aria-hidden') !== 'true',
			);
		const focusableElements = getFocusableElements();
		(focusableElements[0] ?? dialog)?.focus();

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.preventDefault();
				onCloseRef.current();

				return;
			}

			if (event.key !== 'Tab' || !dialog) return;

			const currentFocusableElements = getFocusableElements();
			const first = currentFocusableElements[0];
			const last =
				currentFocusableElements[currentFocusableElements.length - 1];

			if (!first || !last) {
				event.preventDefault();
				dialog.focus();
			} else if (
				event.shiftKey &&
				(document.activeElement === first ||
					!dialog.contains(document.activeElement))
			) {
				event.preventDefault();
				last.focus();
			} else if (
				!event.shiftKey &&
				(document.activeElement === last ||
					!dialog.contains(document.activeElement))
			) {
				event.preventDefault();
				first.focus();
			}
		};
		window.addEventListener('keydown', handleKeyDown);

		return () => {
			document.body.style.overflow = previousOverflow;
			window.removeEventListener('keydown', handleKeyDown);

			if (previousActiveElement?.isConnected) previousActiveElement.focus();
		};
	}, [open]);

	if (!open) return null;

	return (
		<div
			className='z-50 fixed inset-0 flex justify-center items-center bg-slate-950/30 p-4'
			onMouseDown={onClose}
		>
			<section
				role='dialog'
				aria-modal='true'
				aria-label={title}
				ref={dialogRef}
				tabIndex={-1}
				className={`w-full rounded-xl bg-white p-5 shadow-xl ${className}`}
				onMouseDown={(event) => event.stopPropagation()}
			>
				<div className='flex justify-between items-center mb-4'>
					<h2 className='font-semibold text-slate-900 text-lg'>{title}</h2>
					<button
						type='button'
						onClick={onClose}
						aria-label='Закрыть'
						className='hover:bg-slate-100 p-1 rounded-md text-slate-400'
					>

						<X size={18} />
					</button>
				</div>
				{children}
			</section>
		</div>
	);
}