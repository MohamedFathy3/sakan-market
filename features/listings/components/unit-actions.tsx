"use client";

import { useState } from "react";

export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) await navigator.share({ title, url }).catch(() => {});
    else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    }
  };
  return <button type="button" className="share-button" onClick={share}>{copied ? "اللينك اتنسخ ✓" : "مشاركة ↗"}</button>;
}

export function PhoneButton({ phone }: { phone: string }) {
  const [shown, setShown] = useState(false);
  return shown
    ? <a className="phone-button" href={`tel:${phone}`} dir="ltr">{phone}</a>
    : <button type="button" className="phone-button" onClick={() => setShown(true)}>اظهر رقم التليفون</button>;
}
