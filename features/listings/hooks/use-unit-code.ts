"use client";
import { useEffect, useState } from "react";

export const DRAFT_CODE = "draft";
const KEY = (id: string) => `sakan:unit-code:${id}`;

// كود الوحدة بيتعمل في المتصفح بس (مش بيتبعت للـ API) ويتحفظ في localStorage
export const generateUnitCode = () => {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `SK-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
};

const read = (id: string) => {
  try { return localStorage.getItem(KEY(id)) ?? ""; } catch { return ""; }
};

export const saveUnitCode = (id: string, code: string) => {
  try { code ? localStorage.setItem(KEY(id), code) : localStorage.removeItem(KEY(id)); } catch { /* التخزين مش متاح */ }
};

export function useUnitCode(id: string) {
  const [code, setCode] = useState("");
  useEffect(() => setCode(read(id)), [id]);
  const update = (next: string) => {
    const clean = next.trim().toUpperCase().slice(0, 20);
    setCode(clean);
    saveUnitCode(id, clean);
  };
  return { code, update, generate: () => update(generateUnitCode()) };
}

// الوحدة الجديدة بتاخد الكود اللي اتولد قبل ما تتحفظ
export const adoptDraftCode = (id: string) => {
  const draft = read(DRAFT_CODE);
  if (draft) saveUnitCode(id, draft);
  saveUnitCode(DRAFT_CODE, "");
};
