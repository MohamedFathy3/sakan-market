"use client";

import { useState } from "react";
import { WatermarkedImage } from "@/components/brand/watermarked-image";

export function ListingGallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const move = (step: number) => setActive((current) => (current + step + images.length) % images.length);
  const many = images.length > 1;

  return (
    <div className="gallery">
      <div
        className="gallery-main"
        tabIndex={many ? 0 : undefined}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") move(1);
          if (event.key === "ArrowRight") move(-1);
        }}
      >
        <WatermarkedImage key={active} src={images[active]} alt={`${title} - صورة ${active + 1}`} className="h-full" loading="eager" />
        {many && (
          <>
            <button type="button" className="gallery-arrow is-prev" onClick={() => move(-1)} aria-label="الصورة السابقة">›</button>
            <button type="button" className="gallery-arrow is-next" onClick={() => move(1)} aria-label="الصورة التالية">‹</button>
            <span className="gallery-count" dir="ltr">{active + 1} / {images.length}</span>
          </>
        )}
      </div>
      {many && (
        <div className="gallery-thumbs">
          {images.map((image, index) => (
            <button key={image + index} type="button" className={index === active ? "is-active" : ""} onClick={() => setActive(index)} aria-label={`صورة ${index + 1}`}>
              <img src={image} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
