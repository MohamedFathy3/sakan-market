import { homeFeatures, type FeatureIcon } from "@/features/home/data/home-content";

const featureIcons: Record<FeatureIcon, string> = {
  // بيت ومعاه مفتاح
  keys: "M8 58V36l18-13 18 13v22H8Zm12 0V45h12v13M14 24V10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v6M30 11h26l4 4-4 4h-4v-3h-4v3h-4v-3h-4v3H30M21 11h2v4h-2z",
  // مصافحة
  handshake: "M4 16l10-6 8 10-9 8L4 16Zm56 0-10-6-8 10 9 8 9-12ZM22 20l8-4 6 3 6 1M51 28 40 42l-4 5a3.5 3.5 0 0 1-5-4.500M13 28l6 9m0 0a3.6 3.6 0 0 1 5.5 4.600m0 0a3.6 3.6 0 0 1 5.500 4.600M37 19l-9 9a4 4 0 0 0 6 5.500l6-5 11 11a3.5 3.5 0 0 1-5 5l-6-6",
  // محفظة
  wallet: "M6 20h48a3 3 0 0 1 3 3v31a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V20Zm0 0 34-13 5 13M20 20l18-7 3 7M57 32H44a7 7 0 0 0 0 14h13M46 39h.1M12 50h28",
};

function Icon({ name }: { name: FeatureIcon }) {
  return (
    <svg viewBox="0 0 64 64" width="84" height="84" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={featureIcons[name]} />
    </svg>
  );
}

export function FeatureGrid() {
  return (
    <div className="feature-grid">
      {homeFeatures.map((feature) => (
        <article className="feature-box" key={feature.title}>
          <span className="feature-icon"><Icon name={feature.icon} /></span>
          <h3>{feature.title}</h3>
          <p>{feature.text}</p>
        </article>
      ))}
    </div>
  );
}
