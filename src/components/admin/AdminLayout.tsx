import { useEffect, useState } from "react";
import {
  BookingItem,
  GalleryItem,
  ServiceItem,
  SiteConfig,
  SiteMetrics,
  TestimonialItem,
} from "../../types/project";
import { AdminTab, TabInicio } from "./TabInicio";
import { TabCitas } from "./TabCitas";
import { TabEditor } from "./TabEditor";
import { TabDashboard } from "./TabDashboard";

const INACTIVITY_SECONDS = 3 * 60;

export function AdminLayout({
  config,
  gallery,
  services,
  bookings,
  testimonials,
  metrics,
  onSaveConfig,
  onSaveGallery,
  onSaveServices,
  onUpdateBookings,
  onUpdateTestimonials,
  onLogout,
  onExitAdmin,
}: {
  config: SiteConfig;
  gallery: GalleryItem[];
  services: ServiceItem[];
  bookings: BookingItem[];
  testimonials: TestimonialItem[];
  metrics: SiteMetrics;
  onSaveConfig: (c: SiteConfig) => void | Promise<unknown>;
  onSaveGallery: (
    list: GalleryItem[],
    onProgress?: (percent: number, detail: string) => void
  ) => void | Promise<unknown>;
  onSaveServices: (list: ServiceItem[]) => void | Promise<unknown>;
  onUpdateBookings: (list: BookingItem[]) => void;
  onUpdateTestimonials: (list: TestimonialItem[]) => void;
  onLogout: () => void;
  onExitAdmin: () => void;
}) {
  const [activeTab, setActiveTab] = useState<AdminTab>("inicio");
  const [secondsLeft, setSecondsLeft] = useState<number>(INACTIVITY_SECONDS);

  useEffect(() => {
    let deadline = Date.now() + INACTIVITY_SECONDS * 1000;

    const resetTimer = () => {
      deadline = Date.now() + INACTIVITY_SECONDS * 1000;
      setSecondsLeft(INACTIVITY_SECONDS);
    };

    const events: Array<keyof WindowEventMap> = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
    ];

    events.forEach((evt) => window.addEventListener(evt, resetTimer, { passive: true }));

    const intervalId = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSecondsLeft(remaining);
    }, 1000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
      window.clearInterval(intervalId);
    };
  }, []);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedIdleTimer = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  const tabs: { id: AdminTab; label: string }[] = [
    { id: "inicio", label: "1. Agenda Semanal" },
    { id: "citas", label: `2. Reservas (${bookings.length})` },
    { id: "editor", label: "3. Editar Página" },
    { id: "dashboard", label: "4. Opiniones y Stats" },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#f5f5f5]">
      <header className="bg-[#141414] border-b border-[#d4af37]/25 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-[#b91c1c] border border-[#d4af37]/50 text-white text-xs font-bold uppercase">
              ADMIN
            </span>
            <strong
              style={{ fontFamily: "var(--heading)" }}
              className="text-lg tracking-wide text-[#f5f5f5]"
            >
              {config.brandName}
            </strong>
            <span
              title="Cierre automático por inactividad (3 min)"
              className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[#a3a3a3] text-[11px] font-semibold"
            >
              ⏱ {formattedIdleTimer}
            </span>
          </div>

          <nav className="flex flex-wrap gap-1.5">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition ${
                  activeTab === t.id
                    ? "bg-[#b91c1c] text-white border border-[#d4af37]/50"
                    : "bg-[#191919] text-[#a3a3a3] hover:text-white border border-white/10"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExitAdmin}
              className="text-xs font-bold px-3.5 py-2 rounded-xl border border-[#d4af37]/40 text-[#d4af37] hover:bg-[#d4af37]/10 cursor-pointer"
            >
              Ver Web ↗
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="text-xs font-bold px-3.5 py-2 rounded-xl bg-[#b91c1c]/20 hover:bg-[#b91c1c] text-red-200 hover:text-white transition cursor-pointer"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-8">
        {activeTab === "inicio" && (
          <TabInicio
            config={config}
            bookings={bookings}
            testimonials={testimonials}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === "citas" && (
          <TabCitas bookings={bookings} onUpdateBookings={onUpdateBookings} />
        )}
        {activeTab === "editor" && (
          <TabEditor
            config={config}
            gallery={gallery}
            services={services}
            onSaveConfig={onSaveConfig}
            onSaveGallery={onSaveGallery}
            onSaveServices={onSaveServices}
          />
        )}
        {activeTab === "dashboard" && (
          <TabDashboard
            metrics={metrics}
            bookings={bookings}
            testimonials={testimonials}
            onUpdateTestimonials={onUpdateTestimonials}
          />
        )}
      </main>
    </div>
  );
}