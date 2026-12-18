export const MOTHERS_SERVICE_PATTERNS = {
  // Health check
  CHECK_HEALTH: 'health',

  // Mother diary module
  GET_DIARY: 'mother-diary.getDiary',
  GET_ONE_DAIRY_DAY: 'mother-diary.getOneDiaryDay',
  CREATE_DIARY_DAYS: 'mother-diary.create',
  MODIFY_DIARY_DAYS: 'mother-diary.update',
  DELETE_DIARY_DAYS: 'mother-diary.delete',
  CREATE_EMOTION_RECORDS: 'mother-diary.emotion-records.create',
  GET_ONE_EMOTION_RECORD: 'mother-diary.emotion-records.getOne',
  MODIFY_EMOTION_RECORDS: 'mother-diary.emotion-records.update',
  DELETE_EMOTION_RECORDS: 'mother-diary.emotion-records.delete',

  // Health examination module
  CREATE_HEALTH_EXAMINATIONS: 'health-examination.create',
  GET_HEALTH_EXAMINATIONS: 'health-examination.get',
  GET_ONE_HEALTH_EXAMINATION: 'health-examination.getOne',
  MODIFY_HEALTH_EXAMINATIONS: 'health-examination.update',
  DELTE_HEALTH_EXAMINATIONS: 'health-examination.delete',
};
