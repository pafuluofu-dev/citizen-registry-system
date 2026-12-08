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
		bloodGroup: z.string().optional(),
		registrationPlace: z.string().optional(),
		residencePlace: z.string().optional(),
		emergencyContactName: z.string().optional(),
		emergencyContactPhone: z.string().optional(),
		messengers: z.array(z.string()).optional(),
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
	certifications: z.array(
		z.object({
			id: z.string(),
			name: z.string().trim().min(1, 'Укажите название сертификата'),
			issuer: z.string(),
			issueDate: z.string(),
			expiryDate: z.string(),
			number: z.string(),
			program: z.string().optional(),
			specialty: z.string().optional(),
			hours: z.number().optional(),
			deliveryMode: z.string().optional(),
		}),
	),
	militaryRecords: z.array(
		z.object({
			id: z.string(),
			registrationNumber: z.string().trim().min(1, 'Укажите номер учёта'),
			commission: z.string(),
			rank: z.string(),
			category: z.string(),
			validUntil: z.string(),
			branch: z.string().optional(),
			serviceStartDate: z.string().optional(),
			serviceEndDate: z.string().optional(),
		}),
	),
	benefitPayments: z.array(
		z.object({
			id: z.string(),
			category: z.string().trim().min(1, 'Укажите категорию выплаты'),
			type: z.string(),
			amount: z.number(),
			startDate: z.string(),
			endDate: z.string(),
			status: z.string(),
			decisionNumber: z.string().optional(),
			paymentBasis: z.string().optional(),
		}),
	),
	taxRecords: z.array(
		z.object({
			id: z.string(),
			year: z.number(),
			type: z.string().trim().min(1, 'Укажите вид налоговой записи'),
			amount: z.number(),
			status: z.string(),
			authority: z.string(),
			taxPeriod: z.string().optional(),
			documentNumber: z.string().optional(),
		}),
	),
	vehicles: z.array(
		z.object({
			id: z.string(),
			type: z.string().trim().min(1, 'Укажите тип транспорта'),
			brand: z.string(),
			model: z.string(),
			registrationNumber: z.string(),
			vin: z.string(),
			productionYear: z.number().optional(),
			ownershipType: z.string().optional(),
		}),
	),
	properties: z.array(
		z.object({
			id: z.string(),
			type: z.string().trim().min(1, 'Укажите тип объекта'),
			address: z.string(),
			cadastralNumber: z.string(),
			area: z.number(),
			ownershipShare: z.number(),
			ownershipType: z.string().optional(),
			acquisitionDate: z.string().optional(),
			usePurpose: z.string().optional(),
		}),
	),
	bankAccounts: z.array(
		z.object({
			id: z.string(),
			bankName: z.string().trim().min(1, 'Укажите банк'),
			accountNumber: z.string(),
			bik: z.string(),
			currency: z.string(),
			accountType: z.string().optional(),
			openedAt: z.string().optional(),
		}),
	),
	medicalRecords: z.array(
		z.object({
			id: z.string(),
			type: z.string().trim().min(1, 'Укажите тип медицинской записи'),
			clinic: z.string(),
			date: z.string(),
			result: z.string(),
			nextDate: z.string(),
			doctor: z.string().optional(),
			organizationPhone: z.string().optional(),
		}),
	),
	vaccinations: z.array(
		z.object({
			id: z.string(),
			name: z.string().trim().min(1, 'Укажите название вакцины'),
			date: z.string(),
			dose: z.string(),
			clinic: z.string(),
			series: z.string().optional(),
			manufacturer: z.string().optional(),
		}),
	),
	awards: z.array(
		z.object({
			id: z.string(),
			name: z.string().trim().min(1, 'Укажите название награды'),
			issuer: z.string(),
			date: z.string(),
			number: z.string(),
			description: z.string().optional(),
			documentNumber: z.string().optional(),
		}),
	),
	penalties: z.array(
		z.object({
			id: z.string(),
			type: z.string().trim().min(1, 'Укажите вид взыскания'),
			date: z.string(),
			authority: z.string(),
			status: z.string(),
			amount: z.number(),
			caseNumber: z.string().optional(),
			appealDate: z.string().optional(),
		}),
	),
	auditLog: z.array(
		z.object({
			id: z.string(),
			date: z.string(),
			actor: z.string(),
			action: z.string(),
			comment: z.string(),
		}),
	),
	avatarUrl: z.string().optional(),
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
			avatarUrl: citizen.avatarUrl,
			personal: citizen.personal,
			documents: citizen.documents,
			contacts: citizen.contacts,
			addresses: citizen.addresses,
			relatives: citizen.relatives,
			education: citizen.education,
			employments: citizen.employments,
			certifications: citizen.certifications ?? [],
			militaryRecords: citizen.militaryRecords ?? [],
			benefitPayments: citizen.benefitPayments ?? [],
			taxRecords: citizen.taxRecords ?? [],
			vehicles: citizen.vehicles ?? [],
			properties: citizen.properties ?? [],
			bankAccounts: citizen.bankAccounts ?? [],
			medicalRecords: citizen.medicalRecords ?? [],
			vaccinations: citizen.vaccinations ?? [],
			awards: citizen.awards ?? [],
			penalties: citizen.penalties ?? [],
			auditLog: citizen.auditLog ?? [],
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
		avatarUrl: undefined,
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
			bloodGroup: '',
			registrationPlace: '',
			residencePlace: '',
			emergencyContactName: '',
			emergencyContactPhone: '',
			messengers: [],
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
		certifications: [],
		militaryRecords: [],
		benefitPayments: [],
		taxRecords: [],
		vehicles: [],
		properties: [],
		bankAccounts: [],
		medicalRecords: [],
		vaccinations: [],
		awards: [],
		penalties: [],
		auditLog: [],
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
