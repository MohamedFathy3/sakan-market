// سطر لكل عنصر
export const splitLines = (value?: string) => (value ?? "").split("\n").map((line) => line.trim()).filter(Boolean);

// بحث متساهل: أ/إ/آ = ا، ة = ه، ى = ي، ومن غير تشكيل أو فرق حروف كبيرة وصغيرة
export const normalize = (text: string) =>
  text.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

// كل كلمة في البحث لازم تكون موجودة في أي حقل
export function matchesSearch(search: string, fields: (string | undefined)[]) {
  const text = normalize(fields.filter(Boolean).join(" "));
  return normalize(search).split(/\s+/).every((word) => text.includes(word));
}
