"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PropertyGrid } from "@/features/listings/components/property-card";
import type { Listing } from "@/features/listings/types/listing.types";
import { api } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { useFavorites } from "../hooks/use-favorites";

export function FavoritesList() {
  const { ids, remove } = useFavorites();
  const [ready, setReady] = useState(false); // المفضلة بتتقري من المتصفح بعد أول رسم
  useEffect(() => setReady(true), []);
  const { data, error, refetch } = useQuery({
    queryKey: queryKeys.publicListings,
    queryFn: () => api.get<Listing[]>("/listings"),
    enabled: ids.length > 0,
  });

  if (ready && ids.length === 0) {
    return (
      <div className="empty-state favorites-empty">
        <p>لسه ما حفظتش أي وحدة. دوس على القلب اللي على صورة الوحدة وهتلاقيها هنا.</p>
        <Link href="/listings" className="solid-button">شوف الوحدات</Link>
      </div>
    );
  }
  if (error) {
    return (
      <div className="empty-state favorites-empty" role="alert">
        <p>معرفناش نحمّل المفضلة. اتأكد من النت وجرب تاني.</p>
        <button type="button" className="solid-button" onClick={() => refetch()}>جرب تاني</button>
      </div>
    );
  }
  if (!data) return <p className="empty-state" role="status">بنحمّل المفضلة...</p>;

  const saved = ids.flatMap((id) => data.find((listing) => listing.id === id) ?? []);
  const missing = ids.filter((id) => !data.some((listing) => listing.id === id));
  return (
    <>
      {saved.length > 0 && <PropertyGrid listings={saved} />}
      {missing.length > 0 && (
        <p className="favorites-missing">
          في وحدات حفظتها ومبقتش معروضة دلوقتي.
          <button type="button" onClick={() => remove(missing)}>شيلها من المفضلة</button>
        </p>
      )}
    </>
  );
}
