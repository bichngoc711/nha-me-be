// Child module
export enum ChildGender {
  MALE = 'male',
  FEMALE = 'female',
  NOT_SET = 'not set',
}

export enum BloodType {
  A_PLUS = 'A+',
  A_MINUS = 'A-',
  B_PLUS = 'B+',
  B_MINUS = 'B-',
  O_PLUS = 'O+',
  O_MINUS = 'O-',
  AB_PLUS = 'AB+',
  AB_MINUS = 'AB-',
}

// Child diary module
export enum DiaperingType {
  PEE = 'pee',
  POO = 'poo',
}

export enum EatingType {
  // Sữa mẹ, sữa pha, ăn dặm, cháo, solid: cơm, rau,...
  BREAST_MILK = 'breast milk',
  FORMULA_MILK = 'formula milk',
  WEANING = 'weaning',
  PORRIDGE = 'porridge',
  SOLID = 'solid',
}

// Vaccination module
export enum VaccinationRecordStatus {
  NOT_STARTED = 'not started',
  ON_PROGRESS = 'on progress',
  DONE = 'done',
}

export enum InjectionRecordStatus {
  NOT_STARTED = 'not started',
  DONE = 'done',
}
