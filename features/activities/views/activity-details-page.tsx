import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/page-banner";
import { SiteShell } from "@/components/site-shell";
import { activityService } from "@/features/activities/server";
import { CATEGORY_ART, CATEGORY_LABELS, UNIT_LABELS } from "@/features/activities/types/activity.types";
import { formatPrice } from "@/lib/utils";
import { siteConfig } from "@/config/site";

type Props = { params: Promise<{ id: string }> };

export async function ActivityDetailsPage({ params }: Props) {
  const { id } = await params;
  const activities = await activityService.listPublic();
  const activity = activities.find((item) => item.id === id);
  if (!activity) notFound();

  const message = encodeURIComponent(`مهتم بنشاط: ${activity.title}\n${siteConfig.url}/activities/${activity.id}`);
  const whatsapp = `https://wa.me/2${activity.contactPhone}?text=${message}`;
  const facts = [
    ["المدة", `${activity.durationMinutes} دقيقة`],
    ["عدد الأفراد", activity.maxPeople ? `حتى ${activity.maxPeople} أفراد` : "حسب الاتفاق"],
    ["الكابتن", activity.captain === "yes" ? "متوفر" : "غير متوفر"],
    ["سترات النجاة", activity.lifeJackets === "yes" ? "متوفرة" : "غير متوفرة"],
  ];

  return (
    <SiteShell whatsapp={whatsapp}>
      <PageBanner title={activity.title} crumbs={[{ label: "الأنشطة", href: "/activities" }, { label: activity.title }]}>
        <p>{CATEGORY_LABELS[activity.category]} • {activity.location}</p>
      </PageBanner>
      <section className="activity-details-page">
        <div className="wrap">
          <Link href="/activities" className="back-link">← كل الأنشطة</Link>
          <div className="activity-details-layout">
            <div className="activity-details-main">
              <img className="activity-details-image" src={activity.imageUrl || CATEGORY_ART[activity.category]} alt={activity.title} />
              <section className="activity-details-panel">
                <h2>عن النشاط</h2>
                <p className="whitespace-pre-line">{activity.description}</p>
              </section>
              <section className="activity-details-panel">
                <h2>تفاصيل النشاط</h2>
                <dl className="activity-details-facts">
                  {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                </dl>
              </section>
            </div>
            <aside className="activity-details-panel activity-details-contact">
              <span className="activity-cat">{CATEGORY_LABELS[activity.category]}</span>
              <h2>{activity.title}</h2>
              <p>{activity.location}</p>
              {activity.verified && <span className="activity-details-badge">مشغّل موثّق</span>}
              <p className="activity-details-price"><small>يبدأ من</small><strong>{formatPrice(activity.price)}</strong><small>{UNIT_LABELS[activity.priceUnit]}</small></p>
              <a className="activity-details-call" href={`tel:${activity.contactPhone}`}>اتصل بالمشغّل</a>
              <a className="activity-details-whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer">تواصل عبر واتساب</a>
              <p className="activity-details-phone" dir="ltr">{activity.contactPhone}</p>
            </aside>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
