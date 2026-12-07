import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	citizenFormSchema,
	getCitizenFormDefaults,
} from '../features/citizen-form/schema.ts';
import { createCitizenRecord } from '../features/citizen-form/utils/createCitizenRecord.ts';
import {
	generateCitizens,
	generateCitizensAsync,
} from '../data/mockCitizens.ts';
import {
	calculateAge,
	getCitizenFullName,
	getDaysUntilNextBirthday,
} from '../utils/citizen.ts';
import { generateAppeals } from '../data/mockAppeals.ts';
import { escapeCsvValue } from '../features/citizens/utils/exportCitizensCsv.ts';
import { getNextAppealNumber } from '../utils/appealNumber.ts';
import { getDisciplineRows } from '../utils/discipline.ts';
import { parseCitizenStoragePayload } from '../utils/citizenStorage.ts';
import { mergeSavedWorkTasks } from '../utils/workTasksStorage.ts';
import { workTasks } from '../data/mockWork.ts';

function createValidFormData() {
	const data = getCitizenFormDefaults();
	data.personal = {
		lastName: 'Иванова',
		firstName: 'Анна',
		middleName: 'Сергеевна',
		birthDate: '1990-01-01',
		gender: 'Женский',
		birthPlace: 'Москва',
		citizenship: 'Российская Федерация',
		maritalStatus: 'Не замужем',
		nationality: 'Русская',
	};
	data.documents[0]!.series = '1234';
	data.documents[0]!.number = '123456';
	data.documents[0]!.issueDate = '2010-01-01';
	data.documents[0]!.issuer = 'УФМС России';
	data.documents[0]!.departmentCode = '123-456';
	data.contacts.primaryPhone = '+79001234567';
	data.contacts.email = 'anna.ivanova@example.ru';
	data.addresses[0]!.region = 'Московская область';
	data.addresses[0]!.city = 'Москва';
	data.addresses[0]!.street = 'Тверская';
	data.addresses[0]!.house = '1';
	data.addresses[0]!.postalCode = '125009';
	data.education[0]!.institution = 'Государственный университет';
	data.education[0]!.specialty = 'Информационные системы';
	data.education[0]!.qualification = 'Бакалавр';
	data.education[0]!.enrollmentYear = '2008';
	data.education[0]!.graduationYear = '2012';

	return data;
}

test('citizen form schema accepts complete data and rejects invalid surname or email', () => {
	const valid = createValidFormData();
	assert.equal(citizenFormSchema.safeParse(valid).success, true);

	const withoutSurname = createValidFormData();
	withoutSurname.personal.lastName = '';
	assert.equal(citizenFormSchema.safeParse(withoutSurname).success, false);

	const invalidEmail = createValidFormData();
	invalidEmail.contacts.email = 'not-an-email';
	assert.equal(citizenFormSchema.safeParse(invalidEmail).success, false);
});

test('citizen form schema rejects an empty documents array', () => {
	const withoutDocuments = createValidFormData();
	withoutDocuments.documents = [];

	assert.equal(citizenFormSchema.safeParse(withoutDocuments).success, false);
});

test('citizen form schema rejects an empty row in an additional collection', () => {
	const data = createValidFormData();
	data.vehicles.push({
		id: 'empty-vehicle',
		type: '',
		brand: '',
		model: '',
		registrationNumber: '',
		vin: '',
	});

	assert.equal(citizenFormSchema.safeParse(data).success, false);
});

test('generated citizens pass form validation', () => {
	const citizens = generateCitizens(100);
	const finalCitizens = generateCitizens(50, 99_950);

	assert.equal(
		citizens.every((citizen) => citizenFormSchema.safeParse(citizen).success),
		true,
	);
	assert.equal(
		finalCitizens.every(
			(citizen) => citizenFormSchema.safeParse(citizen).success,
		),
		true,
	);
});

