"use client";

import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { canShowBanner, dismissBanner, isBannerDismissed } from "@/features/banners/client/ad-tracking";
import { TrackedBannerLink } from "@/features/banners/components/tracked-banner-link";
import { bannerService } from "@/features/banners/services/banner.service";

const pageOf = (path: string) => (path === "/" ? "home" : path === "/listings" ? "listings" : path.startsWith("/listings/") ? "unit" : "other");

// إعلان عايم على الجنب، العميل يقدر يقفله
export function PromoFloat() {
  const page = pageOf(usePathname());
  const [closed, setClosed] = useState<string[]>([]);
  const [pastSearch, setPastSearch] = useState(false);
  const [storageReady, setStorageReady] = useState(false);
  const [frequencyAllowed, setFrequencyAllowed] = useState(false);
  const banners = useQuery({ queryKey: ["banners", "float"], queryFn: bannerService.floating }).data ?? [];

  useEffect(() => {
    setFrequencyAllowed(canShowBanner("float"));
    setStorageReady(true);
  }, [page]);

  useEffect(() => {
    const searchBlock = document.querySelector<HTMLElement>(".search-wrap, .banner-overlap");
    const threshold = () => searchBlock
      ? Math.max(0, searchBlock.getBoundingClientRect().bottom + window.scrollY + 12)
      : 420;
    const update = () => setPastSearch(window.scrollY >= threshold());
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [page]);

  const banner = banners.find((b) =>
    (b.pages === "all" || b.pages === page) && !closed.includes(b.id) && !isBannerDismissed(b.id),
  );
  if (!banner || !storageReady || !frequencyAllowed || !pastSearch) return null;

  return (
    <aside className="promo-float" aria-label="إعلان">
      <button className="promo-float-close" type="button" onClick={() => {
        dismissBanner(banner.id, "float");
        setClosed((current) => [...current, banner.id]);
        setFrequencyAllowed(false);
      }} aria-label="إغلاق الإعلان الممول">×</button>
      <TrackedBannerLink bannerId={banner.id} placement="float" href={banner.link} ariaLabel={`الإعلان الممول: ${banner.title}`}>
        <img src={banner.image} alt="" />
        <span className="promo-float-copy">
          <small className="ad-label">إعلان ممول</small>
          <strong>{banner.title}</strong>
          {banner.text && <em>{banner.text}</em>}
          <span className="ad-cta">اكتشف التفاصيل <b aria-hidden="true">←</b></span>
        </span>
      </TrackedBannerLink>
    </aside>
  );
}
