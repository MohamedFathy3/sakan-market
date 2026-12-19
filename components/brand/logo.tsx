import Link from "next/link";
import { siteConfig } from "@/config/site";

// معمول للخلفيات الغامقة
export function Logo() {
  return (
    <Link href="/" className="brand" aria-label={siteConfig.name}>
      <img className="luxlane-logo" src={siteConfig.logoUrl} alt={siteConfig.name} />
    </Link>
  );
}
