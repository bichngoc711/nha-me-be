export const USER_SERVICE_PATTERNS = {
  //Auth module
  SIGN_UP: 'auth.signUp',
  CONFIRM_SIGN_UP_WITH_EMAIL: 'auth.confirmSignUpWithEmail',
  RESENT_SIGN_UP_OTP: 'auth.resentSignUpOTP',
  SIGN_IN: 'auth.signIn',
  SIGN_OUT: 'auth.signOut',
  FIND_ONE_BY_ID: 'auth.findOneByID',
  FIND_ONE_BY_EMAIL: 'auth.findOneByEmail',
  GET_UNVERIFIED_USER: 'auth.getUnverifiedUser',
  CHECK_USER_ROLE: 'auth.checkUserRole',

  // User module
  DELETE_ACCOUNT: 'users.delete',
  CHANGE_PASSWORD: 'users.changePassword',
  GET_CHANGE_PASSWORD_OTP: 'users.getChangePasswordOTP',
  CHANGE_PASSWORD_WITH_OTP: 'users.changePasswordWithOTP',
  GET_USER_INFOR: 'users.getUserInfor',
  UPDATE_USER_INFOR: 'users.updateUserInfor',
  GET_USER_INFRO_IN_GUEST_VIEW: 'users.getUserInforInGuestView',
  PHONE_NUMBER_AUTHENTICATE: 'users.phoneNumberAuthenticate',
  EMAIL_AUTHENTICATE: 'users.emailAuthenticate',
  RESENT_EMAIL_AUTHENTICATION_OTP: 'users.resentEmailAuthenticationOTP',
  RESENT_PHONE_NUMBER_AUTHENTICATION_OTP:
    'users.resentPhoneNumberAuthenticationOTP',
  CREATE_CONTACT_ACCOUNTS: 'users.createContactAccounts',
  UPDATE_CONTACT_ACCOUNTS: 'users.updateContactAccounts',
  DELETE_CONTACT_ACCOUNTS: 'users.deleteContactAccounts',
  HIDE_CONTACT_ACCOUNT: 'users.hideContactAccounts',
  UPDATE_PROFILE_IMAGE: 'users.updateProfileImage',
  GET_USER_SETTING: 'users.getSetting',
  UPDATE_USER_SETTING: 'users.updateSetting',

  // Family
  CREATE_FAMILY: 'users.createFamily',
  UPDATE_FAMILY: 'users.updateFamily',
  DELETE_FAMILY: 'users.deleteFamily',
  GET_FAMILIES_OF_USER: 'users.getFamiliesOfUser',
  GET_USER_FAMILY: 'users.getUserFamily',
  ADD_NEW_MEMBER_TO_FAMILY: 'users.addPersonToFamily',
  GET_OUT_OF_FAMILY: 'users.getOutOfFamily',
  REMOVE_MEMBER_OUT_OF_FAMILY: 'users.removeOutOfFamily',
  GET_ALL_FAMILY_MEMBER: 'users.getAllFamilyMember',
  CHANGE_CREATOR_ROLE: 'users.family.changeCreatorRole',

  //Note module
  CREATE_NEW_USER_NOTES: 'users.createNotes',
  GET_USER_NOTES: 'users.getNotes',
  UPDATE_USER_NOTES: 'users.updateNotes',
  DELETE_USER_NOTES: 'users.deleteNotes',
  GET_ONE_USER_NOTE: 'users.getOneNote',
  GET_MOTHER_NOTES_IN_FAMILY_VIEW: 'users.getMotherNotesInFamilyView',

  // Scheduled task
  GET_SCHEDULED_DAYS: 'users.getScheduledDays',
  CREATE_SCHEDULED_DAYS: 'users.createScheduledDays',
  MODIFY_SCHEDULED_DAYS: 'users.updateScheduledDays',
  DELETE_SCHEDULED_DAYS: 'users.deleteScheduledDays',

  GET_SCHEDULED_TASKS: 'users.getScheduledTasks',
  GET_ONE_SCHEDULED_TASK: 'users.getOneScheduledTask',
  CREATE_SCHEDULED_TASKS: 'users.createScheduledTasks',
  MODIFY_SCHEDULED_TASKS: 'users.updateScheduledTasks',
  DELETE_SCHEDULED_TASKS: 'users.deleteScheduledTask',
};