test('citizen form schema validates identifiers, dates, and employment periods', () => {
	const invalidSeries = createValidFormData();
	invalidSeries.documents[0]!.series = '123';
	assert.equal(citizenFormSchema.safeParse(invalidSeries).success, false);

	const invalidDocumentNumber = createValidFormData();
	invalidDocumentNumber.documents[0]!.number = '12345';
	assert.equal(
		citizenFormSchema.safeParse(invalidDocumentNumber).success,
		false,
	);

	const invalidPostalCode = createValidFormData();
	invalidPostalCode.addresses[0]!.postalCode = '12500';
	assert.equal(citizenFormSchema.safeParse(invalidPostalCode).success, false);

	const futureBirthDate = createValidFormData();
	futureBirthDate.personal.birthDate = '9999-12-31';
	assert.equal(citizenFormSchema.safeParse(futureBirthDate).success, false);

	const graduationBeforeEnrollment = createValidFormData();
	graduationBeforeEnrollment.education[0]!.graduationYear = '2007';
	assert.equal(
		citizenFormSchema.safeParse(graduationBeforeEnrollment).success,
		false,
	);

	const missingEmploymentEndDate = createValidFormData();
	missingEmploymentEndDate.employments.push({
		id: 'employment-1',
		organization: 'Компания',
		position: 'Специалист',
		industry: 'Услуги',
		startDate: '2020-01-01',
		endDate: '',
		current: false,
		workPhone: '',
	});
	assert.equal(
		citizenFormSchema.safeParse(missingEmploymentEndDate).success,
		false,
	);

	const employmentEndingTooEarly = createValidFormData();
	employmentEndingTooEarly.employments.push({
		id: 'employment-2',
		organization: 'Компания',
		position: 'Специалист',
		industry: 'Услуги',
		startDate: '2020-01-02',
		endDate: '2020-01-01',
		current: false,
		workPhone: '',
	});
	assert.equal(
		citizenFormSchema.safeParse(employmentEndingTooEarly).success,
		false,
	);
});

test('citizen record creation preserves existing identity and creation date', () => {
	const existing = generateCitizens(1)[0];
	assert.ok(existing);

	const record = createCitizenRecord(createValidFormData(), existing);

	assert.equal(record.id, existing.id);
	assert.equal(record.additional.createdAt, existing.additional.createdAt);
	assert.equal(record.personal.lastName, 'Иванова');
	assert.notEqual(record.additional.updatedAt, '');
	assert.equal(record.auditLog.length, existing.auditLog.length + 1);
	assert.equal(record.auditLog.at(-1)?.action, 'Данные обновлены');
});

test('citizen record creation assigns unique IDs to consecutive new records', () => {
	const firstRecord = createCitizenRecord(createValidFormData());
	const secondRecord = createCitizenRecord(createValidFormData());

	assert.notEqual(firstRecord.id, secondRecord.id);
	assert.equal(firstRecord.auditLog[0]?.action, 'Запись создана');
});

test('chunked citizen generation keeps IDs unique across offsets', async () => {
	const citizens = await generateCitizensAsync(5, 2);

	assert.deepEqual(
		citizens.map((citizen) => citizen.id),
		['REG-10001', 'REG-10002', 'REG-10003', 'REG-10004', 'REG-10005'],
	);
	assert.deepEqual(
		generateCitizens(2, 2).map((citizen) => citizen.id),
		['REG-10003', 'REG-10004'],
	);
});

test('citizen name and age helpers return formatted values', () => {
	const citizen = generateCitizens(1)[0];
	assert.ok(citizen);
	assert.equal(
		getCitizenFullName(citizen),
		`${citizen.personal.lastName} ${citizen.personal.firstName} ${citizen.personal.middleName}`,
	);

	const today = new Date();
	const birthday = new Date(
		today.getFullYear() - 30,
		today.getMonth(),
		today.getDate(),
	);
	const birthDate = `${birthday.getFullYear()}-${String(birthday.getMonth() + 1).padStart(2, '0')}-${String(birthday.getDate()).padStart(2, '0')}`;
	assert.equal(calculateAge(birthDate), 30);
});

test('birthday countdown returns calendar days and zero on the birthday', () => {
	const today = new Date('2026-03-10T12:00:00Z');
	assert.equal(getDaysUntilNextBirthday('1990-03-10', today), 0);
	assert.equal(getDaysUntilNextBirthday('1990-03-12', today), 2);
	assert.equal(getDaysUntilNextBirthday('1990-03-09', today), 364);
});

test('appeal numbering advances beyond the largest existing suffix', () => {
	const number = getNextAppealNumber(
		[{ number: 'ОБР-2026-10008' }, { number: 'ОБР-2026-10002' }],
		'2026-06-01',
	);
	assert.equal(number, 'ОБР-2026-10009');
});

