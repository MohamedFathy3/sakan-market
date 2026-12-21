// أدوات التواريخ (yyyy-mm-dd بتوقيت UTC) المشتركة بين كل الـ features
export const DAY = 86_400_000;

export const toIso = (day: number) => new Date(day).toISOString().slice(0, 10);
export const addDays = (date: string, days: number) => toIso(Date.parse(date) + days * DAY);
export const nightsBetween = (checkIn: string, checkOut: string) => Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / DAY);
export const today = () => toIso(Date.now());

// ليالي الويكند: الخميس والجمعة والسبت والسبت
export const isWeekend = (date: string) => [4, 5, 6].includes(new Date(date).getUTCDay());

const dayFormat = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("ar-EG", { ...options, timeZone: "UTC" });
const dayOnly = dayFormat({ day: "numeric" });
const dayMonth = dayFormat({ day: "numeric", month: "long" });

// ٢ – ٥ يناير، أو ٣٠ ديسمبر – ٢ يناير
export const formatStay = (checkIn: string, checkOut: string) =>
  `${(checkIn.slice(0, 7) === checkOut.slice(0, 7) ? dayOnly : dayMonth).format(Date.parse(checkIn))} – ${dayMonth.format(Date.parse(checkOut))}`;
