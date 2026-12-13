import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WatermarkedImage } from "@/components/brand/watermarked-image";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { getPublicListing } from "@/lib/server/listings";
import { formatPrice } from "@/lib/utils";
import { PURPOSE_LABELS } from "@/types/listing";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ref?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const listing = await getPublicListing((await params).id);
  if (!listing) return { title: "الإعلان مش موجود" };
  return {
    title: listing.title,
    description: listing.description.slice(0, 160),
    alternates: { canonical: `/listings/${listing.id}` },
  };
}

export default async function ListingPage({ params, searchParams }: Props) {
  const { id } = await params;
  const listing = await getPublicListing(id);
  if (!listing) notFound();
  const { ref } = await searchParams;

  // كود المسوق بيتحط في رسالة الواتساب
  const message = `مهتم بالإعلان: ${listing.title}\n${siteConfig.url}/listings/${listing.id}${ref ? `\nكود المسوق: ${ref.slice(0, 40)}` : ""}`;
  const whatsapp = `https://wa.me/2${listing.contactPhone}?text=${encodeURIComponent(message)}`;

  return (
    <article className="grid gap-6 lg:grid-cols-[2fr_1fr]">
      <div className="grid content-start gap-4">
        <WatermarkedImage src={listing.imageUrl} alt={listing.title} className="aspect-video rounded-xl" />
        <h1 className="text-2xl font-bold">{listing.title}</h1>
        <p className="leading-8 whitespace-pre-line">{listing.description}</p>
      </div>
      <Card className="grid content-start gap-3">
        <span className="font-bold text-primary">{PURPOSE_LABELS[listing.purpose]}</span>
        <p className="text-2xl font-bold">{formatPrice(listing.price)}{listing.purpose === "rent" && " / الليلة"}</p>
        <p className="text-muted">{listing.city} • {listing.rooms} غرف • {listing.area} م²</p>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={buttonVariants()}>تواصل على واتساب</a>
      </Card>
    </article>
  );
}