test('discipline rows count only completions finished by their deadline as on time', () => {
	const rows = getDisciplineRows(
		[
			{
				assignee: 'Иванова',
				status: 'Исполнено',
				completedAt: '2026-06-02',
				dueDate: '2026-06-03',
			},
			{
				assignee: 'Иванова',
				status: 'Исполнено',
				completedAt: '2026-06-04',
				dueDate: '2026-06-03',
			},
		],
		'2026-06-05',
	);

	assert.equal(rows[0]?.completed, 2);
	assert.equal(rows[0]?.onTime, 1);
	assert.equal(rows[0]?.compliance, 50);
});

test('citizen storage parser reports invalid records instead of dropping them silently', () => {
	assert.throws(
		() => parseCitizenStoragePayload(JSON.stringify([{ id: 7 }])),
		/не удалось загрузить все записи/i,
	);
});

test('citizen storage keeps legacy empty rows loadable for repair in the form', () => {
	const citizen = generateCitizens(1)[0];
	assert.ok(citizen);
	citizen.vehicles.push({
		id: 'legacy-empty-vehicle',
		type: '',
		brand: '',
		model: '',
		registrationNumber: '',
		vin: '',
	});

	const parsed = parseCitizenStoragePayload(JSON.stringify([citizen]));
	assert.equal(parsed.length, 1);
	assert.equal(parsed[0]?.vehicles.at(-1)?.id, 'legacy-empty-vehicle');
});

test('saved task status does not overwrite the refreshed demo deadline', () => {
	const [seed] = workTasks;
	assert.ok(seed);
	const merged = mergeSavedWorkTasks(
		[seed],
		[
			{
				...seed,
				dueDate: '2000-01-01',
				status: 'На проверке',
				onControl: true,
			},
		],
	);

	assert.equal(merged[0]?.dueDate, seed.dueDate);
	assert.equal(merged[0]?.status, 'На проверке');
	assert.equal(merged[0]?.onControl, true);
});

test('CSV keeps a Russian phone number free of a leading apostrophe', () => {
	assert.equal(
		escapeCsvValue('+7 (999) 123-45-67', true),
		'"+7 (999) 123-45-67"',
	);
});

test('appeal generator uses existing citizens and includes deadline variants', () => {
	const citizens = generateCitizens(48);
	const appeals = generateAppeals(citizens, 48);
	const citizenIds = new Set(citizens.map((citizen) => citizen.id));

	assert.equal(
		appeals.every((appeal) => citizenIds.has(appeal.citizenId)),
		true,
	);

	const today = new Date();
	const todayDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

	assert.equal(
		appeals.some((appeal) => appeal.dueDate === todayDate),
		true,
	);
	assert.equal(
		appeals.some((appeal) => appeal.dueDate < todayDate),
		true,
	);
	assert.equal(
		appeals.some((appeal) => appeal.dueDate > todayDate),
		true,
	);
});

test('deterministic citizen generation covers 100000 records and array end', () => {
	const citizens = generateCitizens(50, 99_950);
	assert.equal(citizens.length, 50);
	assert.equal(citizens[0]?.id, 'REG-109951');
	assert.equal(citizens.at(-1)?.id, 'REG-110000');
});

test('CSV escaping protects formulas and quote characters', () => {
	assert.equal(escapeCsvValue('=SUM(A1:A2)'), '"\'=SUM(A1:A2)"');
	assert.equal(escapeCsvValue('Привет "город"'), '"Привет ""город"""');
});

test('calculateAge handles birthday boundaries', () => {
	const today = new Date();
	const dateBeforeBirthday = new Date(
		today.getFullYear() - 30,
		today.getMonth(),
		today.getDate(),
	);
	dateBeforeBirthday.setDate(dateBeforeBirthday.getDate() - 1);
	const dateAtBirthday = new Date(
		today.getFullYear() - 30,
		today.getMonth(),
		today.getDate(),
	);
	const dateAfterBirthday = new Date(
		today.getFullYear() - 30,
		today.getMonth(),
		today.getDate(),
	);
	dateAfterBirthday.setDate(dateAfterBirthday.getDate() + 1);
	const format = (date: Date) =>
		`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

	assert.equal(calculateAge(format(dateBeforeBirthday)), 30);
	assert.equal(calculateAge(format(dateAtBirthday)), 30);
	assert.equal(calculateAge(format(dateAfterBirthday)), 29);
});
