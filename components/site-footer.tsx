import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  const { phone, email, address } = siteConfig.contact;
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Logo />
          <p>{siteConfig.description}</p>
          {address && <small>⌖ {address}</small>}
          {phone && <small dir="ltr">☎ {phone}</small>}
          {email && <small>✉ {email}</small>}
        </div>
        <div>
          <h3>تصفح</h3>
          <Link href="/">الرئيسية</Link>
          <Link href="/listings">كل الوحدات</Link>
          <Link href="/listings?purpose=rent">للإيجار</Link>
          <Link href="/listings?purpose=sale">للبيع</Link>
          <Link href="/activities">الأنشطة المائية</Link>
        </div>
        <div>
          <h3>روابط</h3>
          <Link href="/#why">ليه تختارنا</Link>
          <Link href="/#articles">نصائح</Link>
          <Link href="/about">من نحن</Link>
          <Link href="/privacy">سياسة الخصوصية</Link>
          <Link href="/finishing">خدمات التشطيب</Link>
          <Link href="/furnishing">خدمات الفرش</Link>
        </div>
        <div>
          <h3>الحساب</h3>
          <Link href="/login">دخول</Link>
          <Link href="/register">إنشاء حساب</Link>
        </div>
      </div>
      <div className="footer-bottom wrap"><span>© {siteConfig.name}. كل الحقوق محفوظة.</span></div>
    </footer>
  );
}
