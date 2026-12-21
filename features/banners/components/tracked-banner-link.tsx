"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Banner } from "../types/banner.types";
import { canShowBanner, trackBannerEvent } from "../client/ad-tracking";

type Props = {
  bannerId: string;
  placement: Banner["placement"];
  href: string;
  ariaLabel: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

export function TrackedBannerLink({ bannerId, placement, href, ariaLabel, className, style, children }: Props) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [eligible, setEligible] = useState(true);

  useEffect(() => {
    if (!canShowBanner(placement)) {
      setEligible(false);
      return;
    }

    const link = linkRef.current;
    if (!link) return;

    const recordImpression = () => {
      if (trackBannerEvent("impression", bannerId, placement)) setEligible(true);
      else setEligible(false);
    };

    if (!("IntersectionObserver" in window)) {
      recordImpression();
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.4)) {
        recordImpression();
        observer.disconnect();
      }
    }, { threshold: [0, 0.4] });

    observer.observe(link);
    return () => observer.disconnect();
  }, [bannerId, placement]);

  if (!eligible) return null;

  return (
    <Link
      ref={linkRef}
      href={href}
      className={className}
      style={style}
      aria-label={ariaLabel}
      onClick={() => trackBannerEvent("click", bannerId, placement)}
    >
      {children}
    </Link>
  );
}
