export function WhatsappIcon({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 21l1.6-4.8A8.5 8.5 0 1 1 8 19.5L3 21Zm6-12.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 1c-1.3-.5-2.5-1.7-3-3l1-1-1-2L9 8.500Z" />
    </svg>
  );
}

export function WhatsappFloat({ href }: { href: string }) {
  return (
    <a className="whatsapp-float" href={href} target="_blank" rel="noopener noreferrer" aria-label="كلمنا على واتساب">
      <WhatsappIcon />
    </a>
  );
}
