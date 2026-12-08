import { currentLanguage } from "./locale";

const date = { year: "numeric", month: "2-digit", day: "2-digit" } as const;
const dateTime = { ...date, hour: "2-digit", minute: "2-digit" } as const;

// Stay dates are calendar days parsed at UTC midnight. Account and management
// timestamps use the viewer's zone; the booking payment clock uses Taipei.
const formats = {
  date,
  dateTime,
  taipeiDateTime: { ...dateTime, timeZone: "Asia/Taipei", hour12: false },
  stay: { timeZone: "UTC", year: "numeric", month: "short", day: "numeric", weekday: "short" },
  compact: { timeZone: "UTC", month: "numeric", day: "numeric" },
  full: { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" },
  monthDay: { timeZone: "UTC", month: "long", day: "numeric" },
} as const;

const formatters = new Map<string, Intl.DateTimeFormat>();

export function formatDisplayDate(value: Date, style: keyof typeof formats) {
  const locale = currentLanguage();
  const key = `${locale}:${style}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, formats[style]);
    formatters.set(key, formatter);
  }
  return formatter.format(value);
}
