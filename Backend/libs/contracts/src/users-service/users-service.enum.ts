export enum UserGender {
  MALE = 'male',
  FEMALE = 'female',
  NOT_SET = 'not set',
}

export enum BloodType {
  A_POSITIVE = 'A+',
  A_NEGATIVE = 'A-',
  B_POSITIVE = 'B+',
  B_NEGATIVE = 'B-',
  O_POSITIVE = 'O+',
  O_NEGATIVE = 'O-',
  AB_POSITIVE = 'AB+',
  AB_NEGATIVE = 'AB-',
}

export enum PhoneNumberStatus {
  UN_VERIFIED = 'un-verified',
  VERIFIED = 'verified',
}

export enum EmailStatus {
  UN_VERIFIED = 'un-verified',
  VERIFIED = 'verified',
}

export enum AccountStatus {
  ON_VERIFYING = 'on-verifying',
  ON_WORKING = 'working',
  BANNED = 'banned',
  DELETED = 'deleted',
}

export enum RoleType {
  ADMIN = 'admin',
  USER = 'user',
}

export enum NoteType {
  TILTE = 'title',
  CONTENT = 'content',
}

export enum ContactAccountType {
  INSTAGRAM = 'instagram',
  ZALO = 'zalo',
  FACEBOOK = 'facebook',
}

export enum TaskType {
  DAILY = 'daily',
  WEEKLY = 'weekly',
}

export enum TaskStatus {
  DONE = 'done',
  PENDING = 'pending',
}

export enum Target {
  CHILD = 'child',
  MOTHER = 'mother',
  FAMILY = 'family',
}

export enum FAMILY_MEMBER_ROLE {
  CREATOR = 'creator',
  MEMBER = 'member',
}
