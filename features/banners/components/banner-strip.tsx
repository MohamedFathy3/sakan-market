import Link from "next/link";
import { liveBanners } from "@/features/banners/server";
import type { Banner } from "@/features/banners/types/banner.types";

export function BannerStrip({ placement }: { placement: Banner["placement"] }) {
  const banners = liveBanners(placement);
  if (!banners.length) return null;
  return (
    <div className="wrap banner-strip" aria-label="إعلانات">
      {banners.map((banner) => (
        <Link key={banner.id} href={banner.link} style={{ backgroundImage: `url(${JSON.stringify(banner.image)})` }}>
          <span className="banner-ad-content">
            <small className="ad-label">إعلان مميز</small>
            <strong>{banner.title}</strong>
            {banner.text && <em>{banner.text}</em>}
            <span className="ad-cta">اكتشف التفاصيل <b aria-hidden="true">←</b></span>
          </span>
        </Link>
      ))}
    </div>
  );
}
