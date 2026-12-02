import { useRef, useState } from "react";
import { GalleryItem } from "../../types/project";
import { Icon } from "../common/Icon";

export function Gallery({ gallery }: { gallery: GalleryItem[] }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const activeItems = gallery.filter((item) => item.active);

  function handleSlide(direction: -1 | 1) {
    const el = trackRef.current;
    if (!el || activeItems.length === 0) return;

    const firstSlide = el.querySelector<HTMLElement>(".carousel-slide");
    const stepWidth = firstSlide ? firstSlide.offsetWidth + 22 : el.clientWidth;

    el.scrollBy({
      left: direction * stepWidth,
      behavior: "smooth",
    });
  }

  function handleScroll() {
    const el = trackRef.current;
    if (!el || activeItems.length === 0) return;
    const firstSlide = el.querySelector<HTMLElement>(".carousel-slide");
    const stepWidth = firstSlide ? firstSlide.offsetWidth + 22 : el.clientWidth;
    if (stepWidth <= 0) return;
    const idx = Math.round(el.scrollLeft / stepWidth);
    setActiveIndex(Math.min(activeItems.length - 1, Math.max(0, idx)));
  }

  function scrollToSlide(index: number) {
    const el = trackRef.current;
    if (!el) return;
    const firstSlide = el.querySelector<HTMLElement>(".carousel-slide");
    const stepWidth = firstSlide ? firstSlide.offsetWidth + 22 : el.clientWidth;
    el.scrollTo({
      left: index * stepWidth,
      behavior: "smooth",
    });
    setActiveIndex(index);
  }

  return (
    <section className="gallery-section section" id="galeria">
      <div className="section-heading">
        <div>
          <span className="kicker">Nuestro trabajo</span>
          <h2>
            Galería de <em>cortes</em>
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <p>
            Desliza de izquierda a derecha para revisar degradados, perfiles de barba y estilos
            realizados en el sillón.
          </p>
          {activeItems.length > 1 && (
            <div className="carousel-controls">
              <button
                type="button"
                onClick={() => handleSlide(-1)}
                aria-label="Corte anterior"
                className="carousel-btn"
              >
                <span className="rotate-180 inline-flex">
                  <Icon name="arrow" size={20} />
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleSlide(1)}
                aria-label="Siguiente corte"
                className="carousel-btn"
              >
                <Icon name="arrow" size={20} />
              </button>
            </div>
          )}
        </div>
      </div>

      {activeItems.length === 0 ? (
        <div className="p-10 rounded-2xl border border-dashed border-[#d4af37]/40 text-center text-sm text-[#a3a3a3]">
          Próximamente subiremos fotos de nuestros últimos cortes.
        </div>
      ) : (
        <>
          <div
            ref={trackRef}
            onScroll={handleScroll}
            className="carousel-track"
          >
            {activeItems.map((item) => (
              <article className="carousel-slide" key={item.id}>
                <div className="gallery-photo-box">
                  {item.badge && <span className="gallery-badge">{item.badge}</span>}
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} loading="lazy" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center bg-gradient-to-b from-[#191919] to-[#0f0f0f]">
                      <div className="w-16 h-16 rounded-2xl bg-[#b91c1c]/20 border border-[#d4af37]/50 grid place-items-center text-[#d4af37]">
                        <Icon name="scissors" size={30} />
                      </div>
                      <span className="text-xs text-[#a3a3a3]">
                        Foto editable desde el panel admin
                      </span>
                    </div>
                  )}
                </div>

                <div className="gallery-info">
                  <span>{item.category}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>

          {activeItems.length > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              {activeItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`Ir a foto ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    activeIndex === idx
                      ? "w-7 bg-[#b91c1c]"
                      : "w-2.5 bg-white/25 hover:bg-[#d4af37]"
                  }`}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}