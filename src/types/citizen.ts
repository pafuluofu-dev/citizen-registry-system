export interface PersonalInfo {
	lastName: string;
	firstName: string;
	middleName: string;
	birthDate: string;
	gender: 'Мужской' | 'Женский';
	birthPlace: string;
	citizenship: string;
	maritalStatus: string;
	nationality: string;
}

export interface PassportInfo {
	id: string;
	type: string;
	series: string;
	number: string;
	issueDate: string;
	issuer: string;
	departmentCode: string;
	expiryDate: string;
}

export interface ContactInfo {
	primaryPhone: string;
	secondaryPhone: string;
	email: string;
	preferredContact: 'Телефон' | 'Email' | 'Сообщение';
}

export interface Address {
	id: string;
	type: 'Регистрация' | 'Фактический';
	country: string;
	region: string;
	city: string;
	street: string;
	house: string;
	building: string;
	apartment: string;
	postalCode: string;
}

export interface FamilyMember {
	id: string;
	fullName: string;
	birthDate: string;
	relation: string;
	details: string;
}

export interface Education {
	id: string;
	level: string;
	institution: string;
	specialty: string;
	qualification: string;
	enrollmentYear: string;
	graduationYear: string;
	status: 'Учится' | 'Завершено' | 'Отчислен';
}

export interface Employment {
	id: string;
	organization: string;
	position: string;
	industry: string;
	startDate: string;
	endDate: string;
	current: boolean;
	workPhone: string;
}

export interface AdditionalInfo {
	languages: string[];
	qualifications: string[];
	driverCategories: string[];
	comments: string;
	createdAt: string;
	updatedAt: string;
}

export interface CitizenBenefits {
	inn: string;
	snils: string;
	omsNumber: string;
	militaryStatus:
		| 'Не военнообязанный'
		| 'Военнообязанный'
		| 'В запасе'
		| 'Освобождён';
	militaryRank: string;
	disabilityGroup: 'Нет' | 'I группа' | 'II группа' | 'III группа';
	benefitCategory:
		| 'Нет'
		| 'Ветеран труда'
		| 'Многодетная семья'
		| 'Инвалид'
		| 'Пенсионер';
	taxDeduction: boolean;
	pensioner: boolean;
}

export interface Citizen {
	id: string;
	personal: PersonalInfo;
	documents: PassportInfo[];
	contacts: ContactInfo;
	addresses: Address[];
	familyStatus: string;
	relatives: FamilyMember[];
	education: Education[];
	employments: Employment[];
	additional: AdditionalInfo;
	benefits: CitizenBenefits;
	status: 'Активная' | 'На проверке' | 'Архивная';
	registeredAt: string;
}
