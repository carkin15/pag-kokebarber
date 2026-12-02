import { useEffect, useState } from "react";
import {
  ActivityItem,
  BookingItem,
  CharacterItem,
  SiteConfig,
  SiteMetrics,
  TestimonialItem,
  ValueItem,
} from "../../types/project";
import { AdminTab, TabInicio } from "./TabInicio";
import { TabCitas } from "./TabCitas";
import { TabEditor } from "./TabEditor";
import { TabDashboard } from "./TabDashboard";

const INACTIVITY_SECONDS = 3 * 60; // 3 minutos

export function AdminLayout({
  config,
  characters,
  activities,
  values,
  bookings,
  testimonials,
  metrics,
  onSaveConfig,
  onSaveCharacters,
  onSaveActivities,
  onSaveValues,
  onUpdateBookings,
  onUpdateTestimonials,
  onLogout,
  onExitAdmin,
}: {
  config: SiteConfig;
  characters: CharacterItem[];
  activities: ActivityItem[];
  values: ValueItem[];
  bookings: BookingItem[];
  testimonials: TestimonialItem[];
  metrics: SiteMetrics;
  onSaveConfig: (c: SiteConfig) => void | Promise<unknown>;
  onSaveCharacters: (
    list: CharacterItem[],
    onProgress?: (percent: number, detail: string) => void
  ) => void | Promise<unknown>;
  onSaveActivities: (list: ActivityItem[]) => void | Promise<unknown>;
  onSaveValues: (list: ValueItem[]) => void | Promise<unknown>;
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
    { id: "inicio", label: "1. Inicio" },
    { id: "citas", label: `2. Citas (${bookings.length})` },
    { id: "editor", label: "3. Editor de Página" },
    { id: "dashboard", label: "4. Dashboard" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-[#2d3748]">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-[#2d3748] text-white text-xs font-extrabold">
              MANAGER
            </span>
            <strong className="text-lg">{config.brandName}</strong>
            <span
              title="Cierre automático por inactividad (3 min)"
              className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold"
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
                    ? "bg-[#ff7a6e] text-white"
                    : "bg-slate-100 text-[#2d3748] hover:bg-[#bee3f8]"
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
              className="text-xs font-extrabold px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 cursor-pointer"
            >
              Ver Web Pública ↗
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="text-xs font-extrabold px-3.5 py-2 rounded-xl bg-[#ff7a6e]/15 hover:bg-[#ff7a6e] text-[#b83227] hover:text-white transition cursor-pointer"
            >
              Cerrar sesión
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
            characters={characters}
            activities={activities}
            values={values}
            onSaveConfig={onSaveConfig}
            onSaveCharacters={onSaveCharacters}
            onSaveActivities={onSaveActivities}
            onSaveValues={onSaveValues}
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

