import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useCitizens } from '../context/CitizensContext';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { CitizenProfileHeader } from '../features/citizens/components/profile/CitizenProfileHeader';
import { CitizenProfileSections } from '../features/citizens/components/profile/CitizenProfileSections';
import { getCitizenFullName } from '../utils/citizen';

export function CitizenDetails() {
	const { id } = useParams();
	const navigate = useNavigate();
	const { citizens, deleteCitizen, updateCitizen } = useCitizens();
	const citizen = citizens.find((item) => item.id === id);
	const [selectedTab, setSelectedTab] = useState('personal');
	const [confirmDelete, setConfirmDelete] = useState(false);

	if (!citizen) {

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
		<div className='space-y-5'>
			<Breadcrumbs
				items={[
					{ label: 'Обзор', to: '/' },
					{ label: 'Картотека граждан', to: '/citizens' },
					{ label: getCitizenFullName(citizen) },
				]}
			/>

			<CitizenProfileHeader
				citizen={citizen}
				onDelete={() => setConfirmDelete(true)}
				onAvatarChange={(avatarUrl) => updateCitizen({ ...citizen, avatarUrl })}
			/>

			<CitizenProfileSections
				citizen={citizen}
				selectedTab={selectedTab}
				onTabChange={setSelectedTab}
			/>

			<ConfirmDialog
				open={confirmDelete}
				title='Удалить гражданина?'
				message='Запись будет удалена без возможности восстановления.'
				onCancel={() => setConfirmDelete(false)}
				onConfirm={() => {
					deleteCitizen(citizen.id);
					navigate('/citizens');
				}}
			/>
		</div>
	);
}