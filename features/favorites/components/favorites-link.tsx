"use client";
import Link from "next/link";
import { formatNumber } from "@/lib/number-format";
import { useFavorites } from "../hooks/use-favorites";
import { HeartIcon } from "./heart-icon";

export function FavoritesLink() {
  const count = useFavorites().ids.length;
  return (
    <Link href="/favorites" className="favorites-link" title="المفضلة" aria-label={count ? `المفضلة، ${formatNumber(count)} محفوظ` : "المفضلة"}>
      <HeartIcon size={20} filled={count > 0} />
      {count > 0 && <b aria-hidden>{formatNumber(count)}</b>}
    </Link>
  );
}
