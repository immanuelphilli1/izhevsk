// Page copy and options for "Add event" (Figma 132:1345 desktop, 163:3802 mobile).

export const TIPS = [
  'A specific date and start time',
  'District and exact address',
  'Who it’s for and what to expect',
  'A square cover image',
  'A contact that answers',
]

// Phone input (Figma "Phone input" 161:163): Russian numbers by default.
export const PHONE_CODES = [
  { value: 'RU', code: '+7', label: 'RU +7', digits: 10 },
  { value: 'KZ', code: '+7', label: 'KZ +7', digits: 10 },
  { value: 'BY', code: '+375', label: 'BY +375', digits: 9 },
  { value: 'AM', code: '+374', label: 'AM +374', digits: 8 },
  { value: 'UZ', code: '+998', label: 'UZ +998', digits: 9 },
]

export const DESCRIPTION_MIN = 50
export const DESCRIPTION_MAX = 2000
export const COVER_MAX_BYTES = 10 * 1024 * 1024
export const COVER_TYPES = ['image/jpeg', 'image/png']
