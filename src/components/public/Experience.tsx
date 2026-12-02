import { useState } from "react";
import { SiteConfig } from "../../types/project";
import { Icon } from "../common/Icon";

export function Experience({ config }: { config: SiteConfig }) {
  const [videoNotice, setVideoNotice] = useState(false);

  return (
    <section className="intro section" id="que-hacemos">
      <div className="section-heading centered">
        <span className="kicker">{config.experienceKicker}</span>
        <h2>
          {config.experienceTitle} <em>{config.experienceHighlight}</em>
        </h2>
        <p>{config.experienceSubtitle}</p>
      </div>
      <div className="feature-grid">
        <article className="feature-card blue">
          <span className="feature-number">01</span>
          <span className="feature-icon">
            <Icon name="heart" size={29} />
          </span>
          <h3>Convivencia positiva</h3>
          <p>
            Aprendemos a reconocer emociones, resolver conflictos y cuidar a otros con empatía y
            amabilidad.
          </p>
        </article>
        <article className="feature-card green">
          <span className="feature-number">02</span>
          <span className="feature-icon">
            <Icon name="spark" size={29} />
          </span>
          <h3>Calma y autorregulación</h3>
          <p>
            Yoga, respiración y sonoterapia entregan herramientas para volver a la calma en casa y
            en el aula.
          </p>
        </article>
        <article className="feature-card coral">
          <span className="feature-number">03</span>
          <span className="feature-icon">
            <Icon name="users" size={29} />
          </span>
          <h3>Juego con propósito</h3>
          <p>
            Cuentos, títeres y arte hacen que el respeto, la solidaridad y el buen trato cobren
            vida.
          </p>
        </article>
      </div>
      <div className="experience-panel">
        <div className="video-card">
          <div className="video-illustration">
            <svg viewBox="0 0 160 130" className="animal-art" aria-hidden="true">
              <path
                d="M42 43 25 20l5 42c-11 12-15 29-5 39 15 15 83 15 101 0 12-10 7-30-5-40l7-41-25 22c-19-9-42-8-61 1Z"
                fill="#FF7A6E"
              />
              <path
                d="M50 77c14-7 23 2 29 12 7-11 17-18 31-11-8 21-21 31-31 31S57 98 50 77Z"
                fill="#fff"
              />
              <circle cx="55" cy="66" r="4" fill="#2D3748" />
              <circle cx="104" cy="66" r="4" fill="#2D3748" />
              <path d="M75 84h9l-5 6-4-6Z" fill="#2D3748" />
            </svg>
          </div>
          <button
            type="button"
            onClick={() => setVideoNotice(!videoNotice)}
            className="video-play"
            aria-label="Reproducir presentación"
          >
            <Icon name="play" size={26} />
          </button>
          {videoNotice && (
            <span className="video-notice">Video de presentación disponible próximamente</span>
          )}
        </div>
        <div className="experience-copy">
          <span className="kicker">{config.aboutKicker}</span>
          <h2>{config.aboutTitle}</h2>
          <p>{config.aboutDescription}</p>
          <ul className="check-list">
            <li>
              <span>
                <Icon name="check" size={17} />
              </span>{" "}
              Identifican y expresan sus emociones.
            </li>
            <li>
              <span>
                <Icon name="check" size={17} />
              </span>{" "}
              Practican empatía frente a burlas o aislamiento.
            </li>
            <li>
              <span>
                <Icon name="check" size={17} />
              </span>{" "}
              Descubren herramientas de calma para usar a diario.
            </li>
            <li>
              <span>
                <Icon name="check" size={17} />
              </span>{" "}
              Crean un lenguaje común entre escuela y familia.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}