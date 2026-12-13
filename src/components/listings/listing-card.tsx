import Link from "next/link";
import { WatermarkedImage } from "@/components/brand/watermarked-image";
import { formatPrice } from "@/lib/utils";
import { PURPOSE_LABELS, type Listing } from "@/types/listing";

export function ListingGrid({ listings }: { listings: Listing[] }) {
  if (!listings.length) return <p className="text-muted">مفيش إعلانات مطابقة دلوقتي.</p>;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((l) => (
        <li key={l.id}>
          <Link href={`/listings/${l.id}`} className="block overflow-hidden rounded-xl border border-border bg-card">
            <WatermarkedImage src={l.imageUrl} alt={l.title} className="aspect-[4/3]" />
            <div className="grid gap-1 p-4">
              <span className="text-xs font-bold text-primary">{PURPOSE_LABELS[l.purpose]}</span>
              <h3 className="font-semibold">{l.title}</h3>
              <p className="font-bold">{formatPrice(l.price)}{l.purpose === "rent" && " / الليلة"}</p>
              <p className="text-sm text-muted">{l.city} • {l.rooms} غرف • {l.area} م²</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
