"use client";

import { useEffect, useState } from "react";
import type { Testimonial } from "@/features/home/data/home-content";
import { formatNumber } from "@/lib/number-format";

export function Testimonials({ items }: { items: Testimonial[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (items.length < 2) return;
    const timer = setTimeout(() => setActive((current) => (current + 1) % items.length), 5000);
    return () => clearTimeout(timer);
  }, [active, items.length]);

  const item = items[active];
  return (
    <div className="testimonial">
      <figure key={active} className="testimonial-slide">
        {item.photoUrl ? <img className="testimonial-avatar" src={item.photoUrl} alt="" /> : <span className="testimonial-avatar">{item.name.charAt(0)}</span>}
        <figcaption>
          <h3>{item.name}</h3>
          <small>{item.city}</small>
          {item.sample && <em className="sample-badge">عينة قبل الإطلاق</em>}
        </figcaption>
        <div className="stars" aria-label={`${formatNumber(item.rating)} من ٥`}>{"★".repeat(item.rating)}</div>
        <span className="quote-mark" aria-hidden>”</span>
        <blockquote>{item.text}</blockquote>
      </figure>
      <div className="testimonial-dots">
        {items.map((entry, index) => (
          <button key={entry.name} type="button" className={index === active ? "is-active" : ""} aria-label={`الرأي ${formatNumber(index + 1)}`} onClick={() => setActive(index)} />
        ))}
      </div>
    </div>
  );
}
