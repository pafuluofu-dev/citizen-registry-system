import { useState } from 'react';
import { FormProvider } from 'react-hook-form';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { useCitizens } from '../context/CitizensContext';
import { CitizenFormSteps } from '../features/citizen-form/components/CitizenFormSteps';
import { FormStepper } from '../features/citizen-form/components/FormStepper';
import { useCitizenForm } from '../features/citizen-form/hooks/useCitizenForm';
import { formSteps } from '../features/citizen-form/steps';
import { getCitizenFullName } from '../utils/citizen';

export function CitizenForm() {
	const { id } = useParams();

	const navigate = useNavigate();

	const { citizens } = useCitizens();

	const existing = citizens.find((citizen) => citizen.id === id);

	const [step, setStep] = useState(0);

	const { form, save, saved, stepErrors } = useCitizenForm(existing, setStep);

	const validateStep = (stepIndex: number) => {
		switch (stepIndex) {
			case 0:
				return form.trigger('personal');
			case 1:
				return form.trigger(['documents', 'contacts']);
			case 2:
				return form.trigger('addresses');
			case 3:
				return form.trigger(['familyStatus', 'relatives', 'education']);
			case 4:
				return form.trigger([
					'employments',
					'additional',
					'benefits',
					'status',
				]);
			default:
				return Promise.resolve(true);
		}
	};

	const changeStep = async (targetStep: number) => {
		if (targetStep <= step) {
			setStep(targetStep);

			return;
		}
		for (let currentStep = step; currentStep < targetStep; currentStep += 1) {
			if (!(await validateStep(currentStep))) {
				setStep(currentStep);

				return;
			}
		}
		setStep(targetStep);
	};

	const goToNextStep = async () => {
		if (await validateStep(step)) {
			setStep((current) => Math.min(current + 1, formSteps.length - 1));
		}
	};

	if (id && !existing) {
		return (
			<div className='bg-white p-10 border border-slate-200 rounded-xl text-center'>
				<h1 className='font-semibold text-slate-900 text-lg'>
					Гражданин не найден
				</h1>

				<Link
					to='/citizens'
					className='inline-block mt-4 text-[#1E3A8A] text-sm'>
					Вернуться к картотеке
				</Link>
			</div>
		);
	}

	return (
		<FormProvider {...form}>
			<div className='space-y-5'>
				<Breadcrumbs
					items={[
						{ label: 'Обзор', to: '/' },
						{ label: 'Картотека граждан', to: '/citizens' },
						{
							label:
								existing ?
									`Редактирование: ${getCitizenFullName(existing)}`
								:	'Новый гражданин',
						},
					]}
				/>

				<button
					type='button'
					onClick={() =>
						navigate(existing ? `/citizens/${existing.id}` : '/citizens')
					}
					className='flex items-center gap-2 font-medium text-slate-500 text-sm'>
					<ArrowLeft size={16} />
					Вернуться
				</button>

				<div className='bg-white p-5 border border-slate-200 rounded-xl'>
					<h1 className='font-bold text-slate-900 text-xl'>
						{existing ? 'Редактирование гражданина' : 'Новый гражданин'}
					</h1>

					<FormStepper
						activeStep={step}
						stepErrors={stepErrors}
						onStepChange={changeStep}
					/>
				</div>

				<form
					onSubmit={save}
					className='bg-white p-5 border border-slate-200 rounded-xl'>
					<CitizenFormSteps step={step} />

					<div className='flex justify-between items-center mt-6 pt-5 border-slate-100 border-t'>
						<button
							type='button'
							disabled={step === 0}
							onClick={() => setStep((current) => current - 1)}
							className='disabled:opacity-40 px-4 py-2 border border-slate-200 rounded-lg font-medium text-sm'>
							Назад
						</button>
						{step < formSteps.length - 1 ?
							<button
								type='button'
								onClick={goToNextStep}
								className='bg-[#1E3A8A] hover:bg-[#172554] px-5 py-2 rounded-lg font-semibold text-white text-sm'>
								Далее
							</button>
						:	<button
								type='submit'
								disabled={saved}
								className='bg-emerald-600 px-5 py-2 rounded-lg font-semibold text-white text-sm'>
								{saved ? 'Сохранено' : 'Сохранить гражданина'}
							</button>
						}
					</div>
				</form>
			</div>
		</FormProvider>
	);
}
