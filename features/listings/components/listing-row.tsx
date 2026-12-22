import Link from "next/link";
import { WhatsappIcon } from "@/components/whatsapp-float";
import { siteConfig } from "@/config/site";
import { PartnerPrice } from "@/features/bookings/components/partner-price";
import { FavoriteButton } from "@/features/favorites/components/favorite-button";
import { formatStay } from "@/lib/date";
import { formatNumber, nightsLabel } from "@/lib/number-format";
import { splitLines } from "@/lib/text";
import { whatsappUrl } from "@/lib/utils";
import { listingImages } from "../domain/listing-images";
import { PricingCalculator } from "../domain/pricing-calculator";
import { priceKind, priceUnit } from "../domain/rent-period";
import type { Stay } from "../server/listing-search";
import { PURPOSE_LABELS, type Listing } from "../types/listing.types";
import { CardGallery } from "./card-gallery";
import { Icon } from "./property-card";

// كارت بالعرض لصفحة النتايج. shifted: الوحدة مش متاحة في تواريخ العميل، ودي أقرب تواريخ متاحة
export function ListingRow({ listing, stay, shifted = false, referrer, eager = false }: { listing: Listing; stay?: Stay; shifted?: boolean; referrer?: string; eager?: boolean }) {
  const nightly = priceKind(listing) === "night";
  const query = new URLSearchParams({ ...stay, ...(referrer ? { ref: referrer } : {}) }).toString();
  const href = `/listings/${listing.id}${query ? `?${query}` : ""}`;
  const dates = stay && formatStay(stay.checkIn, stay.checkOut);
  // سعر الليلة في التواريخ المختارة (ويكند أو موسم)، مش السعر الأساسي
  const quote = stay && new PricingCalculator(listing).quote(stay.checkIn, stay.checkOut);
  const amenity = splitLines(listing.amenities)[0];
  const place = [listing.city, listing.zone, listing.phase !== listing.zone && listing.phase].filter(Boolean).join("، ");

  return (
    <article className="listing-row">
      <div className="listing-row-photo">
        <CardGallery images={listingImages(listing)} title={listing.title} eager={eager} />
        <div className="listing-row-tags">
          {dates && <span className={shifted ? "is-shifted" : "is-free"}>{shifted ? `مش متاحة في تواريخك • متاحة ${dates}` : `متاحة ${dates}`}</span>}
          {listing.elite ? <span className="is-elite">Elite</span> : (listing.badge || listing.featured) && <span className="is-featured">{listing.badge || "مميز"}</span>}
        </div>
        <FavoriteButton listingId={listing.id} title={listing.title} />
      </div>
      <div className="listing-row-body">
        <Link href={href} className="property-details-link"><h3>{listing.title}</h3></Link>
        <ul>
          {listing.rooms > 0 && <li><Icon name="bed" /> {formatNumber(listing.rooms)} غرف</li>}
          {listing.bathrooms > 0 && <li><Icon name="bath" /> {formatNumber(listing.bathrooms)} حمام</li>}
          <li><Icon name="area" /> {formatNumber(listing.area)} م²</li>
          {amenity && <li>{amenity}</li>}
        </ul>
        <p className="listing-row-place"><Icon name="pin" /> {place} • {PURPOSE_LABELS[listing.purpose]}</p>
        <div className="listing-row-price">
          <strong><PartnerPrice price={quote ? Math.round(quote.total / quote.nights) : listing.price} unit={priceUnit(listing)} /></strong>
          {quote && <small>{nightsLabel(quote.nights)}: <PartnerPrice price={quote.total} /></small>}
        </div>
        <div className="listing-row-actions">
          <Link href={href} className={shifted ? "is-outline" : "is-primary"}>{shifted ? `غيّر التواريخ لـ ${dates}` : nightly ? "احجز الآن" : "شوف التفاصيل"}</Link>
          <a href={whatsappUrl(listing, siteConfig.url, referrer, dates ? [`التواريخ: ${dates}`] : [])} target="_blank" rel="noopener noreferrer"><WhatsappIcon size={16} /> كلّم المعلن</a>
        </div>
      </div>
    </article>
  );
}
