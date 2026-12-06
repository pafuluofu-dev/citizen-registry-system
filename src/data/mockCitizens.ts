import type {
	Citizen,
	Education,
	Employment,
	Address,
	FamilyMember,
} from '../types/citizen';
import { createSeededRandom } from '../utils/seededRandom';

const firstNamesMale = [
	'Александр',
	'Дмитрий',
	'Максим',
	'Илья',
	'Артём',
	'Никита',
	'Сергей',
	'Роман',
	'Алексей',
	'Павел',
	'Михаил',
	'Владимир',
	'Егор',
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
	'Полина',
	'Наталья',
	'Татьяна',
	'Светлана',
	'Юлия',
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
	'Новиков',
	'Фёдоров',
	'Михайлов',
	'Белов',
	'Соколов',
];
const patronymics = [
	'Александрович',
	'Дмитриевич',
	'Сергеевич',
	'Андреевич',
	'Игоревич',
	'Николаевич',
	'Владимирович',
	'Михайлович',
	'Павлович',
	'Алексеевич',
	'Егорович',
];
const patronymicsFemale = [
	'Александровна',
	'Дмитриевна',
	'Сергеевна',
	'Андреевна',
	'Игоревна',
	'Николаевна',
	'Владимировна',
	'Михайловна',
	'Павловна',
	'Алексеевна',
	'Егоровна',
];
const cities = [
	'Москва',
	'Санкт-Петербург',
	'Казань',
	'Новосибирск',
	'Екатеринбург',
	'Краснодар',
	'Ростов-на-Дону',
	'Воронеж',
	'Самара',
	'Уфа',
	'Пермь',
	'Тюмень',
	'Волгоград',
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
	'Гоголя',
	'Набережная',
	'Октябрьская',
	'Молодёжная',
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
	'НефтегазСервис',
	'ЭнергоСеть',
	'РегионТранс',
	'МедИнвест',
	'АгроФерма',
	'ГосУслуги',
	'КультураПлюс',
	'НаукаИТ',
];
const specialties = [
	'Информационные системы',
	'Юриспруденция',
	'Экономика и управление',
	'Строительство',
	'Медицина',
	'Логистика',
	'Маркетинг',
	'Образование',
	'Архитектура',
	'Экология',
	'Фармацевтика',
	'Психология',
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
const positions = [
	'Специалист',
	'Аналитик',
	'Инженер',
	'Консультант',
	'Старший специалист',
	'Руководитель отдела',
	'Главный специалист',
	'Экономист',
	'Юрисконсульт',
	'Инженер-программист',
	'Координатор',
	'Технический писатель',
];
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

function pick<T>(random: () => number, values: readonly T[]): T {
	return values[Math.floor(random() * values.length)] ?? values[0];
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
		const random = createSeededRandom(recordIndex + 1);
		const snilsDigits = String(10_000_000_000 + recordIndex);
		const gender = random() > 0.48 ? 'Женский' : 'Мужской';
		const firstNames = gender === 'Женский' ? firstNamesFemale : firstNamesMale;
		const firstNamesLatin =
			gender === 'Женский' ? firstNamesFemaleLatin : firstNamesMaleLatin;
		const firstName = pick(random, firstNames);
		const lastName =
			gender === 'Женский'
				? `${pick(random, lastNames)}а`
				: pick(random, lastNames);
		const emailLastName =
			pick(random, lastNamesLatin) +
			(gender === 'Женский' ? 'a' : '');
		const middleName =
			gender === 'Женский'
				? pick(random, patronymicsFemale)
				: pick(random, patronymics);
		const birthYear = 1962 + ((recordIndex * 7) % 44);
		const birthMonth = 1 + ((recordIndex * 3) % 12);
		const birthDay = 1 + ((recordIndex * 5) % 28);
		const level = pick(random, educationLevels);
		const status = pick(random, [
			'Активная',
			'Активная',
			'Активная',
			'На проверке',
			'Архивная',
		] as const);
		const city = pick(random, cities);
		const citizenship = pick(random, citizenships);
		const education: Education[] = [
			{
				id: `edu-${recordIndex}-1`,
				level,
				institution:
					level === 'Высшее' || level === 'Аспирантура'
						? 'Государственный университет'
						: 'Городской колледж',
				specialty: pick(random, specialties),
				qualification: level === 'Высшее' ? 'Бакалавр' : 'Специалист',
				enrollmentYear: String(birthYear + 17),
				graduationYear: String(birthYear + (level === 'Высшее' ? 23 : 20)),
				status: 'Завершено',
			},
		];
		const employments: Employment[] = [
			{
				id: `emp-${recordIndex}-1`,
				organization: pick(random, organizations),
				position: pick(random, positions),
				industry: pick(random, industries),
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
			street: pick(random, streets),
			house: String(10 + (recordIndex % 90)),
			building: recordIndex % 5 === 0 ? '2' : '',
			apartment: String(1 + (recordIndex % 240)),
			postalCode: String(100000 + (recordIndex % 900000)),
		};
		const relatives: FamilyMember[] =
			recordIndex % 4 === 0
				? []
				: [
						{
							id: `family-${recordIndex}-1`,
							fullName: random() > 0.5
								? `${pick(random, lastNames)}а ${pick(random, firstNamesFemale)} ${pick(random, patronymicsFemale)}`
								: `${pick(random, lastNames)} ${pick(random, firstNamesMale)} ${pick(random, patronymics)}`,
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
				citizenship,
				maritalStatus: maritalStatuses[recordIndex % maritalStatuses.length],
				nationality: nationalities[recordIndex % nationalities.length],
				bloodGroup: ['I(0)+', 'II(A)+', 'III(B)+', 'IV(AB)+'][recordIndex % 4],
				omsNumber: String(1000000000000000 + recordIndex),
				registrationPlace: address.city,
				residencePlace: address.city,
				emergencyContactName: relatives[0]?.fullName ?? 'Не указан',
				emergencyContactPhone: relatives.length ? '+7 (495) 555-10-20' : '',
				messengers: recordIndex % 3 === 0 ? ['Telegram', 'WhatsApp'] : ['Telegram'],
			},
			documents: [
				citizenship === 'Российская Федерация'
					? {
					id: `doc-${recordIndex}-1`,
					type: 'Паспорт гражданина РФ',
					series: passportSeries[recordIndex % passportSeries.length],
					number: String(100000 + ((recordIndex * 37) % 900000)),
					issueDate: `${birthYear + 14}-08-15`,
					issuer: `ОУФМС России по городу ${city}`,
					departmentCode: departmentCodes[recordIndex % departmentCodes.length],
					expiryDate: birthYear + 14 + 20 + '-08-15',
					}
					: {
						id: `doc-${recordIndex}-1`,
						type: random() > 0.55 ? 'Заграничный паспорт иностранного гражданина' : 'Вид на жительство',
						series: random().toString().slice(2, 6).padStart(4, '0'),
						number: String(100000 + ((recordIndex * 37) % 900000)),
						issueDate: `${birthYear + 14}-08-15`,
						issuer: `Миграционная служба Российской Федерации`,
						departmentCode: departmentCodes[recordIndex % departmentCodes.length],
						expiryDate: `${birthYear + 14 + 20}-08-15`,
					},
			],
			contacts: {
				primaryPhone: phoneNumbers[recordIndex % phoneNumbers.length],
				secondaryPhone: recordIndex % 3 === 0 ? '+7 (495) 555-10-20' : '',
				email: `${pick(random, firstNamesLatin)}.${emailLastName}${recordIndex + 1}@example.ru`,
				preferredContact: recordIndex % 2 === 0 ? 'Телефон' : 'Email',
			},
			addresses: [address],
			relatives,
			education,
			employments,
			certifications: recordIndex % 4 === 0 ? [{
				id: `cert-${recordIndex}-1`,
				name: 'Повышение квалификации',
				issuer: 'Государственный образовательный центр',
				issueDate: `${2022 + (recordIndex % 3)}-05-20`,
				expiryDate: `${2027 + (recordIndex % 3)}-05-20`,
				number: `ПК-${recordIndex}-2026`,
			}] : [],
			militaryRecords: recordIndex % 5 === 0 ? [{
				id: `mil-${recordIndex}-1`,
				registrationNumber: `ВУ-${recordIndex}`,
				commission: 'Военный комиссариат города',
				rank: 'Рядовой',
				category: 'Годный',
				validUntil: '2028-12-31',
			}] : [],
			benefitPayments: recordIndex % 6 === 0 ? [{
				id: `benefit-${recordIndex}-1`,
				category: 'Региональная льгота',
				type: 'Ежемесячная выплата',
				amount: 2500 + (recordIndex % 10) * 100,
				startDate: '2026-01-01',
				endDate: '2026-12-31',
				status: 'Назначена',
			}] : [],
			taxRecords: [{
				id: `tax-${recordIndex}-1`,
				year: 2025,
				type: 'Налоговая декларация',
				amount: 12_000 + (recordIndex % 20) * 500,
				status: 'Принята',
				authority: 'ФНС России',
			}],
			vehicles: recordIndex % 7 === 0 ? [{
				id: `vehicle-${recordIndex}-1`,
				type: 'Легковой автомобиль',
				brand: 'Лада',
				model: 'Vesta',
				registrationNumber: `А${100 + (recordIndex % 899)}АА77`,
				vin: `XTA210001${String(recordIndex).padStart(7, '0')}`,
			}] : [],
			properties: recordIndex % 8 === 0 ? [{
				id: `property-${recordIndex}-1`,
				type: 'Квартира',
				address: `${address.city}, ул. ${address.street}, д. ${address.house}`,
				cadastralNumber: `77:${recordIndex}:100`,
				area: 45 + (recordIndex % 50),
				ownershipShare: 100,
			}] : [],
			bankAccounts: recordIndex % 9 === 0 ? [{
				id: `bank-${recordIndex}-1`,
				bankName: 'Банк ППК',
				accountNumber: `408178100999100${String(recordIndex).padStart(7, '0')}`,
				bik: '044525999',
				currency: 'RUB',
			}] : [],
			medicalRecords: [{
				id: `medical-${recordIndex}-1`,
				type: 'Диспансеризация',
				policyNumber: String(1000000000000000 + recordIndex),
				clinic: 'Городская поликлиника',
				date: '2026-03-15',
				result: 'Признаки патологии не выявлены',
				nextDate: '2027-03-15',
			}],
			vaccinations: [{
				id: `vaccination-${recordIndex}-1`,
				name: 'Грипп',
				date: '2025-10-10',
				dose: 'Первая доза',
				clinic: 'Городская поликлиника',
			}],
			awards: recordIndex % 11 === 0 ? [{
				id: `award-${recordIndex}-1`,
				name: 'Благодарность',
				issuer: 'Администрация региона',
				date: '2025-06-12',
				number: `Б-${recordIndex}`,
			}] : [],
			penalties: recordIndex % 13 === 0 ? [{
				id: `penalty-${recordIndex}-1`,
				type: 'Административное взыскание',
				date: '2025-08-20',
				authority: 'Государственная административная комиссия',
				status: 'Исполнено',
				amount: 1500,
			}] : [],
			auditLog: [{
				id: `audit-${recordIndex}-1`,
				date: '2026-12-06',
				actor: 'Система',
				action: 'Запись создана',
				comment: 'Данные подготовлены демонстрационным генератором',
			}],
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
					recordIndex % 4 === 0
						? 'Военнообязанный'
						: recordIndex % 4 === 1
							? 'В запасе'
							: recordIndex % 4 === 2
								? 'Освобождён'
								: 'Не военнообязанный',
				militaryRank: recordIndex % 4 === 0 ? 'Рядовой' : '',
				disabilityGroup:
					recordIndex % 20 === 0
						? 'I группа'
						: recordIndex % 15 === 0
							? 'II группа'
							: recordIndex % 10 === 0
								? 'III группа'
								: 'Нет',
				benefitCategory:
					recordIndex % 25 === 0
						? 'Ветеран труда'
						: recordIndex % 12 === 0
							? 'Многодетная семья'
							: recordIndex % 10 === 0
								? 'Инвалид'
								: birthYear < 1965
									? 'Пенсионер'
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
