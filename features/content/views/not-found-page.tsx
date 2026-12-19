import Link from "next/link";
import { SiteShell } from "@/components/site-shell";

export function NotFoundPage() {
  return (
    <SiteShell>
      <div className="not-found">
        <strong>404</strong>
        <h1>الصفحة مش موجودة</h1>
        <p>ممكن يكون اللينك غلط أو الإعلان اتشال.</p>
        <div>
          <Link href="/" className="solid-button">ارجع للرئيسية</Link>
          <Link href="/listings" className="ghost-button">شوف الوحدات</Link>
        </div>
      </div>
    </SiteShell>
  );
}
