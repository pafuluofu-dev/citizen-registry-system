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
import { calculateAge, getCitizenFullName } from '../utils/citizen.ts';
import { generateAppeals } from '../data/mockAppeals.ts';
import { escapeCsvValue } from '../features/citizens/utils/exportCitizensCsv.ts';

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
});

test('citizen record creation assigns unique IDs to consecutive new records', () => {
	const firstRecord = createCitizenRecord(createValidFormData());
	const secondRecord = createCitizenRecord(createValidFormData());

	assert.notEqual(firstRecord.id, secondRecord.id);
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

test('appeal generator uses existing citizens and includes deadline variants', () => {
	const citizens = generateCitizens(48);
	const appeals = generateAppeals(citizens, 48);
	const citizenIds = new Set(citizens.map((citizen) => citizen.id));

	assert.equal(appeals.every((appeal) => citizenIds.has(appeal.citizenId)), true);

	const today = new Date();
	const todayDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

	assert.equal(appeals.some((appeal) => appeal.dueDate === todayDate), true);
	assert.equal(appeals.some((appeal) => appeal.dueDate < todayDate), true);
	assert.equal(appeals.some((appeal) => appeal.dueDate > todayDate), true);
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
	const dateBeforeBirthday = new Date(today.getFullYear() - 30, today.getMonth(), today.getDate());
	dateBeforeBirthday.setDate(dateBeforeBirthday.getDate() - 1);
	const dateAtBirthday = new Date(today.getFullYear() - 30, today.getMonth(), today.getDate());
	const dateAfterBirthday = new Date(today.getFullYear() - 30, today.getMonth(), today.getDate());
	dateAfterBirthday.setDate(dateAfterBirthday.getDate() + 1);
	const format = (date: Date) =>
		`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

	assert.equal(calculateAge(format(dateBeforeBirthday)), 30);
	assert.equal(calculateAge(format(dateAtBirthday)), 30);
	assert.equal(calculateAge(format(dateAfterBirthday)), 29);
});