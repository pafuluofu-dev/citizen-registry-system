import { X } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { SearchInput } from '../../../components/ui/SearchInput';
import { Select } from '../../../components/ui/Select';
import type { CitizenFilterValues } from '../hooks/useCitizenFilters';

interface Props {
	filters: CitizenFilterValues;
	hasFilters: boolean;
	onChange: (key: keyof CitizenFilterValues, value: string) => void;
	onReset: () => void;
}

export function CitizenFilters({
	filters,
	hasFilters,
	onChange,
	onReset,
}: Props) {

	return (
		<div className='bg-white p-4 border border-slate-200 rounded-xl'>
			<div className='flex flex-wrap items-center gap-2'>
				<SearchInput
					value={filters.query}
					onChange={(event) => onChange('query', event.target.value)}
					className='flex-1 min-w-[220px]'
					placeholder='ФИО, ID, телефон, email, ИНН, СНИЛС или документ'
				/>

				<Select
					value={filters.gender}
					aria-label='Фильтр по полу'
					onChange={(event) => onChange('gender', event.target.value)}
					className='!w-auto'
				>
					<option value=''>Пол</option>
					<option>Мужской</option>
					<option>Женский</option>
				</Select>

				<Select
					value={filters.age}
					aria-label='Фильтр по возрасту'
					onChange={(event) => onChange('age', event.target.value)}
					className='!w-auto'
				>
					<option value=''>Возраст</option>
					<option value='18-30'>18–30</option>
					<option value='31-45'>31–45</option>
					<option value='46-60'>46–60</option>
					<option value='60+'>60+</option>
				</Select>

				<Select
					value={filters.marital}
					aria-label='Фильтр по семейному положению'
					onChange={(event) => onChange('marital', event.target.value)}
					className='!w-auto'
				>
					<option value=''>Семейное положение</option>
					<option>Не женат / не замужем</option>
					<option>Женат / замужем</option>
					<option>В разводе</option>
					<option>Вдовец / вдова</option>
				</Select>

				<Select
					value={filters.education}
					aria-label='Фильтр по образованию'
					onChange={(event) => onChange('education', event.target.value)}
					className='!w-auto'
				>
					<option value=''>Образование</option>
					<option>Среднее общее</option>
					<option>Среднее профессиональное</option>
					<option>Высшее</option>
					<option>Аспирантура</option>
				</Select>

				<Select
					value={filters.status}
					aria-label='Фильтр по статусу'
					onChange={(event) => onChange('status', event.target.value)}
					className='!w-auto'
				>
					<option value=''>Статус</option>
					<option>Активная</option>
					<option>На проверке</option>
					<option>Архивная</option>
				</Select>
				{hasFilters && (
					<Button variant='ghost' onClick={onReset}>

						<X size={15} />
						Сбросить
					</Button>
				)}
			</div>
		</div>
	);
}
