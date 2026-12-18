export const ICONS = {

  vaccine: '💉',
  growth: '🌱',
  babyDiary: '🧸',
  momDiary: '💗',
  chatbot: '🤖',
  reminders: '⏰',
  health: '🩺',
  chart: '📈',

  feeding: '🍼',
  sleep: '🌙',
  diaper: '💧',
  vitamin: '☀️',
  food: '🥣',

  mother: '👩',
  baby: '👶',
  family: '👨‍👩‍👧',
  relative: '🫶',

  success: '🎉',
  warning: '⚠️',
  delete: '🗑️',
  logout: '👋',
  edit: '✏️',
  camera: '📷',
  calendar: '📅',
  note: '📝',
  invite: '💌',
  permission: '🔑',
  lock: '🔒',
  link: '🔗',
  phone: '📱',
  gift: '🎁',
  star: '⭐',
  heart: '💖',


  tabHome: '🏠',
  tabDiary: '📒',
  tabChatbot: '🤖',
  tabProfile: '🌸',
  notification: '🔔',
  settings: '⚙️',
} as const;

export type IconKey = keyof typeof ICONS;