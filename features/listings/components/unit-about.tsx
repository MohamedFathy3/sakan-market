"use client";
import { useState } from "react";
import { formatNumber } from "@/lib/number-format";

const LONG_TEXT = 320;
const FIRST_AMENITIES = 9;

export function AboutText({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > LONG_TEXT || text.split("\n").length > 5;
  return (
    <>
      <p className={`unit-about ${long && !open ? "is-cut" : ""}`}>{text}</p>
      {long && <button type="button" className="unit-more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "اعرض أقل" : "اعرض المزيد"}</button>}
    </>
  );
}

// أيقونة حسب الكلمة، واللي مش معروف بياخد علامة صح
const ICONS: [RegExp, string][] = [
  [/تكييف|مكيف/, "M3 5h18v7H3zM7 9h7M7 16c0 2-2 2-2 4m7-4v4m5-4c0 2 2 2 2 4"],
  [/سباحة|بيسين|pool/i, "M2 18c2 0 2-1.5 4-1.5S8 18 10 18s2-1.500 4-1.500 2 1.500 4 1.500 2-1.500 4-1.500M8 14V6a2 2 0 0 1 4 0m4 8V6a2 2 0 0 1 4 0M8 10h8"],
  [/بحر|شاطئ|لاجون|بحيرة/, "M2 12c2 0 2-1.500 4-1.500S8 12 10 12s2-1.500 4-1.500 2 1.500 4 1.500 2-1.500 4-1.500M2 18c2 0 2-1.500 4-1.500S8 18 10 18s2-1.500 4-1.500 2 1.500 4 1.500 2-1.500 4-1.500M15 6a2.500 2.500 0 1 0 5 0 2.500 2.500 0 0 0-5 0"],
  [/حديقة|جنينة/, "M12 21v-8m0 0c0-4-3-6-7-6 0 4 3 6 7 6Zm0-2c0-4 3-7 7-7 0 4-3 7-7 7ZM6 21h12"],
  [/مطبخ/, "M6 3v7a2 2 0 0 0 4 0V3M8 12v9M17 3c-2 1-3 4-3 7h3v11"],
  [/جراج|موقف|باركينج/, "M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M10 17V7h3a3 3 0 0 1 0 6h-3"],
  [/واي ?فاي|نت|wifi/i, "M2 9a15 15 0 0 1 20 0M5.500 12.500a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.500h.01"],
  [/مفروش|فرش/, "M4 18v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5M4 18h16M6 11V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3M4 18v2m16-2v2"],
  [/أمن|حراسة/, "M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6l-7-3Zm-3 9 2 2 4-4"],
  [/إطلالة|فيو/, "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6"],
];
const CHECK = "m5 12.500 4.500 4.500L19 7.500";

export function AmenityList({ items }: { items: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ul className="unit-amenities">
        {(open ? items : items.slice(0, FIRST_AMENITIES)).map((item) => (
          <li key={item}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={ICONS.find(([word]) => word.test(item))?.[1] ?? CHECK} /></svg>
            {item}
          </li>
        ))}
      </ul>
      {items.length > FIRST_AMENITIES && <button type="button" className="unit-outline" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "اعرض أقل" : `اعرض كل المميزات (${formatNumber(items.length)})`}</button>}
    </>
  );
}
