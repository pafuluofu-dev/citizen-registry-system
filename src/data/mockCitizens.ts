import type {
	Citizen,
	Education,
	Employment,
	Address,
	FamilyMember,
} from '../types/citizen';

const firstNamesMale = [
	'Александр',
	'Дмитрий',
	'Максим',
	'Илья',
	'Артём',
	'Никита',
	'Сергей',
	'Роман',
];

const firstNamesFemale = [
	'Анна',
	'Мария',
	'Екатерина',
	'Елена',
	'Дарья',
	'Ольга',
	'Виктория',
	'Алина',
];

const lastNames = [
	'Иванов',
	'Петров',
	'Сидоров',
	'Кузнецов',
	'Смирнов',
	'Попов',
	'Васильев',
	'Морозов',
];

const patronymics = [
	'Александрович',
	'Дмитриевич',
	'Сергеевич',
	'Андреевич',
	'Игоревич',
	'Николаевич',
];

const patronymicsFemale = [
	'Александровна',
	'Дмитриевна',
	'Сергеевна',
	'Андреевна',
	'Игоревна',
	'Николаевна',
];

const cities = [
	'Москва',
	'Санкт-Петербург',
	'Казань',
	'Новосибирск',
	'Екатеринбург',
	'Краснодар',
];

const citizenships = [
	'Российская Федерация',
	'Республика Казахстан',
	'Республика Беларусь',
	'Кыргызская Республика',
	'Республика Армения',
];

const nationalities = [
	'Русская',
	'Татарская',
	'Казахская',
	'Белорусская',
	'Армянская',
	'Кыргызская',
];

const streets = [
	'Ленина',
	'Мира',
	'Центральная',
	'Садовая',
	'Пушкина',
	'Советская',
];

const educationLevels = [
	'Среднее общее',
	'Среднее профессиональное',
	'Высшее',
	'Аспирантура',
];

const organizations = [
	'Горсервис',
	'ТехноПром',
	'МедЦентр',
	'ТрастБанк',
	'ИнфоСистема',
	'СтройГрад',
];

const specialties = [
	'Информационные системы',
	'Юриспруденция',
	'Экономика и управление',
	'Строительство',
	'Медицина',
	'Логистика',
];

const industries = [
	'Информационные технологии',
	'Финансы и банковский сектор',
	'Строительство и девелопмент',
	'Государственное управление',
	'Здравоохранение',
	'Логистика',
];

const comments = [
	'Данные подготовлены для демонстрации интерфейса.',
	'Сведения проверены при последнем обращении.',
	'Требуется плановое обновление документов.',
	'Контактные данные подтверждены гражданином.',
	'Запись включена в демонстрационную выборку.',
	'Дополнительные сведения ожидают уточнения.',
];

const maritalStatuses = [
	'Не женат / не замужем',
	'Женат / замужем',
	'В разводе',
	'Вдовец / вдова',
];

const positions = ['Специалист', 'Аналитик', 'Инженер', 'Консультант'];

const transliteration: Record<string, string> = {
	а: 'a',
	б: 'b',
	в: 'v',
	г: 'g',
	д: 'd',
	е: 'e',
	ё: 'yo',
	ж: 'zh',
	з: 'z',
	и: 'i',
	й: 'y',
	к: 'k',
	л: 'l',
	м: 'm',
	н: 'n',
	о: 'o',
	п: 'p',
	р: 'r',
	с: 's',
	т: 't',
	у: 'u',
	ф: 'f',
	х: 'kh',
	ц: 'ts',
	ч: 'ch',
	ш: 'sh',
	щ: 'shch',
	ъ: '',
	ы: 'y',
	ь: '',
	э: 'e',
	ю: 'yu',
	я: 'ya',
};

function transliterate(value: string) {
	return value
		.toLowerCase()
		.replace(/[а-яё]/g, (character) => transliteration[character] ?? character);
}

const firstNamesMaleLatin = firstNamesMale.map(transliterate);

const firstNamesFemaleLatin = firstNamesFemale.map(transliterate);

const lastNamesLatin = lastNames.map(transliterate);

function pad(value: number) {
	return String(value).padStart(2, '0');
}

const twoDigitStrings = Array.from({ length: 100 }, (_, value) =>
	value < 10 ? `0${value}` : String(value),
);

const passportSeries = Array.from({ length: 100 }, (_, index) =>
	String(4000 + index),
);

