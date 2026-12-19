import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { stayQuerySchema } from "@/features/bookings/schemas/booking.schema";
import { ListingDetailsPresenter } from "@/features/listings/domain/listing-details-presenter";
import { RefTracker } from "@/features/sales/components/ref-tracker";
import { Booking } from "@/features/bookings/components/booking";
import { ListingGallery } from "@/features/listings/components/listing-gallery";
import { Icon, PropertyGrid } from "@/features/listings/components/property-card";
import { SectionTitle } from "@/components/section-title";
import { SiteShell } from "@/components/site-shell";
import { WhatsappIcon } from "@/components/whatsapp-float";
import { siteConfig } from "@/config/site";
import { availabilityCalendar } from "@/features/bookings/server/availability-calendar";
import { publicListingService } from "@/features/listings/server";
import { BookingPolicy } from "@/features/listings/domain/booking-policy";

import { PartnerPrice } from "@/features/bookings/components/partner-price";

import { formatPrice, timeAgo, whatsappUrl } from "@/lib/utils";
import { BannerStrip } from "@/features/banners/components/banner-strip";
import { SidePromos } from "@/features/banners/components/side-promo";
import { PhoneButton, ShareButton } from "@/features/listings/components/unit-actions";
import { PURPOSE_LABELS, TYPE_LABELS } from "@/features/listings/types/listing.types";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function ListingDetailsPage({ params, searchParams }: Props) {
  const { id } = await params;
  const listing = await publicListingService.get(id);
  if (!listing) notFound();
  const query = stayQuerySchema.parse(Object.fromEntries(Object.entries(await searchParams).map(([k, v]) => [k, Array.isArray(v) ? undefined : v])));
  // لينك المسوق محفوظ في cookie لمدة 30 يوم
  const ref = query.ref ?? (await cookies()).get("ref")?.value;
  const stay = { checkIn: query.checkIn, checkOut: query.checkOut, guests: query.guests };

  // كود المسوق بيتحط في رسالة الواتساب
  const whatsapp = whatsappUrl(listing, siteConfig.url, ref);
  const all = await publicListingService.list();
  const view = new ListingDetailsPresenter(listing);
  const { sameOwner, similar } = view.related(all);
  const { isRent: rent, images, amenities, services, specs, mapUrl: map } = view;
  const details = view.details();
  const host = listing.ownerName ?? siteConfig.name;
  const { terms, stay: policy } = listing;

  return (
    <SiteShell whatsapp={whatsapp}>
      <RefTracker refId={query.ref} listingId={listing.id} />
      <div className="details-page">
        <div className="wrap">
          <Link href="/listings" className="back-link">← كل الوحدات</Link>
        </div>
        <BannerStrip placement="unit-top" />
        <div className="wrap">
          <ListingGallery images={images} title={listing.title} />
        </div>

        <div className="wrap details-layout">
          <div className="details-main">
            <header className="panel details-head">
              <div className="details-price-row">
                <strong className="details-price"><PartnerPrice price={listing.price} unit={rent ? "/ الليلة" : undefined} /></strong>
                {listing.downPayment && <span className="down-payment">مقدم {formatPrice(listing.downPayment)}</span>}
                <ShareButton title={listing.title} />
              </div>
              <span className="details-purpose">{PURPOSE_LABELS[listing.purpose]} • {TYPE_LABELS[listing.type]}{listing.elite && <b className="details-badge is-elite">Elite</b>}{listing.badge && <b className="details-badge">{listing.badge}</b>}</span>
              <h1>{listing.title}</h1>
              <p><Icon name="pin" /> {view.place} <time dateTime={listing.createdAt}>{timeAgo(listing.createdAt)}</time></p>
              <ul className="spec-tiles">
                {specs.map((spec) => (
                  <li key={spec.icon}><Icon name={spec.icon} /><strong>{spec.value}</strong><small>{spec.label}</small></li>
                ))}
              </ul>
            </header>
            <section className="panel">
              <h2>التفاصيل</h2>
              <dl className="details-table">
                {details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>
            </section>
            <section className="panel">
              <h2>الوصف</h2>
              <p className="whitespace-pre-line">{listing.description}</p>
            </section>
            {amenities.length > 0 && (
              <section className="panel">
                <h2>مميزات المكان</h2>
                <ul className="amenities">{amenities.map((item) => <li key={item}>{item}</li>)}</ul>
              </section>
            )}
            {view.houseRules.length > 0 && (
              <section className="panel">
                <h2>قواعد البيت</h2>
                <ul className="stay-rules">{view.houseRules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
              </section>
            )}
            {view.cleaningRules.length > 0 && (
              <section className="panel">
                <h2>لوائح التنظيف</h2>
                <ul className="stay-rules">{view.cleaningRules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
              </section>
            )}
            {services.length > 0 && (
              <section className="panel">
                <h2>الخدمات</h2>
                <ul className="services">
                  {services.map((s) => (
                    <li key={s.name}>
                      <span>{s.name}</span>
                      <b className={s.price ? "" : "is-free"}>{s.price ? formatPrice(s.price) : "مجانية"}</b>
                    </li>
                  ))}
                </ul>
                <p className="muted-note">الخدمات المدفوعة بتتحاسب مع صاحب الوحدة بشكل منفصل عن إجمالي الحجز.</p>
              </section>
            )}
            {rent && (
              <section className="panel">
                <h2>الأسعار</h2>
                <table className="price-table">
                  <tbody>
                    <tr><th>سعر الليلة (أيام الأسبوع)</th><td>{formatPrice(listing.price)}</td></tr>
                    {listing.pricing?.weekend && <tr><th>الويكند (الخميس والجمعة والسبت)</th><td>{formatPrice(listing.pricing.weekend)}</td></tr>}
                    {listing.pricing?.monthly && <tr><th>الإيجار الشهري</th><td>{formatPrice(listing.pricing.monthly)} / الشهر</td></tr>}
                    {listing.pricing?.occasions.map((o) => (
                      <tr key={o.id}><th>{o.name} <small dir="ltr">{o.from} → {o.to}</small></th><td>{formatPrice(o.price)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}
            {rent && terms && (terms.deposit > 0 || terms.insuranceType !== "none" || terms.methods.length > 0 || terms.cancellation) && (
              <section className="panel">
                <h2>الحجز والدفع</h2>
                <dl className="details-table">
                  {terms.deposit > 0 && <div><dt>العربون</dt><dd>{terms.depositType === "percent" ? `${terms.deposit}٪ من الإجمالي` : formatPrice(terms.deposit)}</dd></div>}
                  {terms.deposit > 0 && terms.holdHours > 0 && <div><dt>مهلة دفع العربون</dt><dd>{terms.holdHours} ساعة</dd></div>}
                  {terms.deposit > 0 && <div><dt>الباقي</dt><dd>{new BookingPolicy(listing).balanceText()}</dd></div>}
                  {new BookingPolicy(listing).insurance(listing.price) > 0 && <div><dt>تأمين مسترد</dt><dd>{formatPrice(new BookingPolicy(listing).insurance(listing.price))}</dd></div>}
                  {terms.methods.length > 0 && <div><dt>طرق الدفع</dt><dd>{terms.methods.join("، ")}</dd></div>}
                </dl>
                {terms.cancellation && <p className="policy-note whitespace-pre-line"><strong>شروط الإلغاء:</strong> {terms.cancellation}</p>}
              </section>
            )}
            {rent && policy && (policy.rules.length > 0 || policy.checkInTime || policy.checkOutTime) && (
              <section className="panel">
                <h2>سياسات الإقامة</h2>
                <dl className="details-table">
                  {policy.checkInTime && <div><dt>ميعاد الدخول</dt><dd dir="ltr">{policy.checkInTime}</dd></div>}
                  {policy.checkOutTime && <div><dt>ميعاد الخروج</dt><dd dir="ltr">{policy.checkOutTime}</dd></div>}
                </dl>
                <ul className="stay-rules">{policy.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
              </section>
            )}
            <section className="panel location-row">
              <div>
                <h2>المكان</h2>
                <p><Icon name="pin" /> {view.place}</p>
              </div>
              <a href={map} target="_blank" rel="noopener noreferrer">افتح على الخريطة ↗</a>
            </section>
          </div>

          <aside className="details-side">
            <div className="panel contact-card">
              <div className="host-card">
                <span className="agent-avatar">{host.charAt(0)}</span>
                <p><strong>{host}</strong><small>{sameOwner.length + 1} وحدات معروضة</small></p>
              </div>
              {rent && <Booking listing={listing} referrer={ref} booked={availabilityCalendar.confirmedRanges(listing.id)} initial={stay} />}
              <PhoneButton phone={listing.contactPhone} />
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="whatsapp-button"><WhatsappIcon size={20} /> واتساب</a>
              <p>كود الإعلان {listing.id.slice(0, 8).toUpperCase()}</p>
              <p>ما تدفعش أي مقدم قبل ما تعاين الوحدة وتتأكد من الورق.</p>
            </div>
            <SidePromos />
          </aside>
        </div>
        {sameOwner.length > 0 && (
          <section className="wrap details-similar">
            <SectionTitle title="وحدات تانية من" accent={host} subtitle="من نفس المعلن." />
            <PropertyGrid listings={sameOwner.slice(0, 3)} />
          </section>
        )}
        {similar.length > 0 && (
          <section className="wrap details-similar">
            <SectionTitle title="وحدات" accent="مشابهة" subtitle="ممكن تعجبك برضه." />
            <PropertyGrid listings={similar} />
          </section>
        )}
      </div>
    </SiteShell>
  );
}
