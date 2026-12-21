"use client";

import { useEffect, useState } from "react";

// العناصر اللي بتظهر بالتدريج وأنت بتنزل
const REVEAL = [".section-title", ".feature-box", ".property-card", ".place-tile", ".banner-copy", ".article-card", ".testimonial", ".partner", ".footer-grid > div"].join(",");

export function ScrollEffects() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onViewportChange = () => {
      setShowTop(window.scrollY > 500);
      const search = document.querySelector<HTMLElement>(".search-bar");
      const rect = search?.getBoundingClientRect();
      const overlapsActions = Boolean(rect && rect.right > window.innerWidth - 80 && rect.bottom > window.innerHeight - 160 && rect.top < window.innerHeight - 16);
      document.body.classList.toggle("search-fab-overlap", overlapsActions);
    };
    onViewportChange();
    window.addEventListener("scroll", onViewportChange, { passive: true });
    window.addEventListener("resize", onViewportChange);
    return () => {
      window.removeEventListener("scroll", onViewportChange);
      window.removeEventListener("resize", onViewportChange);
      document.body.classList.remove("search-fab-overlap");
    };
  }, []);

  useEffect(() => {
    const items = [...document.querySelectorAll<HTMLElement>(REVEAL)];
    if (!items.length) return;

    const revealAll = () => items.forEach((el) => { el.dataset.reveal = "in"; });
    if (!("IntersectionObserver" in window)) {
      revealAll();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.filter((e) => e.isIntersecting).forEach((entry, index) => {
          const el = entry.target as HTMLElement;
          el.style.setProperty("--reveal-delay", `${Math.min(index, 3) * 45}ms`);
          el.dataset.reveal = "in";
          observer.unobserve(el);
        });
      },
      { threshold: 0.02, rootMargin: "0px 0px 240px 0px" },
    );
    items.forEach((el) => {
      el.dataset.reveal = "out";
      observer.observe(el);
    });
    const fallbackTimer = window.setTimeout(revealAll, 1400);
    return () => {
      window.clearTimeout(fallbackTimer);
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
