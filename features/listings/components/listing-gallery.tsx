"use client";

import { useRef, useState } from "react";
import { WatermarkedImage } from "@/components/brand/watermarked-image";
import { formatNumber } from "@/lib/number-format";
import { CardGallery } from "./card-gallery";

const MOSAIC = 5;

// صورة كبيرة وجنبها 4، والدوس على أي صورة بيفتح العرض الكامل
export function ListingGallery({ images, title }: { images: string[]; title: string }) {
  const viewer = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);
  const many = images.length > 1;
  const move = (step: number) => setActive((current) => (current + step + images.length) % images.length);
  const open = (index: number) => { setActive(index); viewer.current?.showModal(); };
  const shown = images.slice(0, MOSAIC);

  return (
    <div className="unit-gallery">
      <div className="unit-mosaic" data-count={shown.length}>
        {shown.map((image, index) => (
          <button key={image} type="button" onClick={() => open(index)} aria-label={`افتح صورة ${index + 1} من ${images.length}`}>
            <WatermarkedImage src={image} alt={index === 0 ? title : ""} className="h-full" loading={index === 0 ? "eager" : "lazy"} />
          </button>
        ))}
      </div>
      <div className="unit-gallery-mobile"><CardGallery images={images} title={title} /></div>
      <button type="button" className="unit-gallery-all" onClick={() => open(0)}>{many ? `عرض كل الصور (${formatNumber(images.length)})` : "كبّر الصورة"}</button>

      <dialog
        ref={viewer}
        className="unit-viewer"
        aria-label={`صور ${title}`}
        onClick={(event) => event.target === viewer.current && viewer.current?.close()}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") move(1);
          if (event.key === "ArrowRight") move(-1);
        }}
      >
        <div className="unit-viewer-top">
          <span>{formatNumber(active + 1)} من {formatNumber(images.length)}</span>
          <button type="button" onClick={() => viewer.current?.close()} aria-label="إغلاق">×</button>
        </div>
        <div className="unit-viewer-photo">
          <img src={images[active]} alt={`${title}، صورة ${active + 1}`} loading="lazy" />
          {many && (
            <>
              <button type="button" className="gallery-arrow is-prev" onClick={() => move(-1)} aria-label="الصورة السابقة">›</button>
              <button type="button" className="gallery-arrow is-next" onClick={() => move(1)} aria-label="الصورة التالية">‹</button>
            </>
          )}
        </div>
        {many && (
          <div className="gallery-thumbs">
            {images.map((image, index) => (
              <button key={image} type="button" className={index === active ? "is-active" : ""} onClick={() => setActive(index)} aria-label={`صورة ${index + 1}`}>
                <img src={image} alt="" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        )}
      </dialog>
    </div>
  );
}
