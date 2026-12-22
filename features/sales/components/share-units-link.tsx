"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/features/auth/context/auth-context";

// لينك صفحة وحدات المالك: يبعته للعملاء والبروكرز يشوفوا كل وحداته ويحجزوا
export function ShareUnitsLink() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  // عنوان الموقع الحقيقي اللي مفتوح عليه، عشان اللينك يشتغل حتى لو NEXT_PUBLIC_SITE_URL مش متظبط
  const [origin, setOrigin] = useState(siteConfig.url);
  useEffect(() => setOrigin(window.location.origin), []);
  if (user?.role !== "owner" && user?.role !== "company") return null;
  const link = `${origin}/m/${user.id}`;
  const text = `شوف وحداتي واحجز على طول: ${link}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      window.prompt("انسخ اللينك:", link);
    }
  };

  return (
    <section className="panel share-units">
      <div>
        <h2>لينك وحداتك</h2>
        <p>ابعته للعملاء أو البروكرز: هيشوفوا كل وحداتك المنشورة بالفلاتر والتواريخ ويحجزوا منها.</p>
      </div>
      <div className="share-units-row">
        <input readOnly dir="ltr" value={link} aria-label="لينك وحداتك" onFocus={(e) => e.target.select()} />
        <Button type="button" onClick={copy}>{copied ? "اتنسخ ✓" : "انسخ"}</Button>
        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="share-units-wa">واتساب</a>
        <a href={link} target="_blank" rel="noopener noreferrer" className="share-units-open">افتح ↗</a>
      </div>
    </section>
  );
}
