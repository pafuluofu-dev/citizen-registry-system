import { z } from 'zod';
import type { Citizen } from '../../types/citizen';
import { getLocalDateString } from '../../utils/citizen.ts';

export const citizenFormSchema = z.object({
	personal: z.object({
		lastName: z.string().trim().min(2, 'Укажите фамилию'),
		firstName: z.string().trim().min(2, 'Укажите имя'),
		middleName: z.string().trim().min(2, 'Укажите отчество'),
		birthDate: z.string().min(1, 'Укажите дату рождения'),
		gender: z.enum(['Мужской', 'Женский']),
		birthPlace: z.string().trim().min(2, 'Укажите место рождения'),
		citizenship: z.string().trim().min(2, 'Укажите гражданство'),
		maritalStatus: z.string().min(1, 'Укажите семейное положение'),
		nationality: z.string().trim().min(2, 'Укажите национальность'),
	}),
	documents: z
		.array(
			z.object({
				id: z.string(),
				type: z.string().trim().min(2, 'Укажите тип документа'),
				series: z.string().trim().min(2, 'Укажите серию документа'),
				number: z.string().trim().min(2, 'Укажите номер документа'),
				issueDate: z.string().min(1, 'Укажите дату выдачи'),
				issuer: z.string().trim().min(2, 'Укажите, кем выдан документ'),
				departmentCode: z.string().trim().min(2, 'Укажите код подразделения'),
				expiryDate: z.string(),
			}),
		)
		.min(1, 'Добавьте хотя бы один документ'),
	contacts: z.object({
		primaryPhone: z.string().min(6, 'Укажите основной телефон'),
		secondaryPhone: z.string(),
		email: z.string().email('Некорректный адрес электронной почты'),
		preferredContact: z.enum(['Телефон', 'Email', 'Сообщение']),
	}),
	addresses: z
		.array(
			z.object({
				id: z.string(),
				type: z.enum(['Регистрация', 'Фактический']),
				country: z.string().trim().min(2, 'Укажите страну'),
				region: z.string().trim().min(2, 'Укажите регион'),
				city: z.string().trim().min(2, 'Укажите город'),
				street: z.string().trim().min(2, 'Укажите улицу'),
				house: z.string().trim().min(1, 'Укажите номер дома'),
				building: z.string(),
				apartment: z.string(),
				postalCode: z
					.string()
					.trim()
					.min(5, 'Укажите индекс (минимум 5 символов)'),
			}),
		)
		.min(1, 'Добавьте хотя бы один адрес'),
	familyStatus: z.string().min(1, 'Укажите семейное положение'),
	relatives: z.array(
		z.object({
			id: z.string(),
			fullName: z.string().trim().min(3, 'Укажите ФИО родственника'),
			birthDate: z.string(),
			relation: z.string().trim().min(2, 'Укажите степень родства'),
			details: z.string(),
		}),
	),
	education: z
		.array(
			z.object({
				id: z.string(),
				level: z.string().trim().min(2, 'Укажите уровень образования'),
				institution: z.string().trim().min(2, 'Укажите учебное заведение'),
				specialty: z.string().trim().min(2, 'Укажите специальность'),
				qualification: z.string().trim().min(2, 'Укажите квалификацию'),
				enrollmentYear: z.string().trim().min(4, 'Укажите год поступления'),
				graduationYear: z.string().trim().min(4, 'Укажите год окончания'),
				status: z.enum(['Учится', 'Завершено', 'Отчислен']),
			}),
		)
		.min(1, 'Добавьте хотя бы одну запись об образовании'),
	employments: z.array(
		z.object({
			id: z.string(),
			organization: z.string().trim().min(2, 'Укажите организацию'),
			position: z.string().trim().min(2, 'Укажите должность'),
			industry: z.string().trim().min(2, 'Укажите сферу деятельности'),
			startDate: z.string().min(1, 'Укажите дату трудоустройства'),
			endDate: z.string(),
			current: z.boolean(),
			workPhone: z.string(),
		}),
	),
	additional: z.object({
		languages: z.array(z.string()),
		qualifications: z.array(z.string()),
		driverCategories: z.array(z.string()),
		comments: z.string(),
		createdAt: z.string(),
		updatedAt: z.string(),
	}),
	benefits: z.object({
		inn: z.string(),
		snils: z.string(),
		omsNumber: z.string(),
		militaryStatus: z.enum([
			'Не военнообязанный',
			'Военнообязанный',
			'В запасе',
			'Освобождён',
		]),
		militaryRank: z.string(),
		disabilityGroup: z.enum(['Нет', 'I группа', 'II группа', 'III группа']),
		benefitCategory: z.enum([
			'Нет',
			'Ветеран труда',
			'Многодетная семья',
			'Инвалид',
			'Пенсионер',
		]),
		taxDeduction: z.boolean(),
		pensioner: z.boolean(),
	}),
	status: z.enum(['Активная', 'На проверке', 'Архивная']),
	registeredAt: z.string(),
});

export type CitizenFormData = z.infer<typeof citizenFormSchema>;

export function getCitizenFormDefaults(citizen?: Citizen): CitizenFormData {
	const today = getLocalDateString();
	if (citizen) {
		return {
			personal: citizen.personal,
			documents: citizen.documents,
			contacts: citizen.contacts,
			addresses: citizen.addresses,
			familyStatus: citizen.familyStatus,
			relatives: citizen.relatives,
			education: citizen.education,
			employments: citizen.employments,
			additional: citizen.additional,
			benefits: citizen.benefits ?? {
				inn: '',
				snils: '',
				omsNumber: '',
				militaryStatus: 'Не военнообязанный',
				militaryRank: '',
				disabilityGroup: 'Нет',
				benefitCategory: 'Нет',
				taxDeduction: false,
				pensioner: false,
			},
			status: citizen.status,
			registeredAt: citizen.registeredAt,
		};
	}

	return {
		personal: {
			lastName: '',
			firstName: '',
			middleName: '',
			birthDate: '',
			gender: 'Мужской',
			birthPlace: '',
			citizenship: 'Российская Федерация',
			maritalStatus: 'Не женат / не замужем',
			nationality: '',
		},
		documents: [
			{
				id: 'new-document',
				type: 'Паспорт гражданина РФ',
				series: '',
				number: '',
				issueDate: '',
				issuer: '',
				departmentCode: '',
				expiryDate: '',
			},
		],
		contacts: {
			primaryPhone: '',
			secondaryPhone: '',
			email: '',
			preferredContact: 'Телефон',
		},
		addresses: [
			{
				id: 'new-address',
				type: 'Регистрация',
				country: 'Российская Федерация',
				region: '',
				city: '',
				street: '',
				house: '',
				building: '',
				apartment: '',
				postalCode: '',
			},
		],
		familyStatus: 'Не женат / не замужем',
		relatives: [],
		education: [
			{
				id: 'new-education',
				level: 'Высшее',
				institution: '',
				specialty: '',
				qualification: '',
				enrollmentYear: '',
				graduationYear: '',
				status: 'Завершено',
			},
		],
		employments: [],
		additional: {
			languages: ['Русский'],
			qualifications: [],
			driverCategories: [],
			comments: '',
			createdAt: today,
			updatedAt: today,
		},
		benefits: {
			inn: '',
			snils: '',
			omsNumber: '',
			militaryStatus: 'Не военнообязанный',
			militaryRank: '',
			disabilityGroup: 'Нет',
			benefitCategory: 'Нет',
			taxDeduction: false,
			pensioner: false,
		},
		status: 'Активная',
		registeredAt: today,
	};
}
