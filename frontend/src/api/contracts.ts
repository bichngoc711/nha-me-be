export const ENUMS = {
  userGender: ['male', 'female', 'not set'],
  childGender: ['male', 'female', 'not set'],
  eatingType: ['breast milk', 'formula milk', 'weaning', 'porridge', 'solid'],
  diaperingType: ['pee', 'poo'],
  vaccinationStatus: ['not started', 'on progress', 'done'],
  childBloodType: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'],
} as const;

export const LIMITS = {
  user: { publicName: 30, privateName: 30, email: 50 },
  child: { name: 30, nickName: 30, imageUrl: 100 },
  eating: { description: 30 },
  sleeping: { description: 30 },
  diapering: { quantity: 15, color: 15, structure: 15, description: 30 },
  vaccine: { name: 50, purpose: 50, vaccinatorName: 30, note: 100 },
  motherDiary: { content: 100 },
  task: { title: 20, content: 100 },
  family: { name: 30 },
} as const;

export const PASSWORD_RULE = { min: 12, max: 128 } as const;

export type EatingType = (typeof ENUMS.eatingType)[number];
