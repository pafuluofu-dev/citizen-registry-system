import { z } from 'zod';
import type { Citizen } from '../../types/citizen';
import { getLocalDateString } from '../../utils/citizen';

export const citizenFormSchema = z.object({
	personal: z.object({
		lastName: z.string().trim().min(2, 'Укажите фамилию'),
		firstName: z.string().trim().min(2, 'Укажите имя'),
		middleName: z.string().trim().min(2, 'Укажите отчество'),
		birthDate: z
			.string()
			.min(1, 'Укажите дату рождения')
			.refine((value) => value <= getLocalDateString(), {
				message: 'Дата рождения не может быть в будущем',
			}),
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
				series: z.string().regex(/^\d{4}$/, 'Серия: 4 цифры'),
				number: z.string().regex(/^\d{6}$/, 'Номер: 6 цифр'),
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
		email: z.email('Некорректный адрес электронной почты'),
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
				postalCode: z.string().regex(/^\d{6}$/, 'Индекс: 6 цифр'),
			}),
		)
		.min(1, 'Добавьте хотя бы один адрес'),
	relatives: z.array(
		z.object({
			id: z.string(),
			fullName: z.string().trim().min(3, 'Укажите ФИО родственника'),
			birthDate: z
				.string()
				.min(1, 'Укажите дату рождения родственника')
				.refine((value) => value <= getLocalDateString(), {
					message: 'Дата рождения родственника не может быть в будущем',
				}),
			relation: z.string().trim().min(2, 'Укажите степень родства'),
			details: z.string(),
		}),
	),
	education: z
		.array(
			z
				.object({
					id: z.string(),
					level: z.string().trim().min(2, 'Укажите уровень образования'),
					institution: z.string().trim().min(2, 'Укажите учебное заведение'),
					specialty: z.string().trim().min(2, 'Укажите специальность'),
					qualification: z.string().trim().min(2, 'Укажите квалификацию'),
					enrollmentYear: z
						.string()
						.trim()
						.regex(/^\d{4}$/, 'Укажите год поступления в формате ГГГГ'),
					graduationYear: z
						.string()
						.trim()
						.regex(/^\d{4}$/, 'Укажите год окончания в формате ГГГГ'),
					status: z.enum(['Учится', 'Завершено', 'Отчислен']),
				})
				.refine(
					(education) =>
						Number(education.graduationYear) >=
						Number(education.enrollmentYear),
					{
						path: ['graduationYear'],
						message: 'Год окончания должен быть не раньше года поступления',
					},
				),
		)
		.min(1, 'Добавьте хотя бы одну запись об образовании'),
	employments: z.array(
		z
			.object({
				id: z.string(),
				organization: z.string().trim().min(2, 'Укажите организацию'),
				position: z.string().trim().min(2, 'Укажите должность'),
				industry: z.string().trim().min(2, 'Укажите сферу деятельности'),
				startDate: z.string().min(1, 'Укажите дату трудоустройства'),
				endDate: z.string(),
				current: z.boolean(),
				workPhone: z.string(),
			})
			.superRefine((employment, context) => {
				if (employment.current) return;

				if (!employment.endDate) {
					context.addIssue({
						code: 'custom',
						path: ['endDate'],
						message: 'Укажите дату увольнения',
					});
				} else if (employment.endDate < employment.startDate) {
					context.addIssue({
						code: 'custom',
						path: ['endDate'],
						message:
							'Дата увольнения должна быть не раньше даты трудоустройства',
					});
				}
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
		inn: z
			.string()
			.refine((value) => value === '' || /^(?:\d{10}|\d{12})$/.test(value), {
				message: 'ИНН должен содержать 10 или 12 цифр',
			}),
		snils: z
			.string()
			.refine(
				(value) => value === '' || /^\d{3}-\d{3}-\d{3} \d{2}$/.test(value),
				{ message: 'СНИЛС должен иметь формат XXX-XXX-XXX XX' },
			),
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