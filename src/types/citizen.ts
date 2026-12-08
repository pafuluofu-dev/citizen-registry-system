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
	bloodGroup?: string;
	registrationPlace?: string;
	residencePlace?: string;
	emergencyContactName?: string;
	emergencyContactPhone?: string;
	messengers?: string[];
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
		'Не военнообязанный' | 'Военнообязанный' | 'В запасе' | 'Освобождён';
	militaryRank: string;
	disabilityGroup: 'Нет' | 'I группа' | 'II группа' | 'III группа';
	benefitCategory:
		'Нет' | 'Ветеран труда' | 'Многодетная семья' | 'Инвалид' | 'Пенсионер';
	taxDeduction: boolean;
	pensioner: boolean;
}

export interface Certification {
	id: string;
	name: string;
	issuer: string;
	issueDate: string;
	expiryDate: string;
	number: string;
	program?: string;
	specialty?: string;
	hours?: number;
	deliveryMode?: string;
}

export interface MilitaryRecord {
	id: string;
	registrationNumber: string;
	commission: string;
	rank: string;
	category: string;
	validUntil: string;
	branch?: string;
	serviceStartDate?: string;
	serviceEndDate?: string;
}

export interface BenefitPayment {
	id: string;
	category: string;
	type: string;
	amount: number;
	startDate: string;
	endDate: string;
	status: string;
	decisionNumber?: string;
	paymentBasis?: string;
}

export interface TaxRecord {
	id: string;
	year: number;
	type: string;
	amount: number;
	status: string;
	authority: string;
	taxPeriod?: string;
	documentNumber?: string;
}

export interface Vehicle {
	id: string;
	type: string;
	brand: string;
	model: string;
	registrationNumber: string;
	vin: string;
	productionYear?: number;
	ownershipType?: string;
}

export interface Property {
	id: string;
	type: string;
	address: string;
	cadastralNumber: string;
	area: number;
	ownershipShare: number;
	ownershipType?: string;
	acquisitionDate?: string;
	usePurpose?: string;
}

export interface BankAccount {
	id: string;
	bankName: string;
	accountNumber: string;
	bik: string;
	currency: string;
	accountType?: string;
	openedAt?: string;
}

export interface MedicalRecord {
	id: string;
	type: string;
	clinic: string;
	date: string;
	result: string;
	nextDate: string;
	doctor?: string;
	organizationPhone?: string;
}

export interface Vaccination {
	id: string;
	name: string;
	date: string;
	dose: string;
	clinic: string;
	series?: string;
	manufacturer?: string;
}

export interface Award {
	id: string;
	name: string;
	issuer: string;
	date: string;
	number: string;
	description?: string;
	documentNumber?: string;
}

export interface Penalty {
	id: string;
	type: string;
	date: string;
	authority: string;
	status: string;
	amount: number;
	caseNumber?: string;
	appealDate?: string;
}

export interface AuditLogEntry {
	id: string;
	date: string;
	actor: string;
	action: string;
	comment: string;
}

export interface Citizen {
	id: string;
	avatarUrl?: string;
	personal: PersonalInfo;
	documents: PassportInfo[];
	contacts: ContactInfo;
	addresses: Address[];
	relatives: FamilyMember[];
	education: Education[];
	employments: Employment[];
	certifications: Certification[];
	militaryRecords: MilitaryRecord[];
	benefitPayments: BenefitPayment[];
	taxRecords: TaxRecord[];
	vehicles: Vehicle[];
	properties: Property[];
	bankAccounts: BankAccount[];
	medicalRecords: MedicalRecord[];
	vaccinations: Vaccination[];
	awards: Award[];
	penalties: Penalty[];
	auditLog: AuditLogEntry[];
	additional: AdditionalInfo;
	benefits: CitizenBenefits;
	status: 'Активная' | 'На проверке' | 'Архивная';
	registeredAt: string;
}
