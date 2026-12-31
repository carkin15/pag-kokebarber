import { Icon } from "./Icon";

export function BrandMark({
  brandName = "KOKE BARBER",
  tagline = "The Best Shave Parlor",
  logoUrl,
}: {
  brandName?: string;
  tagline?: string;
  logoUrl?: string;
}) {
  return (
    <a className="brand" href="#inicio" aria-label={`${brandName}, ir al inicio`}>
      <span className="brand-mark overflow-hidden">
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={brandName}
            className="w-full h-full object-contain object-center block"
          />
        ) : (
          <Icon name="crown" size={22} />
        )}
      </span>
      <span>
        <strong>{brandName}</strong>
        <small>{tagline}</small>
      </span>
    </a>
  );
}