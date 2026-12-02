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
          <Icon name="spark" size={17} /> {config.heroEyebrow}
        </span>
        <h1>
          {config.heroTitle}
          <br />
          <em>{config.heroHighlight}</em>
        </h1>
        <p>{config.heroSubtitle}</p>
        <div className="hero-actions">
          <a className="button" href="#reservas" onClick={onBookingClick}>
            Reserva una sesión <Icon name="arrow" size={19} />
          </a>
          <a className="text-link" href="#que-hacemos">
            <span className="play-mini">
              <Icon name="play" size={17} />
            </span>{" "}
            Conoce la experiencia
          </a>
        </div>
        <div className="trust-row">
          <span>
            <Icon name="check" size={17} /> Grupos de máximo 12
          </span>
          <span>
            <Icon name="check" size={17} /> Niños de 5 a 7 años
          </span>
          <span>
            <Icon name="check" size={17} /> 60 a 90 minutos
          </span>
        </div>
      </div>
      <div className="hero-visual">
        <div className="hero-sun" />
        <div className="hero-leaf leaf-one" />
        <div className="hero-leaf leaf-two" />
        <div className="hero-bird">
          <svg viewBox="0 0 160 130" className="animal-art" aria-hidden="true">
            <path
              d="M43 95c-6-27 3-55 28-66 21 4 35 20 36 43 14 1 25-2 35-9-4 20-20 33-43 35-22 3-39 1-56-3Z"
              fill="#FFFFFF"
            />
            <path d="M44 70c19 3 33 13 42 29" fill="none" stroke="#2D3748" strokeWidth="3" />
            <circle cx="81" cy="49" r="4" fill="#2D3748" />
            <path d="m96 53 20 7-19 6" fill="#FF7A6E" />
            <path d="M58 101 49 116m30-15-2 15" stroke="#2D3748" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
        <div className="hero-card">
          <span className="heart-bubble">
            <Icon name="heart" size={26} />
          </span>
          <div>
            <strong>Un espacio seguro</strong>
            <small>para sentir, jugar y aprender</small>
          </div>
        </div>
        <div className="floating-note note-one">Respira</div>
        <div className="floating-note note-two">Comparte</div>
        <svg
          className="hero-wave"
          viewBox="0 0 700 210"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 160c111-96 206-43 289-77 109-45 178-88 411-16v143H0Z" fill="#98D8AA" />
        </svg>
      </div>
    </section>
  );
}