"use client";

import { useEffect, useState } from "react";

// العناصر اللي بتظهر بالتدريج وأنت بتنزل
const REVEAL = [".section-title", ".feature-box", ".property-card", ".place-tile", ".banner-copy", ".article-card", ".testimonial", ".partner", ".footer-grid > div"].join(",");

export function ScrollEffects() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // المحتوى بيتخبى بس لما الجافاسكريبت يشتغل، فمن غيره الصفحة ظاهرة عادي
    const items = [...document.querySelectorAll<HTMLElement>(REVEAL)];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.filter((e) => e.isIntersecting).forEach((entry, index) => {
          const el = entry.target as HTMLElement;
          el.style.setProperty("--reveal-delay", `${index * 130}ms`);
          el.dataset.reveal = "in";
          observer.unobserve(el);
        });
      },
      { threshold: 0.15 },
    );
    items.forEach((el) => {
      el.dataset.reveal = "out";
      observer.observe(el);
    });
    return () => {
      observer.disconnect();
      items.forEach((el) => delete el.dataset.reveal);
    };
  }, []);

  return (
    <button type="button" className={`to-top ${showTop ? "is-visible" : ""}`} aria-label="ارجع لفوق" tabIndex={showTop ? 0 : -1} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
      ↑
    </button>
  );
}
