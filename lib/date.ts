// أدوات التواريخ (yyyy-mm-dd بتوقيت UTC) المشتركة بين كل الـ features
export const DAY = 86_400_000;

export const toIso = (day: number) => new Date(day).toISOString().slice(0, 10);
export const addDays = (date: string, days: number) => toIso(Date.parse(date) + days * DAY);
export const nightsBetween = (checkIn: string, checkOut: string) => Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / DAY);
export const today = () => toIso(Date.now());

// ليالي الويكند: الخميس والجمعة والسبت والسبت
export const isWeekend = (date: string) => [4, 5, 6].includes(new Date(date).getUTCDay());
