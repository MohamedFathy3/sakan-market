import Link from "next/link";
import type { Listing } from "@/domain/listing";
import { formatPrice } from "@/domain/listing";

export function PropertyCard({ listing }: { listing: Listing }) {
  return <article className="property-card"><Link href={`/listings/${listing.id}`} className="property-image"><img src={listing.imageUrl} alt={listing.title} /><span className="property-tag">{listing.tag}</span><span className="property-price">{formatPrice(listing.price, listing.purpose)}</span><span className="property-action">↗</span></Link><div className="property-content"><Link href={`/listings/${listing.id}`}><h3>{listing.title}</h3></Link><p className="property-address">⌖ {listing.address}</p><div className="property-specs"><span>♧ {listing.rooms} غرف</span><span>♢ {listing.bathrooms} حمام</span><span>▣ {listing.area} م²</span><span>▤ {listing.garages} جراج</span></div><div className="property-meta"><span className="agent-avatar">{listing.agentInitials}</span><span>{listing.agent}</span><time>منذ شهرين</time></div></div></article>;
}
