export function BrandMark({
  brandName = "amarce",
  tagline = "Bienestar infantil",
}: {
  brandName?: string;
  tagline?: string;
}) {
  return (
    <a className="brand" href="#inicio" aria-label={`${brandName}, ir al inicio`}>
      <span className="brand-mark">
        <svg viewBox="0 0 42 42" aria-hidden="true">
          <path d="M8 23c2-8 7-13 14-14 7 0 12 5 12 12 0 8-6 13-14 13-5 0-9-4-12-11Z" fill="#98D8AA" />
          <path d="M9 21c5 0 8 3 11 7 3-5 7-8 13-9" fill="none" stroke="#2D3748" strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="26" cy="16" r="1.5" fill="#2D3748" />
          <path d="m34 18 5 2-5 2" fill="#FF7A6E" />
        </svg>
      </span>
      <span>
        <strong>{brandName}</strong>
        <small>{tagline}</small>
      </span>
    </a>
  );
}
