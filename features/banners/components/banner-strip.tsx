import { liveBanners } from "@/features/banners/server";
import { TrackedBannerLink } from "@/features/banners/components/tracked-banner-link";
import type { Banner } from "@/features/banners/types/banner.types";

export function BannerStrip({ placement }: { placement: Banner["placement"] }) {
  const banners = liveBanners(placement);
  if (!banners.length) return null;
  return (
    <div className="wrap banner-strip" aria-label="إعلانات">
      {banners.map((banner) => (
        <TrackedBannerLink key={banner.id} bannerId={banner.id} placement={placement} href={banner.link} ariaLabel={`الإعلان الممول: ${banner.title}`} style={{ backgroundImage: `url(${JSON.stringify(banner.image)})` }}>
          <span className="banner-ad-content">
            <small className="ad-label">إعلان ممول</small>
            <strong>{banner.title}</strong>
            {banner.text && <em>{banner.text}</em>}
            <span className="ad-cta">اكتشف التفاصيل <b aria-hidden="true">←</b></span>
          </span>
        </TrackedBannerLink>
      ))}
    </div>
  );
}
