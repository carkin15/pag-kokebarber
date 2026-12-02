import { SiteConfig } from "../../types/project";
import { BrandMark } from "../common/BrandMark";
import { Icon } from "../common/Icon";

export function Footer({ config }: { config: SiteConfig }) {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div>
          <BrandMark brandName={config.brandName} tagline={config.brandTagline} />
          <p>
            Cuentos, calma y juego para construir una convivencia más amable desde la infancia.
          </p>
        </div>
        <div>
          <strong>Explora</strong>
          <a href="#que-hacemos">Qué hacemos</a>
          <a href="#actividades">Actividades</a>
          <a href="#valores">Valores trabajados</a>
          <a href="#personajes">Personajes</a>
        </div>
        <div>
          <strong>Participa</strong>
          <a href="#reservas">Reservar sesión</a>
          <a href="#testimonios">Testimonios</a>
          <a href="#contacto">Contacto</a>
        </div>
        <div className="footer-cta">
          <strong>¿Listos para vivir la experiencia?</strong>
          <a href="#reservas" className="button button-small">
            Reservar ahora <Icon name="arrow" size={18} />
          </a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 {config.brandName}. Proyecto educativo de convivencia positiva.</span>
        <span>Hecho con respeto, empatía y calma.</span>
      </div>
    </footer>
  );
}
