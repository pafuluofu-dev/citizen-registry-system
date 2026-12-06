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
import { Button } from '../components/ui/Button';
import { AvatarUpload } from '../components/ui/AvatarUpload';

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
				return form.trigger(['relatives', 'education']);
			case 4:
				return form.trigger([
					'employments',
					'additional',
					'benefits',
					'status',
				]);
			case 5:
				return form.trigger([
					'certifications',
					'militaryRecords',
					'benefitPayments',
					'taxRecords',
					'vehicles',
					'properties',
					'bankAccounts',
					'medicalRecords',
					'vaccinations',
					'awards',
					'penalties',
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
					className='inline-block mt-4 text-[#1E3A8A] text-sm'
				>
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
							label: existing
								? `Редактирование: ${getCitizenFullName(existing)}`
								: 'Новый гражданин',
						},
					]}
				/>

				<Button
					type='button'
					variant='ghost'
					onClick={() =>
						navigate(existing ? `/citizens/${existing.id}` : '/citizens')
					}
					className='w-fit'
				>

					<ArrowLeft size={16} />
					Вернуться
				</Button>

				<div className='bg-white p-5 border border-slate-200 rounded-xl'>
					<AvatarUpload
						name={`${form.watch('personal.lastName')} ${form.watch('personal.firstName')}`}
						value={form.watch('avatarUrl')}
						onChange={(avatarUrl) => form.setValue('avatarUrl', avatarUrl)}
					/>
				</div>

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
					className='bg-white p-5 border border-slate-200 rounded-xl'
				>

					<CitizenFormSteps step={step} />

					<div className='flex justify-between items-center mt-6 pt-5 border-slate-100 border-t'>
						<Button
							type='button'
							variant='outline'
							disabled={step === 0}
							onClick={() => setStep((current) => current - 1)}
						>
							Назад
						</Button>
						{step < formSteps.length - 1 ? (
							<Button
								type='button'
								onClick={goToNextStep}
							>
								Далее
							</Button>
						) : (
							<Button
								type='submit'
								variant='primary'
								disabled={saved}
								className='bg-emerald-600 hover:bg-emerald-700'
							>
								{saved ? 'Сохранено' : 'Сохранить гражданина'}
							</Button>
						)}
					</div>
				</form>
			</div>
		</FormProvider>
	);
}
