"use client";
import { useState } from "react";
import { QueryState } from "@/components/dashboard/query-state";
import { RoleOnly } from "@/features/auth/components/can";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/features/auth/context/auth-context";
import { priceKind, priceUnit } from "@/features/listings/domain/rent-period";
import { useMarketListings } from "@/features/listings/hooks/use-listings";
import { UnitFilters, useUnitFilters } from "@/features/sales/components/unit-filters";
import { AvatarPicker } from "@/features/sales/components/avatar-picker";
import { ActivitiesShare } from "@/features/sales/components/activities-share";
import { SalesAvailabilityCalendar } from "@/features/sales/components/sales-availability-calendar";
import { usePicks } from "@/features/sales/hooks/use-picks";
import { formatPrice } from "@/lib/utils";
import { SALES_ROLES } from "@/features/auth/domain/roles";

export function LinksPage() {
  const { user } = useAuth();
  const [copied, setCopied] = useState("");
  const [tab, setTab] = useState<"calendar" | "links" | "activities">("calendar");
  const query = useMarketListings();
  const { picks, toggle } = usePicks();
  const unitFilters = useUnitFilters();
  const profile = `${siteConfig.url}/m/${user?.id}`;
  const link = (id: string) => `${siteConfig.url}/listings/${id}?ref=${user?.id}`;

  const copy = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
  };

  return (
    <RoleOnly roles={SALES_ROLES}>
      <h1 className="text-2xl font-bold">الوحدات ولينكات التسويق</h1>
      <p className="text-muted">ابعت لينكك للعميل، وأي حجز ييجي منه هيتسجل باسمك.</p>
      <section className="panel grid gap-2">
        <h2>بروفايلك</h2>
        <AvatarPicker />
        <p className="text-sm text-muted">ضيف الوحدات اللي عايزها وابعت اللينك ده، العميل يشوفها كلها ويحجز باسمك.</p>
        <div className="flex flex-wrap items-center gap-3">
          <code dir="ltr" className="text-sm">{profile}</code>
          <Button onClick={() => copy("profile", profile)}>{copied === "profile" ? "اتنسخ ✓" : "انسخ"}</Button>
          <a href={profile} target="_blank" className="font-bold text-primary">افتح ↗</a>
        </div>
      </section>
      <QueryState query={query}>
        {(all) => {
          const rows = unitFilters.apply(all, picks);
          return (
            <>
              {tab !== "activities" && <UnitFilters all={all} shown={rows.length} state={unitFilters} />}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold">{tab === "activities" ? "الأنشطة المتاحة للتسويق" : "الوحدات المتاحة للتسويق"}</h2>
                <div className="seg" role="tablist" aria-label="عرض وحدات السيلز">
                  <button type="button" role="tab" aria-selected={tab === "calendar"} aria-pressed={tab === "calendar"} onClick={() => setTab("calendar")}>التقويم</button>
                  <button type="button" role="tab" aria-selected={tab === "links"} aria-pressed={tab === "links"} onClick={() => setTab("links")}>اللينكات</button>
                  <button type="button" role="tab" aria-selected={tab === "activities"} aria-pressed={tab === "activities"} onClick={() => setTab("activities")}>الأنشطة</button>
                </div>
              </div>
              {tab === "activities" ? (
                <ActivitiesShare refId={user?.id} />
              ) : tab === "calendar" ? (
                rows.some((listing) => listing.purpose === "rent" && priceKind(listing) === "night") ? (
                  <SalesAvailabilityCalendar listings={rows.filter((listing) => listing.purpose === "rent" && priceKind(listing) === "night")} />
                ) : (
                  <p className="empty-state">{rows.length ? "التقويم متاح لوحدات الإيجار بالليلة فقط." : "مفيش وحدات مطابقة للفلاتر دي."}</p>
                )
              ) : rows.length === 0 ? (
                <p className="empty-state">{all.length ? "مفيش وحدات بالفلاتر دي. غيّر فلتر أو امسحهم." : "مفيش وحدات متاحة لسه."}</p>
              ) : (
                <div className="unit-grid">
                  {rows.map((l) => (
                    <article key={l.id} className="unit-card">
                      <img src={l.imageUrl} alt="" />
                      <div>
                        <h2>{l.title}</h2>
                        <p>{l.city} • {[formatPrice(l.price), priceUnit(l)].filter(Boolean).join(" ")}{l.commission ? ` • عمولتك ${l.commission}٪` : ""}</p>
                        <label className="flex items-center gap-2 text-sm font-bold">
                          <input type="checkbox" className="!w-auto" checked={picks.includes(l.id)} onChange={(e) => toggle(l.id, e.target.checked)} />
                          في بروفايلي
                        </label>
                        <div>
                          <Button type="button" onClick={() => copy(l.id, link(l.id))}>{copied === l.id ? "اتنسخ ✓" : "انسخ اللينك"}</Button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          );
        }}
      </QueryState>
    </RoleOnly>
  );
}
