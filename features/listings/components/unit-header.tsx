"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { controlClass } from "@/components/ui/input";
import { siteConfig } from "@/config/site";
import { priceUnit } from "../domain/rent-period";
import { useListingMutations } from "../hooks/use-listings";
import { downloadStory } from "@/lib/story-image";
import { formatPrice } from "@/lib/utils";
import { BADGES, listingSchema } from "../schemas/listing.schema";
import { STATUS_LABELS, type Listing, type ListingSettings } from "../types/listing.types";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);

export function UnitHeader({ listing }: { listing: Listing }) {
  const router = useRouter();
  const { settings, create } = useListingMutations();
  const [message, setMessage] = useState("");
  const link = `${siteConfig.url}/listings/${listing.id}`;
  const visible = !listing.hidden && listing.status === "approved";

  const run = async (action: () => Promise<unknown>) => {
    setMessage("");
    try {
      await action();
    } catch (error) {
      setMessage((error as Error).message || "حصلت مشكلة");
    }
  };

  const share = () =>
    run(async () => {
      if (navigator.share) await navigator.share({ title: listing.title, url: link }).catch(() => {});
      else {
        await navigator.clipboard.writeText(link);
        setMessage("اللينك اتنسخ");
      }
    });

  // النسخة الجديدة بتتعمل مخفية لحد ما تراجعها
  const duplicate = () =>
    run(async () => {
      const copy = await create.mutateAsync(listingSchema.parse({ ...listing, title: `${listing.title} (نسخة)`.slice(0, 120) }));
      await settings.mutateAsync({ id: copy.id, hidden: true, pricing: listing.pricing, minNights: listing.minNights, minMonths: listing.minMonths, commission: listing.commission, contactPhone: listing.contactPhone, rules: listing.rules, terms: listing.terms, stay: listing.stay, expenses: listing.expenses, excluded: listing.excluded });
      router.push(`/dashboard/listings/${copy.id}`);
    });

  const story = () =>
    run(() => downloadStory({ image: listing.imageUrl, title: listing.title, city: listing.city, price: formatPrice(listing.price), link: link.replace(/^https?:\/\//, ""), brand: siteConfig.name }));

  return (
    <aside className="unit-side">
      <div className="unit-photo">
        <img src={listing.imageUrl} alt="" />
        {listing.badge && <span>{listing.badge}</span>}
      </div>
      <div className="unit-info">
        <h1>{listing.title}</h1>
        <p>{listing.city} • {STATUS_LABELS[listing.status]}</p>
        <strong>{listing.price ? formatPrice(listing.price) : "السعر لسه متحددش"}{listing.price > 0 && priceUnit(listing) && <small> {priceUnit(listing)}</small>}</strong>
        <label className="switch">
          <span>{visible ? "ظاهرة على الموقع" : listing.hidden ? "مخفية من الموقع" : "مش ظاهرة لحد ما تتراجع"}</span>
          <input type="checkbox" checked={!listing.hidden} disabled={settings.isPending} onChange={(e) => settings.mutate({ id: listing.id, hidden: !e.target.checked })} />
        </label>
        <div className="unit-actions">
          <button type="button" onClick={share}><Icon d="M7 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm16-7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 14a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM6.7 10.6l10.6-4.3M6.7 13.4l10.6 4.3" />مشاركة</button>
          <button type="button" onClick={duplicate} disabled={create.isPending}><Icon d="M9 9h11v11H9V9ZM5 15H4V4h11v1" />نسخ</button>
          <button type="button" onClick={story}><Icon d="M7 2h10v20H7V2Zm3 16h4" />صورة ستوري</button>
        </div>
        <label className="field">علامة على صورة الوحدة
          <select className={controlClass} value={listing.badge ?? ""} onChange={(e) => settings.mutate({ id: listing.id, badge: e.target.value as ListingSettings["badge"] })}>
            <option value="">مفيش</option>
            {BADGES.map((badge) => <option key={badge}>{badge}</option>)}
          </select>
        </label>
        {visible && <Link className="unit-open" href={`/listings/${listing.id}`} target="_blank">افتح صفحة الوحدة ↗</Link>}
        {(message || settings.error) && <p role="status">{message || settings.error?.message}</p>}
      </div>
    </aside>
  );
}
