import Link from "next/link";
import { siteConfig } from "@/config/site";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 text-lg font-bold text-primary">
      {siteConfig.logoUrl && <img src={siteConfig.logoUrl} alt="" className="h-8 w-auto" />}
      {siteConfig.name}
    </Link>
  );
}
