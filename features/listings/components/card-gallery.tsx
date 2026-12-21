"use client";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const AUTO_MS = 4000;
const SWIPE_PX = 40;

// صور الوحدة جوه الكارت: بتقلب لوحدها وهي ظاهرة، وبتقف لما العميل يقف عليها أو يقلب بنفسه
export function CardGallery({ images, title, eager = false }: { images: string[]; title: string; eager?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(1); // الصور بتتحمل واحدة واحدة مش كلها مرة واحدة
  const count = images.length;

  const go = (step: 1 | -1) => {
    setLoaded(count);
    setIndex((current) => (current + step + count) % count);
  };

  const manual = useRef(false);
  const pick = (step: 1 | -1) => { manual.current = true; go(step); };

  useEffect(() => {
    const gallery = root.current;
    if (!gallery || count < 2) return;
    // لينك الكارت مغطي الصورة، فبنسمع من الكارت نفسه
    const card = gallery.closest("article") ?? gallery;
    let visible = false;
    let paused = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let start: { x: number; y: number } | null = null;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    const schedule = (delay = AUTO_MS) => {
      clearTimeout(timer);
      if (!visible || paused || manual.current || still.matches) return;
      setLoaded((n) => Math.min(count, Math.max(n, 2)));
      timer = setTimeout(() => {
        if (manual.current) return;
        setIndex((current) => {
          const next = (current + 1) % count;
          setLoaded((n) => Math.min(count, Math.max(n, next + 2)));
          return next;
        });
        schedule();
      }, delay);
    };
    const pause = () => { paused = true; clearTimeout(timer); };
    const resume = () => { paused = false; schedule(); };
    const onTouchStart = (event: TouchEvent) => {
      const { clientX: x, clientY: y } = event.touches[0];
      const box = gallery.getBoundingClientRect();
      start = y >= box.top && y <= box.bottom ? { x, y } : null;
    };
    const onTouchEnd = (event: TouchEvent) => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.x;
      const dy = event.changedTouches[0].clientY - start.y;
      start = null;
      if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy)) return;
      manual.current = true;
      setLoaded(count);
      // الموقع من اليمين للشمال: السحب لليمين بيجيب اللي بعدها
      setIndex((current) => (current + (dx > 0 ? 1 : -1) + count) % count);
    };

    // تأخير مختلف لكل كارت عشان ما يقلبوش كلهم في نفس اللحظة
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule(AUTO_MS + Math.random() * 2500);
    }, { threshold: 0.5 });
    observer.observe(gallery);
    card.addEventListener("pointerenter", onEnter);
    card.addEventListener("pointerleave", resume);
    card.addEventListener("focusin", pause);
    card.addEventListener("focusout", resume);
    card.addEventListener("touchstart", onTouchStart as EventListener, { passive: true });
    card.addEventListener("touchend", onTouchEnd as EventListener, { passive: true });
    function onEnter(event: Event) { if ((event as PointerEvent).pointerType === "mouse") pause(); }
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      card.removeEventListener("pointerenter", onEnter);
      card.removeEventListener("pointerleave", resume);
      card.removeEventListener("focusin", pause);
      card.removeEventListener("focusout", resume);
      card.removeEventListener("touchstart", onTouchStart as EventListener);
      card.removeEventListener("touchend", onTouchEnd as EventListener);
    };
  }, [count]);

  const { enabled, url } = siteConfig.watermark;
  return (
    <div ref={root} className="card-gallery">
      {images.map((src, i) => (i < loaded || i === index) && (
        <img key={src} src={src} alt={i === index ? `${title}${count > 1 ? `، صورة ${i + 1} من ${count}` : ""}` : ""} aria-hidden={i !== index} className={cn("card-gallery-photo", i === index && "is-current")} loading={eager && i === 0 ? "eager" : "lazy"} fetchPriority={eager && i === 0 ? "high" : "auto"} decoding="async" />
      ))}
      {enabled && (
        <span aria-hidden className="card-gallery-mark">{url ? <img src={url} alt="" /> : siteConfig.name}</span>
      )}
      {count > 1 && (
        <>
          <button type="button" className="card-gallery-arrow is-prev" aria-label={`الصورة السابقة: ${title}`} onClick={() => pick(-1)}><Arrow d="m9 5 7 7-7 7" /></button>
          <button type="button" className="card-gallery-arrow is-next" aria-label={`الصورة التالية: ${title}`} onClick={() => pick(1)}><Arrow d="m15 5-7 7 7 7" /></button>
          <span className="card-gallery-dots" aria-hidden>{images.map((src, i) => <i key={src} className={i === index ? "is-current" : ""} />)}</span>
        </>
      )}
    </div>
  );
}

function Arrow({ d }: { d: string }) {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
}
