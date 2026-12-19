export function SectionTitle({
  title,
  accent,
  subtitle,
}: {
  title: string;
  accent: string;
  subtitle: string;
}) {
  return (
    <header className="section-title">
      <h2>
        {title} <strong>{accent}</strong>
      </h2>
      <small>{subtitle}</small>
    </header>
  );
}
