import Link from "next/link";
import { siteConfig } from "@/config/site";

const HERO_VIDEO = "/videos/Luxury_real_estate_hero_video_96bc7c14.mp4";

function HeroBackground() {
  return (
    <div className="hero-bg">
      <video className="hero-video" src={HERO_VIDEO} autoPlay muted loop playsInline preload="auto" aria-hidden />
    </div>
  );
}

export function Hero() {
  return (
    <section className="hero">
      <HeroBackground />
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <p className="hero-overline">{siteConfig.name} <span>•</span> FIND YOUR PLACE</p>
          <h1>THE BEST WAY TO FIND<br /><strong>YOUR DREAM HOME</strong></h1>
          <p>{siteConfig.description}. كل ما تحتاجه لتلاقي بيتك المناسب في مكان واحد.</p>
          <div className="hero-actions"><Link href="/listings" className="solid-button">ابدأ البحث</Link></div>
        </div>
        <a className="hero-circle" href="#featured" aria-label="شوف الوحدات المميزة">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden>
            <path d="M11 4h2v12.2l5.3-5.3 1.4 1.4L12 20l-7.7-7.7 1.4-1.4 5.3 5.3z" />
          </svg>
        </a>
      </div>
      {/* القصّة المايلة بالركن المدور */}
      <svg className="hero-cut" viewBox="0 0 1440 620" preserveAspectRatio="none" aria-hidden>
        <path fill="#fff" d="M1441 40 L1322 420 C1280 550 1140 628 960 590 L0 350 V621 H1441 Z" />
      </svg>
    </section>
  );
}
