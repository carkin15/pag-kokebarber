import { SiteConfig } from "../../types/project";
import { Icon } from "../common/Icon";

export function About({ config }: { config: SiteConfig }) {
  return (
    <section className="intro section" id="quienes-somos">
      <div className="section-heading centered">
        <span className="kicker">{config.aboutKicker}</span>
        <h2>
          {config.aboutTitle} <em>{config.aboutHighlight}</em>
        </h2>
        <p>{config.aboutSubtitle}</p>
      </div>

      <div className="feature-grid">
        <article className="feature-card">
          <span className="feature-number">01</span>
          <span className="feature-icon">
            <Icon name="scissors" size={26} />
          </span>
          <h3>Cortes & Fades limpios</h3>
          <p>
            Degradados altos, medios y bajos, cortes clásicos a tijera y texturizados adaptados a
            la forma de tu cabeza.
          </p>
        </article>

        <article className="feature-card">
          <span className="feature-number">02</span>
          <span className="feature-icon">
            <Icon name="razor" size={26} />
          </span>
          <h3>Barba & Toalla Caliente</h3>
          <p>
            Ritual completo de perfilado a navaja, vaporización, aceites esenciales y loción
            refrescante para cuidar tu piel.
          </p>
        </article>

        <article className="feature-card crimson-accent">
          <span className="feature-number">03</span>
          <span className="feature-icon">
            <Icon name="crown" size={26} />
          </span>
          <h3>Experiencia personalizada</h3>
          <p>
            Sin apuros ni esperas innecesarias: cada bloque horario es exclusivo para asesorarte y
            lograr el resultado que buscas.
          </p>
        </article>
      </div>

      <div className="experience-panel">
        <div className="barber-showcase-card">
          {config.barberPhotoUrl ? (
            <img
              src={config.barberPhotoUrl}
              alt={config.barberName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="p-8 text-center grid gap-3 justify-items-center">
              <div className="w-20 h-20 rounded-2xl bg-[#b91c1c]/20 border border-[#d4af37] grid place-items-center text-[#d4af37]">
                <Icon name="scissors" size={36} />
              </div>
              <strong
                style={{ fontFamily: "var(--heading)" }}
                className="text-2xl text-[#f5f5f5]"
              >
                {config.barberName}
              </strong>
              <p className="text-xs text-[#a3a3a3] max-w-xs">
                Sube una foto tuya cortando o del local desde el Panel Admin para mostrarla aquí.
              </p>
            </div>
          )}
        </div>

        <div className="experience-copy">
          <span className="kicker">{config.storyKicker}</span>
          <h2>{config.storyTitle}</h2>
          <p>{config.storyDescription}</p>
          <ul className="check-list">
            <li>
              <span>
                <Icon name="check" size={16} />
              </span>{" "}
              Herramientas esterilizadas y desinfectadas entre cada cliente.
            </li>
            <li>
              <span>
                <Icon name="check" size={16} />
              </span>{" "}
              Asesoría de estilo según tu tipo de cabello y crecimiento.
            </li>
            <li>
              <span>
                <Icon name="check" size={16} />
              </span>{" "}
              Productos profesionales de fijación y cuidado capilar.
            </li>
            <li>
              <span>
                <Icon name="check" size={16} />
              </span>{" "}
              Ambiente cómodo, música y puntualidad garantizada.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}