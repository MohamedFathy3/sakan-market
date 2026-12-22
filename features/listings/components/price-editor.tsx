"use client";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useListingMutations } from "../hooks/use-listings";
import { formatPrice } from "@/lib/utils";
import { RENT_PERIOD_LABELS, rentPeriodOf } from "../domain/rent-period";
import { MinMonthsPicker } from "./min-months-picker";
import { pricingSchema, settingsSchema } from "../schemas/listing.schema";
import type { Listing, Pricing } from "../types/listing.types";

const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const num = (value: string) => (value === "" ? undefined : Number(value));

export function PriceEditor({ listing }: { listing: Listing }) {
  const { settings } = useListingMutations();
  const dialog = useRef<HTMLDialogElement>(null);
  const [price, setPrice] = useState(listing.price ? String(listing.price) : "");
  const [pricing, setPricing] = useState<Pricing>(listing.pricing ?? { months: {}, occasions: [] });
  const [message, setMessage] = useState("");
  const rent = listing.purpose === "rent";
  const period = rentPeriodOf(listing);
  const nightly = period === "daily" || period === "both";
  const [commission, setCommission] = useState(String(listing.commission ?? 0));
  const [weekendOn, setWeekendOn] = useState(listing.pricing?.weekend != null);
  const [minMonths, setMinMonths] = useState(listing.minMonths ?? 1);
  const monthly = period === "monthly" || period === "both";

  const change = (next: Partial<Pricing>) => {
    setMessage("");
    setPricing((current) => ({ ...current, ...next }));
  };
  const setMonth = (month: number, key: "week" | "weekend", value: string) =>
    change({ months: { ...pricing.months, [month]: { ...pricing.months[month], [key]: num(value) } } });

  const save = async () => {
    // سعر الشهر بيتحفظ هنا لو "الاتنين" بس، ولو بالشهر بس بيبقى هو السعر الأساسي
    const checked = pricingSchema.safeParse({ ...pricing, monthly: period === "daily" ? undefined : pricing.monthly });
    const rules = settingsSchema.safeParse({ commission: Number(commission) || 0, ...(monthly && { minMonths }) });
    if (!rules.success) return setMessage(rules.error.issues[0].message);
    if (!checked.success || !(Number(price) > 0)) return setMessage("راجع الأرقام: الأسعار لازم تكون أكبر من صفر، والمناسبات محتاجة سعر وتاريخ صحيح.");
    if (period === "both" && !checked.data.monthly) return setMessage("اكتب سعر الشهر كمان، أو غيّر نظام الإيجار لـ «باليوم» من تاب التفاصيل.");
    try {
      await settings.mutateAsync({ id: listing.id, price: Number(price), ...rules.data, ...(rent && { pricing: checked.data }) });
      setMessage("اتحفظ ✓");
    } catch (error) {
      setMessage((error as Error).message);
    }
  };

  const addOccasion = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    if (data.to < data.from) return;
    change({ occasions: [...pricing.occasions, { id: crypto.randomUUID(), name: data.name, from: data.from, to: data.to, price: Number(data.price) }] });
    event.currentTarget.reset();
  };

  return (
    <div className={rent ? "price-grid" : "grid gap-4"}>
      <section className="panel price-main">
        <h2>{rent ? "آخر خطوة: السعر" : "سعر البيع"}</h2>
        {period && <p className="mb-3 text-sm text-muted">نظام الإيجار: <b>{RENT_PERIOD_LABELS[period]}</b>{listing.usage === "commercial" ? " (تجاري)" : listing.furnished === "no" ? " (غير مفروش)" : ""}. بيتغير من تاب التفاصيل.</p>}
        <div className="price-card">
          <input type="number" min="1" className="price-big" value={price} placeholder="اكتب السعر" aria-label={!rent ? "سعر البيع" : nightly ? "سعر الليلة" : "سعر الشهر"} onChange={(e) => { setPrice(e.target.value); setMessage(""); }} />
          <span>جنيه</span>
          <small>{!rent ? "إجمالي سعر الوحدة" : nightly ? "في الليلة، من الأحد للأربعاء" : "في الشهر"}</small>
        </div>

        {period === "monthly" && <MinMonthsPicker value={minMonths} onChange={(n) => { setMinMonths(n); setMessage(""); }} />}

        {nightly && (
          <>
            <div className="price-card is-toggle">
              <label className="switch">
                <span><b>الويكند بسعر تاني</b><small>ليالي الخميس والجمعة والسبت</small></span>
                <input type="checkbox" checked={weekendOn} onChange={(e) => { setWeekendOn(e.target.checked); if (!e.target.checked) change({ weekend: undefined }); }} />
              </label>
              {weekendOn && (
                <label className="field price-inline">سعر ليلة الويكند
                  <span><Input type="number" min="1" value={pricing.weekend ?? ""} placeholder={price} onChange={(e) => change({ weekend: num(e.target.value) })} /> جنيه</span>
                </label>
              )}
            </div>

            {period === "both" && <div className="price-card">
              <input type="number" min="1" className="price-big" value={pricing.monthly ?? ""} placeholder="—" aria-label="سعر الشهر" onChange={(e) => change({ monthly: num(e.target.value) })} />
              <span>جنيه</span>
              <small>في الشهر</small>
            </div>}
            {period === "both" && <MinMonthsPicker value={minMonths} onChange={(n) => { setMinMonths(n); setMessage(""); }} />}
          </>
        )}
      </section>

      <section className="panel">
        <h2>العمولة</h2>
        <label className="field max-w-xs">عمولة المسوق (٪)<Input type="number" min="0" max="50" value={commission} onChange={(e) => { setCommission(e.target.value); setMessage(""); }} /></label>
      </section>

      {nightly && (
        <>
          <section className="panel price-seasons">
            <h2>أسعار المواسم</h2>
            <p className="mb-3 text-sm text-muted">سيب الخانة فاضية لو السعر زي العادي.</p>
            <div className="season-grid">
              <b>الشهر</b><b>أيام الأسبوع</b><b>الويكند</b>
              {MONTHS.map((name, index) => (
                <div key={name} className="contents">
                  <span>{name}</span>
                  <Input type="number" min="1" placeholder="—" aria-label={`${name} أيام الأسبوع`} value={pricing.months[index + 1]?.week ?? ""} onChange={(e) => setMonth(index + 1, "week", e.target.value)} />
                  <Input type="number" min="1" placeholder="—" aria-label={`${name} الويكند`} value={pricing.months[index + 1]?.weekend ?? ""} onChange={(e) => setMonth(index + 1, "weekend", e.target.value)} />
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="flex items-center justify-between gap-3">
              <h2>أسعار المناسبات</h2>
              <Button type="button" variant="outline" onClick={() => dialog.current?.showModal()}>فتح ({pricing.occasions.length})</Button>
            </div>
            <p className="text-sm text-muted">رأس السنة والأعياد: سعر خاص بيتطبق بدل السعر العادي في التواريخ دي.</p>
          </section>
        </>
      )}

      <div className="save-bar">
        <Button onClick={save} disabled={settings.isPending}>حفظ الأسعار</Button>
        <span role="status">{message}</span>
      </div>

      <dialog ref={dialog} className="booking">
        <div className="booking-body">
          <button type="button" className="booking-close" onClick={() => dialog.current?.close()} aria-label="إغلاق">×</button>
          <h2>أسعار المناسبات</h2>
          <p className="booking-city">{listing.title}</p>
          <ul className="occasion-list">
            {pricing.occasions.map((o) => (
              <li key={o.id}>
                <div><strong>{o.name}</strong><small dir="ltr">{o.from} → {o.to}</small><small>{formatPrice(o.price)} / الليلة</small></div>
                <button type="button" aria-label={`امسح ${o.name}`} onClick={() => change({ occasions: pricing.occasions.filter((x) => x.id !== o.id) })}>×</button>
              </li>
            ))}
          </ul>
          <form className="grid grid-cols-2 gap-3" onSubmit={addOccasion}>
            <label className="field">المناسبة<Input name="name" required minLength={2} placeholder="رأس السنة" /></label>
            <label className="field">السعر لليلة<Input name="price" type="number" min="1" required /></label>
            <label className="field">من<Input name="from" type="date" required /></label>
            <label className="field">إلى<Input name="to" type="date" required /></label>
            <Button className="col-span-2" variant="outline">+ إضافة</Button>
          </form>
          <Button className="mt-3 w-full" onClick={async () => { await save(); dialog.current?.close(); }}>حفظ</Button>
        </div>
      </dialog>
    </div>
  );
}
