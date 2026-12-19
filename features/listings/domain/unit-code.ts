// توليد كود وحدة عشوائي مقروء (من غير حروف متشابهة)
export const generateUnitCode = () => {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `SK-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
};

export const cleanUnitCode = (value: string) => value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20);
