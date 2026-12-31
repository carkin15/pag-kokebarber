import { SiteConfig } from "../../types/project";
import { Icon } from "../common/Icon";

export function Hero({
  config,
  onBookingClick,
}: {
  config: SiteConfig;
  onBookingClick: () => void;
}) {
  return (
    <section className="hero" id="inicio">
      <div className="hero-copy">
        <span className="eyebrow">
          <Icon name="crown" size={16} /> {config.heroEyebrow}
        </span>
        <h1>
          {config.heroTitle}
          <br />
          <em>{config.heroHighlight}</em>
        </h1>
        <p>{config.heroSubtitle}</p>
        <div className="hero-actions">
          <a className="button" href="#reservas" onClick={onBookingClick}>
            Reservar hora <Icon name="arrow" size={19} />
          </a>
          <a className="text-link" href="#galeria">
            <span className="play-mini">
              <Icon name="scissors" size={17} />
            </span>{" "}
            Ver cortes
          </a>
        </div>
        <div className="trust-row">
          <span>
            <Icon name="check" size={17} /> Atención puntual sin filas
          </span>
          <span>
            <Icon name="check" size={17} /> Fades, tijera & barba
          </span>
          <span>
            <Icon name="check" size={17} /> Reserva online en 1 minuto
          </span>
        </div>
      </div>

      <div className="hero-visual">
        <div className="hero-emblem-frame">
          {config.logoUrl ? (
            <img
              src={config.logoUrl}
              alt={config.brandName}
              className="w-full h-full object-contain object-center mx-auto my-auto block rounded-2xl"
            />
          ) : (
            <div className="text-center grid gap-3 justify-items-center p-6">
              <div className="w-24 h-24 rounded-full bg-[#b91c1c]/20 border-2 border-[#d4af37] grid place-items-center text-[#d4af37]">
                <Icon name="crown" size={44} />
              </div>
              <strong
                style={{ fontFamily: "var(--heading)" }}
                className="text-3xl tracking-wider text-[#f5f5f5]"
              >
                {config.brandName}
              </strong>
              <span
                style={{ fontFamily: "var(--sub)" }}
                className="text-xs uppercase tracking-[0.25em] text-[#d4af37]"
              >
                {config.brandTagline}
              </span>
            </div>
          )}

          <div className="hero-card">
            <span className="heart-bubble">
              <Icon name="scissors" size={22} />
            </span>
            <div>
              <strong>Atención por agenda</strong>
              <small>Tu sillón reservado a tu hora</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}