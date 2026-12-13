import Link from "next/link";
import { WatermarkedImage } from "@/components/brand/watermarked-image";
import { formatPrice } from "@/lib/utils";
import { PURPOSE_LABELS, TYPE_LABELS, type Listing } from "@/types/listing";

export function ListingGrid({ listings }: { listings: Listing[] }) {
  if (!listings.length) return <p className="text-muted">مفيش إعلانات مطابقة دلوقتي.</p>;
  return <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{listings.map((l) => <li key={l.id}><Link href={`/listings/${l.id}`} className="group block h-full overflow-hidden rounded-2xl border border-border bg-card shadow-[0_10px_30px_rgba(24,36,61,.06)] transition duration-300 hover:-translate-y-1 hover:shadow-xl"><div className="relative"><WatermarkedImage src={l.imageUrl} alt={l.title} className="aspect-[4/3]" /><span className="absolute start-3 top-3 rounded-md bg-primary px-3 py-1 text-[11px] font-extrabold text-white">{PURPOSE_LABELS[l.purpose]}</span><span className="absolute end-3 bottom-3 rounded-md bg-white/95 px-3 py-1.5 text-sm font-black text-navy shadow-sm">{formatPrice(l.price)}{l.purpose === "rent" && " / الليلة"}</span></div><div className="grid gap-2 p-5"><h3 className="line-clamp-1 text-lg font-extrabold text-navy transition group-hover:text-primary">{l.title}</h3><p className="text-sm text-muted">{TYPE_LABELS[l.type]} <span className="mx-1 text-border">·</span> {l.city}</p><div className="mt-2 flex gap-2 text-xs font-semibold text-muted"><span className="rounded-md bg-background px-2.5 py-1.5">{l.rooms} غرف</span><span className="rounded-md bg-background px-2.5 py-1.5">{l.area} م²</span><span className="ms-auto text-primary">التفاصيل ←</span></div></div></Link></li>)}</ul>;
}
