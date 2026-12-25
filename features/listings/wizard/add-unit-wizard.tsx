"use client";
import { isCreateOnly } from "@/features/auth/domain/roles";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import { useLocations } from "@/features/locations/hooks";
import { locationChoices } from "@/features/locations/domain/location-choices";
import { useUnitOptions } from "@/features/unit-options/hooks";
import { uploadService } from "@/features/uploads/services/upload.service";
import { ApiError } from "@/lib/api-client";
import { formatNumber } from "@/lib/number-format";
import { matchesSearch, normalize } from "@/lib/text";
import { formatPrice } from "@/lib/utils";
import { generateUnitCode, cleanUnitCode } from "../domain/unit-code";
import { useListingMutations, useMyListings } from "../hooks/use-listings";
import { MinMonthsPicker } from "../components/min-months-picker";
import { DETAIL_LABELS, TYPE_LABELS, typesFor, type Listing } from "../types/listing.types";
import { Chip, Counter, Icon, Section, Tip } from "./wizard-ui";
import {
  blankDraft, clearDraft, copyDto, looksLike, sameName, missing, PREV, placeOfListing, photosOf, readDraft, rentPeriod, saveDraft, STEP_OF, STEP_TITLE,
  toCreateDto, toNumber, toPricing, type Draft, type Place, type Screen,
} from "./wizard-state";

const RULE_CHIPS = ["ممنوع التدخين", "ممنوع الحفلات", "عائلات بس", "مسموح بالحيوانات الأليفة", "ممنوع الزيارات"];

