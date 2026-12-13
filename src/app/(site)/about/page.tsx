import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "من نحن" };

export default function AboutPage() {
  return (
    <div className="grid max-w-2xl gap-4 leading-8">
      <h1 className="text-2xl font-bold">عن {siteConfig.name}</h1>
      <p>{siteConfig.description}.</p>
      <p>بنجمع الملاك والشركات والمسوقين في مكان واحد: تنشر وحدتك للبيع أو الإيجار، والعميل يدور ويتواصل معاك على طول.</p>
    </div>
  );
}
