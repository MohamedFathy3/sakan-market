import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { mockListings } from "@/data/mock-listings";
import { formatPrice } from "@/domain/listing";

export function generateStaticParams() { return mockListings.map((listing) => ({ id: listing.id })); }

export default async function ListingDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = mockListings.find((item) => item.id === id);
  if (!listing) notFound();
  return <><SiteHeader /><main className="details-page"><div className="container"><Link href="/listings" className="back-link">← كل الوحدات</Link><div className="details-card"><div className="details-image"><img src={listing.imageUrl} alt={listing.title} /></div><div className="details-copy"><span className="property-tag inline-tag">{listing.tag}</span><h1>{listing.title}</h1><p className="property-address">⌖ {listing.address} · {listing.city}</p><strong className="details-price">{formatPrice(listing.price, listing.purpose)}</strong><p className="details-description">{listing.description}</p><div className="details-specs"><span>{listing.rooms} غرف</span><span>{listing.bathrooms} حمام</span><span>{listing.area} م²</span><span>{listing.garages} جراج</span></div><button className="solid-button">تواصل مع المعلن</button></div></div></div></main><SiteFooter /></>;
}
