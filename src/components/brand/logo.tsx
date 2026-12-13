import Link from "next/link";
import { siteConfig } from "@/config/site";

// معمول للخلفيات الغامقة (كحلي)
export function Logo({ full }: { full?: boolean }) {
  const custom = siteConfig.logoUrl !== "/brand/logo.png";
  return (
    <Link href="/" aria-label={siteConfig.name} dir="ltr" className="flex items-center gap-2">
      {custom || full ? (
        <img src={siteConfig.logoUrl} alt={siteConfig.name} className={full ? "h-24 w-auto" : "h-10 w-auto"} />
      ) : (
        <>
          <img src="/brand/mark.png" alt="" className="h-9 w-auto" />
          <img src="/brand/wordmark.png" alt={siteConfig.name} className="h-5 w-auto" />
        </>
      )}
    </Link>
  );
}
