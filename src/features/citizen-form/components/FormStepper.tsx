import { Check } from 'lucide-react';
import { formSteps } from '../steps';
import { Button } from '../../../components/ui/Button';

export function FormStepper({
	activeStep,
	stepErrors,
	onStepChange,
}: {
	activeStep: number;
	stepErrors: boolean[];
	onStepChange: (step: number) => void;
}) {
	return (
		<div className='gap-3 grid grid-cols-2 md:grid-cols-6 mt-5'>
			{formSteps.map((label, index) => (
				<Button
					key={label}
					type='button'
					variant='ghost'
					onClick={() => onStepChange(index)}
					aria-invalid={stepErrors[index] || undefined}
					className='!justify-start h-auto p-0 hover:bg-transparent text-left'
				>
					<div className='flex items-center gap-2 mb-2'>
						<span
							className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
								stepErrors[index]
									? 'border border-red-300 bg-red-100 text-red-700'
									: index < activeStep
										? 'bg-emerald-600 text-white'
										: index === activeStep
											? 'bg-[#1E3A8A] text-white'
											: 'bg-slate-100 text-slate-500'
							}`}
						>
							{index < activeStep && !stepErrors[index] ? (
								<Check size={14} />
							) : (
								index + 1
							)}
						</span>
						{index < formSteps.length - 1 && (
							<span className='flex-1 bg-slate-200 h-px' />
						)}
					</div>

					<span
						className={`text-xs ${index === activeStep ? 'font-semibold text-[#1E3A8A]' : 'text-slate-500'}`}
					>
						{label}
					</span>
				</Button>
			))}
		</div>
	);
}