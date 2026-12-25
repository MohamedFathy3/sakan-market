"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export function MarketerAvatar({ src, name }: { src: string; name: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <>
      <button type="button" className="mk-avatar" aria-label={`تكبير صورة ${name}`} onClick={() => setOpen(true)}>
        <img src={src} alt={name} />
      </button>
      {open && typeof document !== "undefined" && createPortal(
        <div className="mk-avatar-overlay" onClick={() => setOpen(false)}>
          <div className="mk-avatar-lightbox" role="dialog" aria-modal="true" aria-label={`صورة ${name}`} onClick={(event) => event.stopPropagation()}>
            <button type="button" className="mk-avatar-close" aria-label="إغلاق الصورة" onClick={() => setOpen(false)}>×</button>
            <img src={src} alt={name} />
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
