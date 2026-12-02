import { useRef } from "react";
import { SiteConfig } from "../../types/project";
import { BrandMark } from "../common/BrandMark";
import { Icon } from "../common/Icon";

export function Footer({
  config,
  onSecretAdmin,
}: {
  config: SiteConfig;
  onSecretAdmin?: () => void;
}) {
  const holdTimerRef = useRef<number | null>(null);

  function startHold() {
    if (!onSecretAdmin) return;
    holdTimerRef.current = window.setTimeout(() => {
      onSecretAdmin();
    }, 1500);
  }

  function cancelHold() {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }

  return (
    <footer className="footer">
      <div className="footer-main">
        <div>
          <BrandMark
            brandName={config.brandName}
            tagline={config.brandTagline}
            logoUrl={config.logoUrl}
          />
          <p>
            Cortes clásicos, fades limpios y ritual de barba con atención personalizada y sin
            esperas.
          </p>
        </div>

        <div>
          <strong>Explora</strong>
          <a href="#quienes-somos">Quiénes somos</a>
          <a href="#galeria">Galería de cortes</a>
          <a href="#servicios">Servicios y precios</a>
        </div>

        <div>
          <strong>Agenda</strong>
          <a href="#reservas">Reservar hora</a>
          <a href="#testimonios">Opiniones</a>
          <a href="#contacto">Ubicación y contacto</a>
        </div>

        <div className="footer-cta">
          <strong>¿Listo para renovar tu corte?</strong>
          <a href="#reservas" className="button button-small">
            Reservar hora <Icon name="arrow" size={18} />
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <span
          onMouseDown={startHold}
          onMouseUp={cancelHold}
          onMouseLeave={cancelHold}
          onTouchStart={startHold}
          onTouchEnd={cancelHold}
          onTouchCancel={cancelHold}
          className="select-none cursor-default"
        >
          © 2026 {config.brandName}. Todos los derechos reservados.
        </span>
        <span>{config.addressText}</span>
      </div>
    </footer>
  );
}