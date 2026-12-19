import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

// علامة مائية شكلية فوق الصورة (مش بتتدمج في الملف نفسه)
export function WatermarkedImage({
  src,
  alt,
  className,
  loading = "lazy",
}: {
  src: string;
  alt: string;
  className?: string;
  loading?: "eager" | "lazy";
}) {
  const { enabled, url } = siteConfig.watermark;
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <img
        src={src}
        alt={alt}
        className="size-full object-cover"
        loading={loading}
        decoding="async"
        fetchPriority={loading === "eager" ? "high" : "auto"}
      />
      {enabled && (
        <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center opacity-30 select-none">
          {url ? (
            <img src={url} alt="" className="w-1/4" />
          ) : (
            <span className="-rotate-12 text-2xl font-bold text-white drop-shadow">{siteConfig.name}</span>
          )}
        </span>
      )}
    </div>
  );
}
