import { liveBanners } from "@/features/banners/server";
import { TrackedBannerLink } from "@/features/banners/components/tracked-banner-link";
import type { Banner } from "@/features/banners/types/banner.types";

// شريط بعرض الصفحة: بلوك «إعلان ممول» ← النص ← الزرار ← الصورة
export function BannerStrip({ placement }: { placement: Banner["placement"] }) {
  const banners = liveBanners(placement);
  if (!banners.length) return null;
  return (
    <div className="wrap banner-strip" aria-label="إعلانات">
      {banners.map((banner) => (
        <TrackedBannerLink key={banner.id} bannerId={banner.id} placement={placement} href={banner.link} ariaLabel={`الإعلان الممول: ${banner.title}`}>
          <span className="banner-ad-flag">إعلان ممول</span>
          <span className="banner-ad-content">
            <strong>{banner.title}</strong>
            {banner.text && <em>{banner.text}</em>}
          </span>
          <span className="banner-ad-cta">اكتشف التفاصيل</span>
          <img src={banner.image} alt="" />
        </TrackedBannerLink>
      ))}
    </div>
  );
}
