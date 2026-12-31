import { PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import { GalleryItem } from "../../types/project";
import { Icon } from "../common/Icon";

const AUTOPLAY_INTERVAL_MS = 4000;
const MAX_DOTS = 3;

export function Gallery({ gallery }: { gallery: GalleryItem[] }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeDot, setActiveDot] = useState(0);
  const [dotCount, setDotCount] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);

  const activeItems = gallery.filter((item) => item.active);

  function getStepWidth(): number {
    const el = trackRef.current;
    if (!el) return 0;
    const firstSlide = el.querySelector<HTMLElement>(".carousel-slide");
    return firstSlide ? firstSlide.offsetWidth + 22 : el.clientWidth;
  }

  const syncMetrics = useCallback(() => {
    const el = trackRef.current;
    if (!el) {
      setDotCount(0);
      return;
    }

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll <= 4) {
      setDotCount(0);
      setActiveDot(0);
      return;
    }

    const stepWidth = getStepWidth();
    const realPositions = stepWidth > 0 ? Math.round(maxScroll / stepWidth) + 1 : 2;
    const nextDotCount = Math.min(MAX_DOTS, Math.max(2, realPositions));
    setDotCount(nextDotCount);

    const ratio = el.scrollLeft / maxScroll;
    const nextActive = Math.round(ratio * (nextDotCount - 1));
    setActiveDot(Math.min(nextDotCount - 1, Math.max(0, nextActive)));
  }, []);

  useEffect(() => {
    syncMetrics();
    window.addEventListener("resize", syncMetrics);
    const id = window.setTimeout(syncMetrics, 150);
    return () => {
      window.removeEventListener("resize", syncMetrics);
      window.clearTimeout(id);
    };
  }, [activeItems.length, syncMetrics]);

  function scrollToDot(index: number) {
    const el = trackRef.current;
    if (!el || dotCount <= 1) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const targetLeft = (index / (dotCount - 1)) * maxScroll;
    el.scrollTo({
      left: targetLeft,
      behavior: "smooth",
    });
    setActiveDot(index);
  }

  function handleScroll() {
    const el = trackRef.current;
    if (!el || dotCount <= 1) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll <= 4) return;
    const ratio = el.scrollLeft / maxScroll;
    const nextActive = Math.round(ratio * (dotCount - 1));
    setActiveDot(Math.min(dotCount - 1, Math.max(0, nextActive)));
  }

  useEffect(() => {
    if (activeItems.length <= 1 || isPaused) return;

    const timer = window.setInterval(() => {
      const el = trackRef.current;
      if (!el) return;

      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      if (maxScroll <= 4) return;

      if (el.scrollLeft >= maxScroll - 8) {
        el.scrollTo({ left: 0, behavior: "smooth" });
        setActiveDot(0);
        return;
      }

      const stepWidth = getStepWidth();
      el.scrollBy({ left: stepWidth, behavior: "smooth" });
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [activeItems.length, isPaused]);

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    const el = trackRef.current;
    if (!el || e.pointerType !== "mouse") return;
    isDraggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartScrollRef.current = el.scrollLeft;
    setIsPaused(true);
    el.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    const el = trackRef.current;
    if (!el || !isDraggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    el.scrollLeft = dragStartScrollRef.current - dx;
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsPaused(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignorar si no estaba capturado
    }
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
        <p>
          Desliza de izquierda a derecha para revisar degradados, perfiles de barba y estilos
          realizados en el sillón.
        </p>
      </div>

      {activeItems.length === 0 ? (
        <div className="p-10 rounded-2xl border border-dashed border-[#d4af37]/40 text-center text-sm text-[#a3a3a3]">
          Próximamente subiremos fotos de nuestros últimos cortes.
        </div>
      ) : (
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
        >
          <div
            ref={trackRef}
            onScroll={handleScroll}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="carousel-track cursor-grab active:cursor-grabbing select-none"
          >
            {activeItems.map((item) => (
              <article className="carousel-slide" key={item.id}>
                <div className="gallery-photo-box">
                  {item.badge && <span className="gallery-badge">{item.badge}</span>}
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      draggable={false}
                    />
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

          {dotCount > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              {Array.from({ length: dotCount }, (_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => scrollToDot(idx)}
                  aria-label={`Ir a posición ${idx + 1} de ${dotCount}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    activeDot === idx
                      ? "w-7 bg-[#b91c1c]"
                      : "w-2.5 bg-white/25 hover:bg-[#d4af37]"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}