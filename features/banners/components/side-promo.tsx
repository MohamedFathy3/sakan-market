import Link from "next/link";
import { liveBanners } from "@/features/banners/server";

export function SidePromos() {
  return liveBanners("unit-side").map((banner) => (
    <Link key={banner.id} href={banner.link} className="side-promo">
      <img src={banner.image} alt="" />
      <span className="side-promo-copy">
        <small className="ad-label">إعلان ممول</small>
        <strong>{banner.title}</strong>
        {banner.text && <em>{banner.text}</em>}
        <span className="ad-cta">اكتشف التفاصيل <b aria-hidden="true">←</b></span>
      </span>
    </Link>
  ));
}
