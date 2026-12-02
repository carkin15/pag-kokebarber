import { useEffect, useState } from "react";
import { SiteConfig } from "../../types/project";
import { BrandMark } from "../common/BrandMark";
import { Icon } from "../common/Icon";

const NAV_ITEMS = [
  { id: "inicio", label: "Inicio" },
  { id: "quienes-somos", label: "Quiénes somos" },
  { id: "galeria", label: "Galería" },
  { id: "servicios", label: "Servicios" },
  { id: "testimonios", label: "Opiniones" },
  { id: "reservas", label: "Reservas" },
  { id: "contacto", label: "Contacto" },
];

export function Navbar({
  config,
  activeSection,
}: {
  config: SiteConfig;
  activeSection: string;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const close = () => setMenuOpen(false);
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
  }, []);

  return (
    <header className="topbar">
      <div className="nav-wrap">
        <BrandMark
          brandName={config.brandName}
          tagline={config.brandTagline}
          logoUrl={config.logoUrl}
        />

        <nav
          className={menuOpen ? "nav-links open" : "nav-links"}
          aria-label="Navegación principal"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setMenuOpen(false)}
              className={activeSection === item.id ? "active" : ""}
            >
              {item.label}
            </a>
          ))}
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