import { useEffect, useState } from "react";
import { AuthUserProfile } from "../../services/authService";
import { SiteConfig } from "../../types/project";
import { Icon } from "../common/Icon";

export function Navbar({
  config,
  currentUser,
  onOpenAuth,
}: {
  config: SiteConfig;
  currentUser: AuthUserProfile | null;
  onOpenAuth: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const close = () => setMenuOpen(false);
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
  }, []);

  const buttonLabel = !currentUser
    ? "Iniciar sesión"
    : currentUser.role === "admin"
    ? "Panel Profe"
    : "Mi Panel";

  return (
    <header className="topbar">
      <div className="nav-wrap">
        <a
          className="brand flex items-center gap-2.5"
          href="#inicio"
          aria-label={`${config.brandName}, ir al inicio`}
        >
          {config.logoUrl && (
            <img
              src={config.logoUrl}
              alt={config.brandName}
              className="w-10 h-10 rounded-full object-cover object-center border border-slate-200 shrink-0"
            />
          )}
          <span>
            <strong>{config.brandName}</strong>
            <small>{config.brandTagline}</small>
          </span>
        </a>
        <nav
          className={menuOpen ? "nav-links open" : "nav-links"}
          aria-label="Navegación principal"
        >
          <a href="#inicio">Inicio</a>
          <a href="#que-hacemos">¿Qué hacemos?</a>
          <a href="#personajes">Personajes</a>
          <a href="#actividades">Actividades</a>
          <a href="#reservas">Reservas</a>
          <a href="#contacto">Contacto</a>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenAuth();
            }}
            className="text-xs font-bold px-3.5 py-2 rounded-full bg-[#bee3f8] text-[#2d3748] hover:bg-[#98d8aa] transition cursor-pointer"
          >
            {buttonLabel}
          </button>
        </nav>
        <button
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
        >
          <Icon name={menuOpen ? "x" : "menu"} />
        </button>
      </div>
    </header>
  );
}