// إضافة وحدة في ٦ خطوات قصيرة، أو نسخ وحدة في خطوتين. المكتوب بيتحفظ على الجهاز لحد ما تنزل
export function AddUnitWizard() {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.id ?? "guest";
  const locations = useLocations().query.data ?? [];
  const { query: unitOptionsQuery, create: createUnitOption } = useUnitOptions();
  const unitOptions = unitOptionsQuery.data ?? [];
  // السيلز بيضيف بس: مفيش نسخ من وحدات غيره ولا تعديل بعد الحفظ
  const createOnly = isCreateOnly(user?.role);
  const myListings = useMyListings().data ?? [];
  const mine = createOnly ? [] : myListings;
  const { create, settings } = useListingMutations();

  const [d, setD] = useState<Draft>(() => blankDraft(""));
  const [why, setWhy] = useState("");
  const [optionError, setOptionError] = useState("");
  const [customService, setCustomService] = useState("");
  const [customServicePrice, setCustomServicePrice] = useState("");
  const [customServiceFree, setCustomServiceFree] = useState(true);
  const [customRule, setCustomRule] = useState("");
  const [saved, setSaved] = useState<{ listing: Listing; warn?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [resume, setResume] = useState<ReturnType<typeof readDraft>>(null);
  const [lostPhotos, setLostPhotos] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => { setD((x) => (x.code ? x : { ...x, code: generateUnitCode() })); setResume(readDraft(userId)); }, [userId]);
  useEffect(() => { saveDraft(userId, d); }, [userId, d]);

  const set = (patch: Partial<Draft>) => { setWhy(""); setD((x) => ({ ...x, ...patch })); };
  const go = (screen: Screen) => { setWhy(""); setD((x) => ({ ...x, screen })); top.current?.scrollIntoView({ block: "start" }); window.scrollTo({ top: 0 }); };
  const next = (screen: Screen) => { const m = missing(d); if (m) return setWhy(m); go(screen); };
  const back = () => go(PREV[d.screen] ?? "intro");
  const exit = () => {
    if (d.photos.length && d.screen !== "done" && !window.confirm("الصور اللي ضفتها مش هتتحفظ. تخرج؟")) return;
    router.push(createOnly ? "/dashboard/links" : "/dashboard/listings");
  };

  // ── الأماكن: كل الأماكن من المدينة ولتحت جوه المحافظة، ووحداتك الأول ──
  const choices = useMemo(() => locationChoices(locations), [locations]);
  // كل الأماكن من غير ما يختار المحافظة الأول، وأماكن وحداتك فوق
  const placesIn = choices.map((c): Place & { own: number; key: string } => {
    const v = c.values as Record<string, string>;
    const place = { governorate: v.governorate ?? "", city: v.city ?? "", zone: v.zone ?? "", village: v.village ?? "", phase: v.phase ?? "", label: c.label, hint: (c.hint ?? "").split(" • ").slice(1).join(" • ") };
    const own = mine.filter((l) => (!l.governorate || l.governorate === place.governorate) && placeOfListing(l) === c.label).length;
    return { ...place, own, key: c.key };
  }).sort((a, b) => b.own - a.own);
  const placeResults = (d.placeQuery.trim() ? placesIn.filter((p) => matchesSearch(d.placeQuery, [p.label, p.hint])) : placesIn).slice(0, d.placeQuery.trim() ? 8 : 6);
  // المدن اللي المكان الجديد ممكن يبقى جواها، ومعاها محافظتها
  const citiesIn = [...new Map(placesIn.map((p) => [p.city, p.governorate])).entries()]
    .map(([city, governorate]) => ({ city, governorate, own: mine.filter((l) => l.city === city).length }))
    .sort((a, b) => b.own - a.own);

  // ── الصور ──
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    event.target.value = "";
    setUploading(true);
    setWhy("");
    const added: string[] = [];
    try {
      for (const file of files) added.push((await uploadService.upload(file)).url);
    } catch (failure) {
      setWhy(failure instanceof ApiError ? failure.message : "حصلت مشكلة في رفع الصور");
    } finally {
      if (added.length) setD((x) => ({ ...x, photos: [...x.photos, ...added] }));
      setUploading(false);
      setLostPhotos(false);
    }
  };

  // ── النشر ──
  const publish = async () => {
    const m = missing(d);
    if (m) return setWhy(m);
    // المسودة ما بتحفظش الصور: لو رجع من مسودة ومن غير صور، يرجع لخطوة الصور
    if (!d.photos.length) { go("photos"); setLostPhotos(true); return; }
    setBusy(true);
    try {
      const listing = await create.mutateAsync(toCreateDto(d));
      let warn = "";
      const pricing = toPricing(d);
      const minMonths = rentPeriod(d) && rentPeriod(d) !== "daily" && d.minMonths > 1 ? d.minMonths : undefined;
      if (pricing || minMonths) await settings.mutateAsync({ id: listing.id, ...(pricing && { pricing }), ...(minMonths && { minMonths }) }).catch(() => { warn = "الوحدة اتحفظت، بس سعر الويكند أو الشهري أو أقل مدة ما اتحفظوش. ضيفهم من تاب الأسعار."; });
      clearDraft(userId);
      setSaved({ listing, warn });
      go("done");
    } catch (error) {
      setWhy((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const publishCopy = async () => {
    const from = mine.find((l) => l.id === d.copyFrom);
    const m = missing(d);
    if (!from || m) return setWhy(m || "اختار الوحدة اللي هتنسخ منها");
    setBusy(true);
    try {
      const listing = await create.mutateAsync(copyDto(from, d));
      let warn = "";
      const extra = { pricing: from.pricing, terms: from.terms, rules: from.rules, stay: from.stay, expenses: from.expenses, excluded: from.excluded, minNights: from.minNights, minMonths: from.minMonths };
      if (Object.values(extra).some(Boolean)) await settings.mutateAsync({ id: listing.id, ...extra }).catch(() => { warn = "الوحدة اتنسخت، بس إعدادات الحجز ما اتنقلتش. ظبطها من إعدادات الحجز."; });
      setSaved({ listing, warn });
      go("done");
    } catch (error) {
      setWhy((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const startFresh = () => { clearDraft(userId); setResume(null); setLostPhotos(false); setD({ ...blankDraft(generateUnitCode()), screen: "name" }); };
  const resumeDraft = () => { if (!resume) return; setLostPhotos(resume.hadPhotos); setD({ ...resume, photos: [], screen: resume.screen === "placenew" ? "where" : resume.screen }); setResume(null); };

  // ── أجزاء مشتركة ──
  const step = STEP_OF[d.screen];
  const copying = d.screen === "cpick" || d.screen === "cphotos";
  const total = copying ? 2 : 6;
  const header = (
    <div className="aw-top">
      <button type="button" className="aw-ib" aria-label="خروج، اللي كتبته اتحفظ" onClick={exit}><Icon name="x" /></button>
      {step && !copying && <span className="aw-saved"><Icon name="check" size={14} />بيتحفظ لوحده</span>}
    </div>
  );
  const progress = step && (
    <div className="aw-prog">
      <div className="aw-bars" aria-hidden>{Array.from({ length: total }, (_, i) => <i key={i} className={i < step ? "on" : ""} />)}</div>
      <div className="aw-prog-t">{copying ? `نسخ وحدة، الخطوة ${formatNumber(step)} من ${formatNumber(2)}` : `الخطوة ${formatNumber(step)} من ${formatNumber(6)}، ${STEP_TITLE[d.screen]}`}</div>
    </div>
  );
  const foot = (onNext: () => void, label = "التالي", extra?: React.ReactNode) => {
    const ok = !missing(d) && !busy && !uploading;
    return (
      <div className="aw-foot">
        <button type="button" className="aw-back" onClick={back}>رجوع</button>
        {extra}
        <button type="button" className="aw-next" aria-disabled={!ok} onClick={ok ? onNext : () => setWhy(missing(d) || (uploading ? "استنى الصور تخلص رفع" : ""))}>{busy ? "بيتحفظ..." : label}</button>
      </div>
    );
  };
  const whyLine = why && <p role="alert" className="aw-why">{why}</p>;

  // ── الشاشات ──
  let body: React.ReactNode;
  if (d.screen === "intro") {
    body = (
      <>
        <div className="aw-top"><button type="button" className="aw-ib" aria-label="خروج" onClick={exit}><Icon name="x" /></button></div>
        <div className="aw-body">
          <div className="aw-h"><h1>يلا نضيف وحدة جديدة</h1><p>٦ خطوات قصيرة وتنزل على الموقع. اللي بتكتبه بيتحفظ لوحده، فتقدر توقف وتكمّل بعدين.</p></div>
          {resume && (
            <button type="button" className="aw-card warm" onClick={resumeDraft}>
              <span className="ic"><Icon name="pen" size={22} /></span>
              <span className="b"><b>كمّل الوحدة اللي بدأتها</b><span>{resume.name ? `«${resume.name}»، وقفت عندها قبل كده` : "وقفت عندها قبل كده"}</span></span>
            </button>
          )}
          {mine.length > 0 && (
            <button type="button" className="aw-card" onClick={() => set({ ...blankDraft(generateUnitCode()), screen: "cpick" })}>
              <span className="ic"><Icon name="copy" size={22} /></span>
              <span className="b"><b>عندك وحدة شبهها؟ انسخها</b><span>خطوتين بس: الاسم والصور. الباقي بيتنقل زي ما هو.</span></span>
            </button>
          )}
        </div>
        <div className="aw-foot one"><button type="button" className="aw-next" onClick={startFresh}>{resume ? "ابدأ وحدة جديدة" : "يلا نبدأ"}</button></div>
      </>
    );
  } else if (d.screen === "name") {
    body = (
      <>
        {header}{progress}
        <div className="aw-body">
          <div className="aw-h"><h1>سمّي الوحدة</h1><p>ده أول حاجة العميل بيقراها. ولو وقفت وكمّلت بعدين، هتلاقيها بالاسم ده.</p></div>
          <label className="aw-fld">
            <span className="l">اسم الوحدة</span>
            <input className="aw-in big" autoFocus maxLength={120} value={d.name} placeholder="مثال: شاليه غرفتين فيو بحر في مراسي" onChange={(e) => set({ name: e.target.value })}
              onKeyDown={(e) => { if (e.key === "Enter") next("where"); }} />
            <span className="aw-row"><small>اسم قصير بيقول هي إيه وفين.</small><small className="num">{formatNumber(d.name.length)} / {formatNumber(120)}</small></span>
          </label>
          {d.codeOpen ? (
            <label className="aw-fld">
              <span className="l">الكود</span>
              <input className="aw-in code" dir="ltr" maxLength={20} value={d.code} onChange={(e) => set({ code: cleanUnitCode(e.target.value) })} />
              <small>اتعمل لوحده. غيّره لو عندك كود بتاعك.</small>
            </label>
          ) : (
            <div className="aw-code"><span>الكود: <b dir="ltr">{d.code}</b><span className="m">، اتعمل لوحده</span></span><button type="button" className="aw-link" onClick={() => set({ codeOpen: true })}>غيّر</button></div>
          )}
          {whyLine}
        </div>
        {foot(() => go("where"))}
      </>
    );
  } else if (d.screen === "where") {
    body = (
      <>
        {header}{progress}
        <div className="aw-body">
          <div className="aw-h"><h1>الوحدة فين؟</h1></div>
          {(
            <Section label="القرية أو الكمبوند أو المنطقة" hint="اختار مكان واحد. الوحدات اللي في نفس المكان بتتجمّع مع بعض على الموقع.">
              {d.place ? (
                <div className="aw-picked"><Icon name="pin" size={22} /><span className="b"><b>{d.place.label}</b><span>{d.place.hint}</span></span><button type="button" className="aw-link" onClick={() => set({ place: null })}>غيّر</button></div>
              ) : (
                <>
                  <label className="aw-search"><Icon name="search" /><input type="search" autoFocus maxLength={40} value={d.placeQuery} placeholder="اكتب اسم القرية أو المنطقة" aria-label="اكتب اسم القرية أو المنطقة" onChange={(e) => set({ placeQuery: e.target.value })} /></label>
                  <div className="aw-list">
                    <div className="hd">{d.placeQuery.trim() ? (placeResults.length ? "النتايج" : "مفيش مكان بالاسم ده") : "أماكن وحداتك والأماكن المتاحة"}</div>
                    {placeResults.map((p) => (
                      <button key={p.key} type="button" className="aw-li" onClick={() => set({ place: p, gov: p.governorate, placeQuery: "" })}>
                        <Icon name="pin" size={18} /><span className="b"><b>{p.label}</b><span>{p.hint}</span></span>
                        {p.own > 0 && <span className="own">{p.own === 1 ? "وحدة من وحداتك" : `${formatNumber(p.own)} من وحداتك`}</span>}
                      </button>
                    ))}
                    {citiesIn.length > 0 && !placeResults.some((p) => sameName(p.label, d.placeQuery)) && (
                      <button type="button" className="aw-li add" onClick={() => set({ screen: "placenew", newPlace: d.placeQuery.trim(), newCity: citiesIn.length === 1 ? citiesIn[0].city : "" })}>
                        <Icon name="plus" size={18} />{d.placeQuery.trim() ? `ضيف «${d.placeQuery.trim()}» كمكان جديد` : "مش لاقي المكان؟ ضيفه"}
                      </button>
                    )}
                  </div>
                </>
              )}
            </Section>
          )}
          {whyLine}
        </div>
        {foot(() => go("photos"))}
      </>
    );
  } else if (d.screen === "placenew") {
    const similar = placesIn.find((p) => looksLike(d.newPlace, p.label));
    const ok = d.newPlace.trim().length >= 2 && !!d.newCity;
    const addPlace = () => {
      if (!ok) return setWhy(d.newPlace.trim().length < 2 ? "اكتب اسم المكان" : "اختار المدينة اللي المكان جواها");
      const name = d.newPlace.trim().slice(0, 60);
      const gov = citiesIn.find((c) => c.city === d.newCity)?.governorate ?? "";
      set({ screen: "where", placeQuery: "", gov, place: { governorate: gov, city: d.newCity, zone: "", village: name, phase: "", label: name, hint: `${d.newCity} ← ${gov} • مكان جديد` } });
    };
    body = (
      <>
        <div className="aw-top"><button type="button" className="aw-ib" aria-label="رجوع" onClick={back}><Icon name="x" /></button><span className="aw-crumb">مكان جديد</span></div>
        <div className="aw-body">
          <div className="aw-h"><h1>مكان جديد</h1></div>
          <label className="aw-fld"><span className="l">اسم القرية أو الكمبوند أو المنطقة</span>
            <input className="aw-in" autoFocus maxLength={60} value={d.newPlace} placeholder="مثال: لافيستا باي" onChange={(e) => set({ newPlace: e.target.value })} onKeyDown={(e) => { if (e.key === "Enter") addPlace(); }} />
          </label>
          {similar && (
            <div className="aw-maybe"><b>يمكن تقصد مكان موجود؟</b>
              <button type="button" className="aw-li" onClick={() => set({ screen: "where", place: similar, gov: similar.governorate, placeQuery: "" })}><Icon name="pin" size={18} /><span className="b"><b>{similar.label}</b><span>{similar.hint}</span></span><span className="aw-link">ده هو</span></button>
              <small>كده الوحدة بتتجمّع مع الوحدات اللي في نفس المكان بدل ما يبقى ليه اسمين.</small>
            </div>
          )}
          <Section label="المدينه" hint={d.newPlace.trim() ? `بيظهر كده: «${d.newPlace.trim()}، ${d.newCity || "…"}»` : undefined}>
            <div className="aw-chips">{citiesIn.map((c) => <Chip key={c.city} on={d.newCity === c.city} title={c.governorate} onClick={() => set({ newCity: c.city })}>{c.city}</Chip>)}</div>
          </Section>
          <p className="aw-muted">المكان الجديد بيتراجع مع الوحدة قبل ما تنزل على الموقع.</p>
          {whyLine}
        </div>
        <div className="aw-foot one"><button type="button" className="aw-next" aria-disabled={!ok} onClick={addPlace}>ضيف المكان</button></div>
      </>
    );
  } else if (d.screen === "photos" || d.screen === "cphotos") {
    const n = d.photos.length, left = Math.max(0, 5 - n);
    const copy = d.screen === "cphotos";
    body = (
      <>
        {header}{progress}
        <div className="aw-body">
          <div className="aw-h"><h1>{copy ? "صور الوحدة الجديدة" : "ضيف صور الوحدة"}</h1><p>{copy ? "كل وحدة ليها صورها. صورة واحدة على الأقل، وأول صورة هي الغلاف." : "صورة واحدة على الأقل. أول صورة هي الغلاف، ودوس «خليها الغلاف» على أي صورة تانية."}</p></div>
          {lostPhotos && !n && <Tip>الصور ما بتتحفظش في المسودة، ضيفها تاني.</Tip>}
          <label className="aw-addph"><Icon name="upload" size={22} />{uploading ? "بيرفع..." : "ضيف صور"}<input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden disabled={uploading} onChange={upload} /></label>
          <Tip kind={left ? "warn" : "ok"}>{n === 0 ? "لازم صورة واحدة على الأقل عشان الوحدة تنزل على الموقع." : left ? `ضيف ${left === 1 ? "صورة كمان" : left === 2 ? "صورتين كمان" : `${formatNumber(left)} صور كمان`} لو تقدر. الوحدات اللي فيها ٥ صور أو أكتر بتتشاف أكتر.` : `تمام، ${formatNumber(n)} صور. العميل هيشوف الوحدة كويس.`}</Tip>
          {n > 0 && (
            <div className="aw-phs">
              {d.photos.map((src, i) => (
                <figure key={src + i}>
                  <img src={src} alt={`صورة ${i + 1} من ${n}`} />
                  {i === 0 ? <span className="cv">الغلاف</span> : <button type="button" className="mk" onClick={() => set({ photos: [src, ...d.photos.filter((_, j) => j !== i)] })}>خليها الغلاف</button>}
                  <button type="button" className="rm" aria-label={`امسح الصورة ${i + 1}`} onClick={() => set({ photos: d.photos.filter((_, j) => j !== i) })}><Icon name="x" size={14} /></button>
                </figure>
              ))}
            </div>
          )}
          {whyLine}
        </div>
        {copy ? foot(publishCopy, busy ? "بيتحفظ..." : "اعرضها على الموقع") : foot(() => go("unit"))}
      </>
    );
  } else if (d.screen === "unit") {
    const sale = d.purpose === "sale";
    const commercial = d.usage === "commercial";
    // غير المفروش والتجاري بالشهر بس
    const unfurnished = d.furnished === "no" || d.usage === "commercial";
    const onlyMonthly = d.usage === "commercial" ? "الإيجار التجاري بالشهر بس" : "غير المفروش بالشهر بس";
    body = (
      <>
        {header}{progress}
        <div className="aw-body">
          <div className="aw-h"><h1>احكيلنا عن الوحدة</h1></div>
          <Section label="للإيجار ولا للبيع؟">
            <div className="aw-seg">{([["rent", "للإيجار"], ["sale", "للبيع"]] as const).map(([v, l]) => <button key={v} type="button" className={d.purpose === v ? "on" : ""} aria-pressed={d.purpose === v} onClick={() => set({ purpose: v })}>{l}</button>)}</div>
          </Section>
          <Section label="استخدام العقار">
            <div className="aw-seg">{([["residential", "سكني"], ["commercial", "تجاري"]] as const).map(([v, l]) => <button key={v} type="button" className={d.usage === v ? "on" : ""} aria-pressed={d.usage === v} onClick={() => set({ usage: v, ...(d.type && !typesFor(v).includes(d.type) ? { type: "" } : {}), ...(v === "commercial" ? { monthly: true, nightly: false, guests: 0 } : {}) })}>{l}</button>)}</div>
          </Section>
          <Section label="مفروشة؟">
            <div className="aw-seg">{([["yes", "مفروش"], ["no", "غير مفروش"]] as const).map(([v, l]) => <button key={v} type="button" className={d.furnished === v ? "on" : ""} aria-pressed={d.furnished === v} onClick={() => set({ furnished: v, ...(v === "no" ? { monthly: true, nightly: false } : {}) })}>{l}</button>)}</div>
          </Section>
          {!sale && (
            <Section label="بتأجرها إزاي؟" hint={unfurnished ? onlyMonthly : "واحدة أو الاتنين"}>
              <div className="aw-chips">
                {!unfurnished && <Chip on={d.nightly} onClick={() => (d.nightly && !d.monthly ? setWhy("لازم تفضل واحدة: بالليلة أو بالشهر") : set({ nightly: !d.nightly }))}>بالليلة</Chip>}
                <Chip on={unfurnished || d.monthly} onClick={() => (unfurnished ? setWhy(onlyMonthly) : d.monthly && !d.nightly ? setWhy("لازم تفضل واحدة: بالليلة أو بالشهر") : set({ monthly: !d.monthly }))}>بالشهر</Chip>
              </div>
            </Section>
          )}
          <Section label="نوعها">
            <div className="aw-chips">{typesFor(d.usage).map((t) => <Chip key={t} icon={t} on={d.type === t} onClick={() => set({ type: d.type === t ? "" : t })}>{TYPE_LABELS[t]}</Chip>)}</div>
          </Section>
          <Section label={sale || commercial ? "المساحة والغرف" : "بتاخد كام فرد؟"}>
            <div className="aw-counters">
              {!sale && !commercial && <Counter label="أقصى عدد أفراد" hint="اللي يقدروا يباتوا في الوحدة" value={d.guests} max={100} onChange={(guests) => set({ guests })} />}
              <Counter label={commercial ? "الغرف أو المكاتب" : "غرف النوم"} hint={commercial ? "لو مساحة مفتوحة سيبها" : "من غير الصالة"} value={d.rooms} onChange={(rooms) => set({ rooms })} />
              <Counter label="الحمامات" hint={commercial ? "لو مفيش سيبها" : undefined} value={d.baths} max={30} onChange={(baths) => set({ baths })} />
              <Counter label="الجراجات" hint="لو مفيش سيبها" value={d.garages} max={20} onChange={(garages) => set({ garages })} />
              <label className="aw-counter"><span><b>المساحة</b><small>بالمتر المربع</small></span><span className="aw-area"><input inputMode="numeric" dir="ltr" maxLength={6} value={d.area} placeholder="0" aria-label="المساحة بالمتر" onChange={(e) => set({ area: e.target.value })} />م²</span></label>
            </div>
          </Section>
          {sale && (["ownership", "completion", "finishing", "payment"] as const).map((k) => (
            <Section key={k} label={DETAIL_LABELS[k].label} hint="اختياري">
              <div className="aw-chips">{Object.entries(DETAIL_LABELS[k].values).map(([v, l]) => <Chip key={v} on={d[k] === v} onClick={() => set({ [k]: d[k] === v ? "" : v } as Partial<Draft>)}>{l}</Chip>)}</div>
            </Section>
          ))}
          {whyLine}
        </div>
        {foot(() => go("feat"))}
      </>
    );
  } else if (d.screen === "feat") {
    const amenities = unitOptions.filter((o) => o.active && o.type === "amenity").map((o) => o.name);
    const services = unitOptions.filter((o) => o.active && o.type === "service").map((o) => ({ value: o.price ? `${o.name} | ${o.price}` : o.name, label: o.name, price: o.price }));
    const rules = [...new Set([...RULE_CHIPS, ...unitOptions.filter((o) => o.active && o.type === "houseRule").map((o) => o.name)])];
    const custom = d.amenities.filter((a) => !amenities.some((x) => normalize(x) === normalize(a)));
    const toggle = (k: "amenities" | "services" | "rules", v: string) => set({ [k]: d[k].includes(v) ? d[k].filter((x) => x !== v) : [...d[k], v] } as Partial<Draft>);
    const commercial = d.usage === "commercial";
    const picked = d.amenities.length + (commercial ? 0 : d.services.length + d.rules.length);
    const addCustom = (input: HTMLInputElement) => {
      const v = input.value.replace(/[,،]/g, "").trim().slice(0, 40);
      if (v && !d.amenities.some((a) => normalize(a) === normalize(v))) set({ amenities: [...d.amenities, v] });
      input.value = "";
    };
    const addService = async () => {
      const name = customService.trim();
      if (!name) return;
      setOptionError("");
      try {
        const option = await createUnitOption.mutateAsync({
          type: "service",
          name,
          free: customServiceFree,
          price: customServiceFree ? undefined : Number(customServicePrice),
        });
        const value = option.price ? `${option.name} | ${option.price}` : option.name;
        setWhy("");
        setD((current) => ({ ...current, services: current.services.includes(value) ? current.services : [...current.services, value] }));
        setCustomService("");
        setCustomServicePrice("");
        setCustomServiceFree(true);
      } catch (error) {
        setOptionError(error instanceof Error ? error.message : "تعذر إضافة الخدمة");
      }
    };
    const addRule = async () => {
      const name = customRule.trim();
      if (!name) return;
      setOptionError("");
      try {
        const option = await createUnitOption.mutateAsync({ type: "houseRule", name });
        setWhy("");
        setD((current) => ({ ...current, rules: current.rules.includes(option.name) ? current.rules : [...current.rules, option.name] }));
        setCustomRule("");
      } catch (error) {
        setOptionError(error instanceof Error ? error.message : "تعذر إضافة القاعدة");
      }
    };
    body = (
      <>
        {header}{progress}
        <div className="aw-body">
          <div className="aw-h"><h1>إيه اللي في الوحدة؟</h1><p>اختار اللي موجود بس. العملاء بيدوّروا بالحاجات دي على الموقع.</p></div>
          {amenities.length > 0 && <Section label="المميزات"><div className="aw-chips">{amenities.map((a) => <Chip key={a} on={d.amenities.includes(a)} onClick={() => toggle("amenities", a)}>{a}</Chip>)}</div></Section>}
          {!commercial && <Section label="الخدمات" hint="اللي بسعر بيتحسب على العميل لو طلبها">
            {services.length > 0 && <div className="aw-chips">{services.map((s) => <Chip key={s.value} on={d.services.includes(s.value)} onClick={() => toggle("services", s.value)}>{s.label}{s.price ? ` • ${formatPrice(s.price)}` : " • من غير رسوم"}</Chip>)}</div>}
            <div className="aw-addrow flex-wrap">
              <input className="aw-in min-w-0 flex-1" maxLength={100} value={customService} placeholder="اكتب خدمة جديدة" onChange={(e) => setCustomService(e.target.value)} />
              {!customServiceFree && <input className="aw-in min-w-0 flex-1" inputMode="numeric" dir="ltr" value={customServicePrice} placeholder="السعر بالجنيه" aria-label="سعر الخدمة بالجنيه" onChange={(e) => setCustomServicePrice(e.target.value.replace(/[^\d]/g, ""))} />}
              <button type="button" className={`aw-sec-btn ${customServiceFree ? "on" : ""}`} aria-pressed={customServiceFree} onClick={() => setCustomServiceFree((free) => !free)}>{customServiceFree ? "من غير رسوم" : "بسعر"}</button>
              <button type="button" className="aw-sec-btn" disabled={createUnitOption.isPending} onClick={addService}>{createUnitOption.isPending ? "لحظة..." : "ضيف"}</button>
            </div>
          </Section>}
          {!commercial && <Section label="القواعد">
            <div className="aw-chips">{rules.map((r) => <Chip key={r} on={d.rules.includes(r)} onClick={() => toggle("rules", r)}>{r}</Chip>)}</div>
            <div className="aw-addrow flex-wrap">
              <input className="aw-in min-w-0 flex-1" maxLength={100} value={customRule} placeholder="اكتب قاعدة جديدة" onChange={(e) => setCustomRule(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void addRule(); } }} />
              <button type="button" className="aw-sec-btn" disabled={createUnitOption.isPending} onClick={() => void addRule()}>{createUnitOption.isPending ? "لحظة..." : "ضيف"}</button>
            </div>
          </Section>}
          {optionError && <p role="alert" className="text-sm text-destructive">{optionError}</p>}
          <Section label="حاجة تانية مميزة؟">
            {custom.length > 0 && <div className="aw-chips">{custom.map((c) => <span key={c} className="aw-chip on x"><bdi>{c}</bdi><button type="button" aria-label={`شيل ${c}`} onClick={() => toggle("amenities", c)}><Icon name="x" size={14} /></button></span>)}</div>}
            <div className="aw-addrow">
              <input className="aw-in" maxLength={40} placeholder="مثال: جاكوزي، بلايستيشن" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustom(e.currentTarget); } }} />
              <button type="button" className="aw-sec-btn" onClick={(e) => addCustom(e.currentTarget.previousElementSibling as HTMLInputElement)}>ضيف</button>
            </div>
          </Section>
          <Section label={<>الوصف <span className="aw-muted">(اختياري)</span></>}>
            <textarea className="aw-in aw-ta" rows={4} maxLength={3000} value={d.description} placeholder={commercial ? "مثال: محل على شارع رئيسي، واجهة ٦ متر، قريب من المول والجراج." : "مثال: شاليه دور أرضي بجنينة خاصة، ٣ دقايق مشي من البحر، والقرية فيها بيسين وأمن ٢٤ ساعة."} onChange={(e) => set({ description: e.target.value })} />
            <span className="aw-row"><small>لو سبته فاضي هنكتب وصف بسيط، وتقدر تعدّله بعدين.</small><small className="num">{formatNumber(d.description.length)} / {formatNumber(3000)}</small></span>
          </Section>
          {whyLine}
        </div>
        {foot(() => go("price"), "التالي", picked > 0 && <span className="aw-count">اخترت {formatNumber(picked)}</span>)}
      </>
    );
  } else if (d.screen === "price") {
    const sale = d.purpose === "sale";
    const period = rentPeriod(d);
    const box = (k: "price" | "monthlyPrice" | "downPayment", aria: string, per: string) => (
      <div className="aw-pricebox">
        <div className="r"><input className="aw-pin" inputMode="numeric" dir="ltr" maxLength={11} placeholder="0" aria-label={aria} value={d[k]} onChange={(e) => set({ [k]: e.target.value } as Partial<Draft>)} /><span>جنيه</span></div>
        <small>{per}</small>
      </div>
    );
    body = (
      <>
        {header}{progress}
        <div className="aw-body">
          <div className="aw-h"><h1>آخر خطوة: السعر</h1></div>
          {sale ? (
            <>
              {box("price", "سعر البيع", "سعر البيع الإجمالي")}
              {d.payment && d.payment !== "cash" && box("downPayment", "المقدم", "المقدم (اختياري)")}
            </>
          ) : (
            <>
              {period !== "monthly" && box("price", "سعر الليلة", d.weekendOn ? "في الليلة، من الأحد للأربعاء" : "في الليلة، كل أيام الأسبوع")}
              {period !== "monthly" && (
                <div className="aw-switchcard">
                  <button type="button" role="switch" aria-checked={d.weekendOn} className={`setting-switch ${d.weekendOn ? "is-on" : ""}`} onClick={() => set({ weekendOn: !d.weekendOn })}>
                    <span className="setting-switch-track" aria-hidden><span /></span>
                    <span><strong>الويكند بسعر تاني</strong><small>{d.weekendOn ? "ليالي الخميس والجمعة والسبت" : "مقفول: الويكند بنفس سعر الليلة"}</small></span>
                  </button>
                  {d.weekendOn && <label className="aw-werow"><span>سعر ليلة الويكند</span><input className="aw-in" inputMode="numeric" dir="ltr" maxLength={11} value={d.weekend} onChange={(e) => set({ weekend: e.target.value })} /><span className="aw-muted">جنيه</span></label>}
                </div>
              )}
              {period !== "daily" && box("monthlyPrice", "الإيجار في الشهر", "في الشهر")}
              {period !== "daily" && <MinMonthsPicker value={d.minMonths} onChange={(minMonths) => set({ minMonths })} />}
              {period === "both" && <small className="aw-muted">الوحدة هتظهر بالليلة وبالشهر، والعميل يختار.</small>}
            </>
          )}
          <p className="aw-muted">الأسعار حسب الموسم والمناسبات تقدر تضيفها بعدين من تاب الأسعار.</p>
          {whyLine}
        </div>
        {foot(publish, busy ? "بيتحفظ..." : "اعرضها على الموقع")}
      </>
    );
  } else if (d.screen === "cpick") {
    const q = d.copyQuery.trim();
    const hits = mine.filter((l) => !q || matchesSearch(q, [l.title, l.code]));
    const picked = mine.find((l) => l.id === d.copyFrom);
    const list = q ? hits.slice(0, 30) : [picked, ...hits.filter((l) => l.id !== d.copyFrom)].filter((l): l is Listing => !!l).slice(0, 3);
    body = (
      <>
        {header}{progress}
        <div className="aw-body">
          <div className="aw-h"><h1>انسخ من أنهي وحدة؟</h1><p>المكان والسعة والمميزات والسعر والوصف وإعدادات الحجز بيتنقلوا زي ما هم.</p></div>
          <label className="aw-search"><Icon name="search" /><input type="search" value={d.copyQuery} placeholder="دوّر بالاسم أو الكود" aria-label="دوّر بالاسم أو الكود" onChange={(e) => set({ copyQuery: e.target.value })} /></label>
          <div className="aw-units" role="radiogroup" aria-label="الوحدة اللي هتنسخ منها">
            {list.map((l) => {
              const img = photosOf(l)[0];
              return (
                <button key={l.id} type="button" role="radio" aria-checked={d.copyFrom === l.id} className={`aw-unit ${d.copyFrom === l.id ? "on" : ""}`} onClick={() => set({ copyFrom: l.id, name: l.title, code: generateUnitCode() })}>
                  {img ? <img src={img} alt="" loading="lazy" /> : <span className="noimg" />}
                  <span className="b"><b>{l.title}</b><span><bdi dir="ltr">{l.code}</bdi>{placeOfListing(l) ? `، ${placeOfListing(l)}` : ""}</span></span>
                  <span className="dot" aria-hidden />
                </button>
              );
            })}
            {!q && hits.length > 3 && <p className="aw-muted">و{formatNumber(hits.length - 3)} وحدات تانية، دوّر عليها بالاسم أو الكود.</p>}
          </div>
          {picked && (
            <>
              <label className="aw-fld"><span className="l">اسم الوحدة الجديدة</span><input className="aw-in" maxLength={120} value={d.name} onChange={(e) => set({ name: e.target.value })} /></label>
              <label className="aw-fld"><span className="l">الكود الجديد</span><input className="aw-in code" dir="ltr" maxLength={20} value={d.code} onChange={(e) => set({ code: cleanUnitCode(e.target.value) })} /><small>اتعمل لوحده</small></label>
            </>
          )}
          {whyLine}
        </div>
        {foot(() => go("cphotos"))}
      </>
    );
  } else {
    // done
    const l = saved?.listing;
    const pending = l?.status === "pending";
    const publicUrl = l && typeof window !== "undefined" ? `${window.location.origin}/listings/${l.id}` : "";
    body = (
      <>
        <div className="aw-top"><button type="button" className="aw-ib" aria-label="خروج" onClick={exit}><Icon name="x" /></button></div>
        <div className="aw-body aw-done">
          <span className="aw-done-ic"><Icon name="check" size={34} /></span>
          <div className="aw-h"><h1>{pending ? "الوحدة اتبعتت للمراجعة" : "الوحدة نزلت على الموقع"}</h1><p>{pending ? "هتنزل على الموقع أول ما الإدارة توافق عليها." : "العملاء يقدروا يشوفوها ويحجزوا."}</p></div>
          {saved?.warn && <Tip>{saved.warn}</Tip>}
          {l && (
            <div className="aw-done-card">
              {photosOf(l)[0] && <img src={photosOf(l)[0]} alt="" />}
              <span className="b"><b>{l.title}</b><span dir="ltr">{l.code}</span></span>
            </div>
          )}
          {!createOnly && <div className="aw-todo">
            <b>كمّل الوحدة <span className="aw-muted">مش لازم دلوقتي</span></b>
            {l && <Link href={`/dashboard/settings?unit=${l.id}`}>قواعد الحجز والعربون والدفع</Link>}
            {l && <Link href={`/dashboard/listings/${l.id}?tab=prices`}>أسعار المواسم والمناسبات</Link>}
            {l && <Link href={`/dashboard/listings/${l.id}?tab=calendar`}>التقويم والأيام المقفولة</Link>}
          </div>}
          {createOnly && <Tip>الإدارة هتراجع الوحدة، ولما توافق عليها هتلاقيها في «الوحدات واللينكات» تسوّقها بلينكك. أي تعديل عليها بيبقى من الإدارة.</Tip>}
          <div className="aw-done-actions">
            {l && !pending && <a className="aw-wa" href={`https://wa.me/?text=${encodeURIComponent(`${l.title}\n${publicUrl}`)}`} target="_blank" rel="noopener noreferrer"><Icon name="wa" size={18} />ابعتها على واتساب</a>}
            {l && !createOnly && <Link className="aw-sec-btn" href={`/dashboard/listings/${l.id}`}>افتح صفحة الوحدة</Link>}
            <button type="button" className="aw-next" onClick={() => { setSaved(null); setD({ ...blankDraft(generateUnitCode()), screen: "intro" }); setResume(null); }}>ضيف وحدة تانية</button>
          </div>
        </div>
      </>
    );
  }

  return <div className="aw" ref={top}>{body}</div>;
}
