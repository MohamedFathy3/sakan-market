"use client";
import { useFavorites } from "../hooks/use-favorites";
import { HeartIcon } from "./heart-icon";

// card: قلب فوق صورة الكارت، inline: زرار بكلمة في صفحة التفاصيل
export function FavoriteButton({ listingId, title, variant = "card" }: { listingId: string; title: string; variant?: "card" | "inline" }) {
  const { ids, toggle } = useFavorites();
  const saved = ids.includes(listingId);
  return (
    <button
      type="button"
      className={variant === "card" ? "favorite-heart" : "favorite-inline"}
      aria-pressed={saved}
      aria-label={`المفضلة: ${title}`}
      title={saved ? "شيل من المفضلة" : "ضيف للمفضلة"}
      onClick={() => toggle(listingId)}
    >
      <HeartIcon filled={saved} />
      {variant === "inline" && <span>{saved ? "في المفضلة" : "ضيف للمفضلة"}</span>}
    </button>
  );
}
