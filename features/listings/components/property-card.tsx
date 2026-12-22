import Link from "next/link";
import { siteConfig } from "@/config/site";
import { PartnerPrice } from "@/features/bookings/components/partner-price";
import { FavoriteButton } from "@/features/favorites/components/favorite-button";
import { formatNumber } from "@/lib/number-format";
import { timeAgo, whatsappUrl } from "@/lib/utils";
import { listingImages } from "../domain/listing-images";
import { priceUnit } from "../domain/rent-period";
import { CardGallery } from "./card-gallery";
import { PURPOSE_LABELS, type Listing } from "../types/listing.types";

const icons = {
  guests: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 7m2 3a7 7 0 0 1 4 7",
  chat: "M4 5h16v11H9l-5 4V5Zm4 5h8M8 13h5",
  pin: "M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.800 7 12 7 12Zm0-9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
  bed: "M3 19V6m0 9h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6M7 12.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  bath: "M4 12h17v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-2Zm2 0V6a2 2 0 0 1 4 0M7 19l-1 2m11-2 1 2",
  area: "M4 20V4l16 16H4Zm4-4v-3l3 3H8Z",
  car: "M5 17H3v-5l2-5h14l2 5v5h-2M5 17a2 2 0 1 0 4 0m-4 0a2 2 0 1 1 4 0m0 0h6m0 0a2 2 0 1 0 4 0m-4 0a2 2 0 1 1 4 0M4 12h16",
};

export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={icons[name]} />
    </svg>
  );
}

export function PropertyCard({
  listing,
  query = "",
  imageLoading = "lazy",
}: {
  listing: Listing;
  query?: string;
  imageLoading?: "eager" | "lazy";
}) {
  const href = `/listings/${listing.id}${query}`;
  // المحل أو المكتب ممكن يبقى من غير غرف أو حمام، فاللي بصفر ما بيظهرش
  const specs = ([
    { icon: "bed", text: `${formatNumber(listing.rooms)} غرف`, show: listing.rooms > 0 },
    { icon: "bath", text: `${formatNumber(listing.bathrooms)} حمام`, show: listing.bathrooms > 0 },
    { icon: "area", text: `${formatNumber(listing.area)} م²`, show: true },
    { icon: "car", text: `${formatNumber(listing.garages)} جراج`, show: true },
  ] as const).filter((spec) => spec.show);

  return (
    <article className="property-card">
      <div className={`property-image ${listing.elite ? "is-elite" : ""}`}>
          <div className="property-photo">
            <CardGallery images={listingImages(listing)} title={listing.title} eager={imageLoading === "eager"} />
          </div>
        {listing.elite ? <span className="property-tag is-elite">Elite</span> : (listing.badge || listing.featured) && <span className="property-tag">{listing.badge || "مميز"}</span>}
        <span className="property-purpose">{PURPOSE_LABELS[listing.purpose]}</span>
        <span className="property-price"><PartnerPrice price={listing.price} unit={priceUnit(listing)} /></span>
        <FavoriteButton listingId={listing.id} title={listing.title} />
        <div className="property-actions">
          <a href={whatsappUrl(listing, siteConfig.url)} target="_blank" rel="noopener noreferrer" title="واتساب" aria-label="واتساب"><Icon name="chat" /></a>
          <Link href={`/listings?city=${encodeURIComponent(listing.city)}`} title={`وحدات في ${listing.city}`} aria-label={`عرض الوحدات في ${listing.city}`}><Icon name="pin" /></Link>
        </div>
      </div>
      <div className="property-content">
        <Link href={href} className="property-details-link" aria-label={`عرض تفاصيل الوحدة: ${listing.title}`}><h3>{listing.title}</h3></Link>
        <p className="property-address"><Icon name="pin" /> {listing.city}</p>
        <ul className="property-specs">
          {specs.map((spec) => <li key={spec.icon}><Icon name={spec.icon} /> {spec.text}</li>)}
        </ul>
        <div className="property-meta">
          {listing.ownerName && <><span className="agent-avatar">{listing.ownerName.charAt(0)}</span><span>{listing.ownerName}</span></>}
          <time dateTime={listing.createdAt}>{timeAgo(listing.createdAt)}</time>
        </div>
      </div>
    </article>
  );
}

export function PropertyGrid({ listings, query }: { listings: Listing[]; query?: string }) {
  if (!listings.length) return <p className="empty-state">مفيش إعلانات مطابقة دلوقتي.</p>;
  return (
    <div className="property-grid">
      {listings.map((listing, index) => (
        <PropertyCard key={listing.id} listing={listing} query={query} imageLoading={index === 0 ? "eager" : "lazy"} />
      ))}
    </div>
  );
}
