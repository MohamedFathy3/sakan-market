import Link from "next/link";
import { PageBanner } from "@/components/page-banner";
import { SectionTitle } from "@/components/section-title";
import { SiteShell } from "@/components/site-shell";
import { siteConfig } from "@/config/site";

export interface Service {
  title: string;
  intro: string;
  image: string;
  items: { title: string; text: string }[];
}

export function ServicePage({ title, intro, image, items }: Service) {
  const phone = siteConfig.contact.phone;
  return (
    <SiteShell>
      <PageBanner title={title} crumbs={[{ label: title }]} image={image}>
        <p>{intro}</p>
      </PageBanner>
      <section className="articles-band">
        <div className="wrap">
          <SectionTitle title="بنقدم" accent="إيه؟" subtitle="اختار اللي محتاجه." />
          <ol className="steps">
            {items.map((item, index) => (
              <li key={item.title}><span>{index + 1}</span><h3>{item.title}</h3><p>{item.text}</p></li>
            ))}
          </ol>
          {phone ? (
            <a className="view-all" href={`https://wa.me/2${phone}?text=${encodeURIComponent(`مهتم بخدمة ${title}`)}`} target="_blank" rel="noopener noreferrer">اطلب على واتساب <span>←</span></a>
          ) : (
            <Link className="view-all" href="/about">اعرف أكتر عننا <span>←</span></Link>
          )}
        </div>
      </section>
    </SiteShell>
  );
}
