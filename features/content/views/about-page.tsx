import Link from "next/link";
import { FeatureGrid } from "@/features/home/components/feature-grid";
import { PageBanner } from "@/components/page-banner";
import { SectionTitle } from "@/components/section-title";
import { SiteShell } from "@/components/site-shell";
import { siteConfig } from "@/config/site";

const steps = [
  { title: "اعمل حساب", text: "سجل كمالك أو شركة أو سيلز." },
  { title: "ضيف وحدتك", text: "اكتب التفاصيل والسعر وابعتها للمراجعة." },
  { title: "استقبل العملاء", text: "بعد الموافقة العملاء يكلموك على واتساب." },
];

export function AboutPage() {
  return (
    <SiteShell>
      <PageBanner title={`عن ${siteConfig.name}`} crumbs={[{ label: "من نحن" }]} image="/images/modern-house.jpg" />

      <section className="wrap about-intro">
        <div>
          <h2>مكان واحد <span>للبيع والإيجار</span></h2>
          <p>{siteConfig.description}.</p>
          <p>بنجمع الملاك والشركات والسيلز في مكان واحد: تنشر وحدتك للبيع أو الإيجار، والعميل يدور ويتواصل معاك على طول.</p>
          <Link href="/listings" className="solid-button">شوف الوحدات</Link>
        </div>
        <img src="/images/luxury-interior.jpg" alt="" />
      </section>

      <section className="why dotted">
        <div className="wrap">
          <SectionTitle title="ليه" accent="تختارنا؟" subtitle="معاك في كل خطوة وأنت بتدور على مكانك." />
          <FeatureGrid />
        </div>
      </section>

      <section className="articles-band">
        <div className="wrap">
          <SectionTitle title="تنشر" accent="إزاي؟" subtitle="3 خطوات بس." />
          <ol className="steps">
            {steps.map((step, index) => (
              <li key={step.title}><span>{index + 1}</span><h3>{step.title}</h3><p>{step.text}</p></li>
            ))}
          </ol>
          <Link href="/register" className="view-all">ابدأ دلوقتي <span>←</span></Link>
        </div>
      </section>
    </SiteShell>
  );
}
