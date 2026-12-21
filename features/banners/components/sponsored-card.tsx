import { liveBanners } from "@/features/banners/server";
import { TrackedBannerLink } from "@/features/banners/components/tracked-banner-link";

// كارت إعلان بنفس مقاس كارت الوحدة، بيظهر وسط شبكة الوحدات
export function SponsoredCards() {
  return liveBanners("grid").map((banner) => (
    <TrackedBannerLink key={banner.id} bannerId={banner.id} placement="grid" href={banner.link} className="sponsored-card" ariaLabel={`الإعلان الممول: ${banner.title}`}>
      <span className="sponsored-card-photo">
        <img src={banner.image} alt="" loading="lazy" />
        <small>إعلان ممول</small>
      </span>
      <span className="sponsored-card-copy">
        <strong>{banner.title}</strong>
        {banner.text && <em>{banner.text}</em>}
        <span className="banner-ad-cta">اكتشف التفاصيل</span>
      </span>
    </TrackedBannerLink>
  ));
}
