import Link from "next/link";
import { WatermarkedImage } from "@/components/brand/watermarked-image";
import { formatPrice } from "@/lib/utils";
import { PURPOSE_LABELS, TYPE_LABELS, type Listing } from "@/types/listing";

export function ListingGrid({ listings }: { listings: Listing[] }) {
  if (!listings.length) return <p className="text-muted">مفيش إعلانات مطابقة دلوقتي.</p>;
  return (
    <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((l) => (
        <li key={l.id}>
          <Link href={`/listings/${l.id}`} className="group block h-full overflow-hidden rounded-3xl bg-card shadow-md shadow-navy/10 transition hover:-translate-y-1 hover:shadow-xl">
            <div className="relative">
              <WatermarkedImage src={l.imageUrl} alt={l.title} className="aspect-[4/3]" />
              <span className="absolute start-4 top-4 rounded-full bg-navy/90 px-4 py-1 text-xs font-bold text-white">
                {PURPOSE_LABELS[l.purpose]}
              </span>
              <span className="absolute end-4 bottom-4 rounded-full bg-accent px-4 py-1.5 font-bold text-navy">
                {formatPrice(l.price)}{l.purpose === "rent" && " / الليلة"}
              </span>
            </div>
            <div className="grid gap-1 p-5">
              <h3 className="text-lg font-bold group-hover:text-primary">{l.title}</h3>
              <p className="text-sm text-muted">{TYPE_LABELS[l.type]} في {l.city}</p>
              <p className="mt-3 flex gap-2 text-xs font-medium">
                <span className="rounded-full bg-background px-3 py-1">{l.rooms} غرف</span>
                <span className="rounded-full bg-background px-3 py-1">{l.area} م²</span>
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
