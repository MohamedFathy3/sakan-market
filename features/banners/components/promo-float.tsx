"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { bannerService } from "@/features/banners/services/banner.service";

const pageOf = (path: string) => (path === "/" ? "home" : path === "/listings" ? "listings" : path.startsWith("/listings/") ? "unit" : "other");

// إعلان عايم على الجنب، العميل يقدر يقفله
export function PromoFloat() {
  const page = pageOf(usePathname());
  const [closed, setClosed] = useState<string[]>([]);
  const banners = useQuery({ queryKey: ["banners", "float"], queryFn: bannerService.floating }).data ?? [];
  const banner = banners.find((b) => (b.pages === "all" || b.pages === page) && !closed.includes(b.id));
  if (!banner) return null;

  return (
    <aside className="promo-float" aria-label="إعلان">
      <button className="promo-float-close" type="button" onClick={() => setClosed([...closed, banner.id])} aria-label="إغلاق الإعلان">×</button>
      <Link href={banner.link}>
        <img src={banner.image} alt="" />
        <span className="promo-float-copy">
          <small className="ad-label">إعلان ممول</small>
          <strong>{banner.title}</strong>
          {banner.text && <em>{banner.text}</em>}
          <span className="ad-cta">اكتشف التفاصيل <b aria-hidden="true">←</b></span>
        </span>
      </Link>
    </aside>
  );
}
