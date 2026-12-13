import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

// علامة مائية شكلية فوق الصورة (مش بتتدمج في الملف نفسه)
export function WatermarkedImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const { enabled, url } = siteConfig.watermark;
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <img src={src} alt={alt} className="size-full object-cover" />
      {enabled && (
        <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center opacity-40 select-none">
          {url ? (
            <img src={url} alt="" className="w-1/3" />
          ) : (
            <span className="-rotate-12 text-2xl font-bold text-white drop-shadow">{siteConfig.name}</span>
          )}
        </span>
      )}
    </div>
  );
}
