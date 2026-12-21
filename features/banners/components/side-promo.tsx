import { liveBanners } from "@/features/banners/server";
import { TrackedBannerLink } from "@/features/banners/components/tracked-banner-link";

export function SidePromos() {
  return liveBanners("unit-side").map((banner) => (
    <TrackedBannerLink key={banner.id} bannerId={banner.id} placement="unit-side" href={banner.link} className="side-promo" ariaLabel={`الإعلان الممول: ${banner.title}`}>
      <img src={banner.image} alt="" />
      <span className="side-promo-copy">
        <small className="ad-label">إعلان ممول</small>
        <strong>{banner.title}</strong>
        {banner.text && <em>{banner.text}</em>}
        <span className="ad-cta">اكتشف التفاصيل <b aria-hidden="true">←</b></span>
      </span>
    </TrackedBannerLink>
  ));
}