const phoneNumbers = Array.from({ length: 900 }, (_, index) => {
	const firstPart = 100 + index;

	return `+7 (900) ${firstPart}-${twoDigitStrings[index % 100]}-${twoDigitStrings[(index * 7) % 100]}`;
});

const departmentCodes = Array.from(
	{ length: 450 },
	(_, index) => `${(index % 90) + 100}-${twoDigitStrings[index % 100]}`,
);

const statuses = Array.from({ length: 187 }, (_, index) =>
	index % 11 === 0 ? 'На проверке'
	: index % 17 === 0 ? 'Архивная'
	: 'Активная',
);

function dateToString(date: Date) {
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function validateCount(count: number) {
	if (!Number.isInteger(count) || count < 0) {
		throw new RangeError(
			'Количество записей должно быть целым неотрицательным числом',
		);
	}
}

export function generateCitizens(count = 48, offset = 0): Citizen[] {
	validateCount(count);

	if (!Number.isInteger(offset) || offset < 0) {
		throw new RangeError('Смещение должно быть целым неотрицательным числом');
	}

	const today = new Date();

	const dates = Array.from({ length: 180 }, (_, daysAgo) => {
		const date = new Date(today);
		date.setDate(today.getDate() - daysAgo);

		return dateToString(date);
	});

	const citizens = new Array<Citizen>(count);

	for (let index = 0; index < count; index += 1) {
		const recordIndex = offset + index;

		const snilsDigits = String(10_000_000_000 + recordIndex);

		const gender = recordIndex % 3 === 0 ? 'Женский' : 'Мужской';

		const firstNames = gender === 'Женский' ? firstNamesFemale : firstNamesMale;

		const firstNamesLatin =
			gender === 'Женский' ? firstNamesFemaleLatin : firstNamesMaleLatin;
		const firstName = firstNames[recordIndex % firstNames.length];

		const lastName =
			gender === 'Женский' ?
				`${lastNames[recordIndex % lastNames.length]}а`
			:	lastNames[recordIndex % lastNames.length];
		const emailLastName =
			lastNamesLatin[recordIndex % lastNamesLatin.length] +
			(gender === 'Женский' ? 'a' : '');
		const middleName =
			gender === 'Женский' ?
				patronymicsFemale[recordIndex % patronymicsFemale.length]
			:	patronymics[recordIndex % patronymics.length];
		const birthYear = 1962 + ((recordIndex * 7) % 44);

		const birthMonth = 1 + ((recordIndex * 3) % 12);

		const birthDay = 1 + ((recordIndex * 5) % 28);

		const level = educationLevels[recordIndex % educationLevels.length];

		const status = statuses[recordIndex % statuses.length];

		const city = cities[recordIndex % cities.length];

		const education: Education[] = [
			{
				id: `edu-${recordIndex}-1`,
				level,
				institution:
					level === 'Высшее' || level === 'Аспирантура' ?
						'Государственный университет'
					:	'Городской колледж',
				specialty: specialties[recordIndex % specialties.length],
				qualification: level === 'Высшее' ? 'Бакалавр' : 'Специалист',
				enrollmentYear: String(birthYear + 17),
				graduationYear: String(birthYear + (level === 'Высшее' ? 23 : 20)),
				status: 'Завершено',
			},
		];

		const employments: Employment[] = [
			{
				id: `emp-${recordIndex}-1`,
				organization: organizations[recordIndex % organizations.length],
				position: positions[recordIndex % positions.length],
				industry: industries[recordIndex % industries.length],
				startDate: `${2020 + (recordIndex % 4)}-04-01`,
				endDate: '',
				current: true,
				workPhone: `+7 (495) ${100 + recordIndex}-77-22`,
			},
		];

		const address: Address = {
			id: `address-${recordIndex}-1`,
			type: 'Регистрация',
			country: 'Российская Федерация',
			region: 'Центральный федеральный округ',
			city,
			street: streets[recordIndex % streets.length],
			house: String(10 + (recordIndex % 90)),
			building: recordIndex % 5 === 0 ? '2' : '',
			apartment: String(1 + (recordIndex % 240)),
			postalCode: String(100000 + (recordIndex % 900000)),
		};

		const relatives: FamilyMember[] =
			recordIndex % 4 === 0 ?
				[]
			:	[
					{
						id: `family-${recordIndex}-1`,
						fullName:
							recordIndex % 2 === 0 ?
								`Мария ${middleName.replace('евич', 'евна')}`
							:	`Иван Иванович Иванов`,
						birthDate: `${1988 + (recordIndex % 15)}-06-12`,
						relation: recordIndex % 2 === 0 ? 'Супруг / супруга' : 'Ребёнок',
						details: 'Контактные сведения подтверждены',
					},
				];

		citizens[index] = {
			id: `REG-${String(10001 + recordIndex).padStart(5, '0')}`,
			personal: {
				lastName,
				firstName,
				middleName,
				birthDate: `${birthYear}-${twoDigitStrings[birthMonth]}-${twoDigitStrings[birthDay]}`,
				gender,
				birthPlace: city,
				citizenship: citizenships[recordIndex % citizenships.length],
				maritalStatus: maritalStatuses[recordIndex % maritalStatuses.length],
				nationality: nationalities[recordIndex % nationalities.length],
			},
			documents: [
				{
					id: `doc-${recordIndex}-1`,
					type: 'Паспорт гражданина РФ',
					series: passportSeries[recordIndex % passportSeries.length],
					number: String(100000 + ((recordIndex * 37) % 900000)),
					issueDate: `${birthYear + 14}-08-15`,
					issuer: `ОУФМС России по городу ${city}`,
					departmentCode: departmentCodes[recordIndex % departmentCodes.length],
					expiryDate: birthYear + 14 + 20 + '-08-15',
				},
			],
			contacts: {
				primaryPhone: phoneNumbers[recordIndex % phoneNumbers.length],
				secondaryPhone: recordIndex % 3 === 0 ? '+7 (495) 555-10-20' : '',
				email: `${firstNamesLatin[recordIndex % firstNamesLatin.length]}.${emailLastName}${recordIndex + 1}@example.ru`,
				preferredContact: recordIndex % 2 === 0 ? 'Телефон' : 'Email',
			},
			addresses: [address],
			familyStatus: maritalStatuses[recordIndex % maritalStatuses.length],
			relatives,
			education,
			employments,
			additional: {
				languages:
					recordIndex % 3 === 0 ? ['Русский', 'Английский'] : ['Русский'],
				qualifications: recordIndex % 4 === 0 ? ['Управление проектами'] : [],
				driverCategories: recordIndex % 5 === 0 ? ['B'] : [],
				comments: comments[recordIndex % comments.length],
				createdAt: dates[recordIndex % dates.length],
				updatedAt: dates[recordIndex % 20],
			},
			benefits: {
				inn: String(7700000000 + recordIndex),
				snils: `${snilsDigits.slice(0, 3)}-${snilsDigits.slice(3, 6)}-${snilsDigits.slice(6, 9)} ${snilsDigits.slice(9)}`,
				omsNumber: String(1000000000000000 + recordIndex),
				militaryStatus:
					recordIndex % 4 === 0 ? 'Военнообязанный'
					: recordIndex % 4 === 1 ? 'В запасе'
					: recordIndex % 4 === 2 ? 'Освобождён'
					: 'Не военнообязанный',
				militaryRank: recordIndex % 4 === 0 ? 'Рядовой' : '',
				disabilityGroup:
					recordIndex % 20 === 0 ? 'I группа'
					: recordIndex % 15 === 0 ? 'II группа'
					: recordIndex % 10 === 0 ? 'III группа'
					: 'Нет',
				benefitCategory:
					recordIndex % 25 === 0 ? 'Ветеран труда'
					: recordIndex % 12 === 0 ? 'Многодетная семья'
					: recordIndex % 10 === 0 ? 'Инвалид'
					: birthYear < 1965 ? 'Пенсионер'
					: 'Нет',
				taxDeduction: recordIndex % 3 === 0,
				pensioner: birthYear < 1965,
			},
			status,
			registeredAt: dates[recordIndex % dates.length],
		};
	}

	return citizens;
}

export async function generateCitizensAsync(
	count: number,
	chunkSize = 10_000,
): Promise<Citizen[]> {
	validateCount(count);

	if (!Number.isInteger(chunkSize) || chunkSize <= 0) {
		throw new RangeError('Размер чанка должен быть положительным целым числом');
	}

	const citizens: Citizen[] = [];
	for (let offset = 0; offset < count; offset += chunkSize) {
		const chunkCount = Math.min(chunkSize, count - offset);
		citizens.push(...generateCitizens(chunkCount, offset));

		if (offset + chunkCount < count) {
			await new Promise<void>((resolve) => setTimeout(resolve, 0));
		}
	}

	return citizens;
}
