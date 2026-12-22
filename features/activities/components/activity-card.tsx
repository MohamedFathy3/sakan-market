import Link from "next/link";
import { Icon } from "@/features/listings/components/property-card";
import { formatPrice } from "@/lib/utils";
import { CATEGORY_ART, CATEGORY_LABELS, UNIT_LABELS, type Activity } from "@/features/activities/types/activity.types";
import { siteConfig } from "@/config/site";

const phoneIcon = "M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z";

export function ActivityCard({ activity: a }: { activity: Activity }) {
  const facts = [
    a.maxPeople && `حتى ${a.maxPeople} أفراد`,
    `${a.durationMinutes} دقيقة`,
    a.captain === "yes" && "كابتن معاك",
    a.lifeJackets === "yes" && "سترات نجاة",
  ].filter(Boolean);
  const detailsHref = `/activities/${a.id}`;
  const message = encodeURIComponent(`مهتم بنشاط: ${a.title}\n${siteConfig.url}${detailsHref}`);

  return (
    <article className="activity-card">
      <Link href={detailsHref} className="activity-photo" aria-label={`تفاصيل ${a.title}`}>
        <img src={a.imageUrl || CATEGORY_ART[a.category]} alt={a.title} loading="lazy" />
        <span className="activity-badges">
          {a.verified && <b>مشغّل موثّق</b>}
          {a.featured && <b className="is-gold">مميز</b>}
        </span>
      </Link>
      <div className="activity-body">
        <div>
          <small className="activity-cat">{CATEGORY_LABELS[a.category]}</small>
          <h2><Link href={detailsHref}>{a.title}</Link></h2>
          <p className="activity-place"><Icon name="pin" /> {a.location}{a.city && a.city !== a.location ? `، ${a.city}` : ""}</p>
          <p className="activity-facts">{facts.join(" • ")}</p>
        </div>
        <div className="activity-side">
          <p className="activity-price">
            <small>يبدأ من</small>
            <strong>{formatPrice(a.price)}</strong>
            <small>{UNIT_LABELS[a.priceUnit]}</small>
          </p>
          <p className="activity-phone" dir="ltr">{a.contactPhone}</p>
          <div className="activity-actions">
            <Link href={detailsHref} className="activity-details-link">التفاصيل</Link>
            <a href={`tel:${a.contactPhone}`} className="activity-call">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={phoneIcon} /></svg>
              اتصل
            </a>
            <a href={`https://wa.me/2${a.contactPhone}?text=${message}`} target="_blank" rel="noopener noreferrer" className="activity-wa">واتساب</a>
          </div>
        </div>
      </div>
    </article>
  );
}

export const ActivityList = ({ list }: { list: Activity[] }) =>
  list.length ? <div className="activity-list">{list.map((a) => <ActivityCard key={a.id} activity={a} />)}</div> : <p className="empty-state">مفيش أنشطة مطابقة، جرّب تشيل بعض الفلاتر. <Link href="/activities">امسح الفلاتر</Link></p>;
