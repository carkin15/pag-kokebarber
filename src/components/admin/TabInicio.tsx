import { useMemo, useState } from "react";
import { BookingItem, SiteConfig, TestimonialItem } from "../../types/project";
import { Icon } from "../common/Icon";

export type AdminTab = "inicio" | "citas" | "editor" | "dashboard";

const WEEK_LETTERS = ["L", "M", "M", "J", "V", "S", "D"];

function getMondayOfWeek(baseDate: Date): Date {
  const d = new Date(baseDate);
  d.setHours(12, 0, 0, 0);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function toIsoDate(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function extractBookingIsoDate(rawDate: string): string | null {
  if (!rawDate) return null;
  const isoMatch = rawDate.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (isoMatch) return isoMatch[1];
  const parsed = new Date(rawDate);
  if (!Number.isNaN(parsed.getTime())) {
    return toIsoDate(parsed);
  }
  return null;
}

export function TabInicio({
  config,
  bookings,
  testimonials,
  onNavigate,
}: {
  config: SiteConfig;
  bookings: BookingItem[];
  testimonials: TestimonialItem[];
  onNavigate: (tab: AdminTab) => void;
}) {
  const todayIso = toIsoDate(new Date());
  const [weekStart, setWeekStart] = useState<Date>(() => getMondayOfWeek(new Date()));
  const [selectedIsoDate, setSelectedIsoDate] = useState<string>(todayIso);

  const pendingBookings = bookings.filter((b) => b.status === "pendiente");
  const pendingReviews = testimonials.filter((t) => !t.approved);

  const bookingsByIso = useMemo(() => {
    const map = new Map<string, BookingItem[]>();
    for (const item of bookings) {
      if (item.status === "cancelada") continue;
      const iso = extractBookingIsoDate(item.date);
      if (!iso) continue;
      const list = map.get(iso) ?? [];
      list.push(item);
      map.set(iso, list);
    }
    return map;
  }, [bookings]);

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, idx) => {
      const dateObj = new Date(weekStart);
      dateObj.setDate(weekStart.getDate() + idx);
      const iso = toIsoDate(dateObj);
      const dayBookings = bookingsByIso.get(iso) ?? [];
      return {
        letter: WEEK_LETTERS[idx],
        dayNumber: dateObj.getDate(),
        iso,
        dateObj,
        hasBookings: dayBookings.length > 0,
        isToday: iso === todayIso,
      };
    });
  }, [weekStart, bookingsByIso, todayIso]);

  const selectedDayMeta = useMemo(
    () => weekDays.find((d) => d.iso === selectedIsoDate) ?? weekDays[0],
    [weekDays, selectedIsoDate]
  );

  const selectedDayBookings = useMemo(
    () => bookingsByIso.get(selectedIsoDate) ?? [],
    [bookingsByIso, selectedIsoDate]
  );

  const monthTitle = useMemo(() => {
    const label = selectedDayMeta.dateObj.toLocaleDateString("es-CL", {
      month: "long",
      year: "numeric",
    });
    return label.charAt(0).toUpperCase() + label.slice(1);
  }, [selectedDayMeta]);

  const selectedDayFullLabel = useMemo(() => {
    const label = selectedDayMeta.dateObj.toLocaleDateString("es-CL", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    return label.charAt(0).toUpperCase() + label.slice(1);
  }, [selectedDayMeta]);

  function handleShiftWeek(deltaWeeks: number) {
    setWeekStart((prev) => {
      const next = new Date(prev);
      next.setDate(prev.getDate() + deltaWeeks * 7);
      setSelectedIsoDate(toIsoDate(next));
      return next;
    });
  }

  function handleGoToday() {
    const now = new Date();
    setWeekStart(getMondayOfWeek(now));
    setSelectedIsoDate(toIsoDate(now));
  }

  return (
    <div className="grid lg:grid-cols-[260px_1fr] gap-6 items-start">
      <aside className="grid gap-4 lg:sticky lg:top-24">
        <div
          onClick={() => onNavigate("citas")}
          className="p-5 rounded-2xl bg-[#141414] border border-white/10 hover:border-[#d4af37] transition cursor-pointer"
        >
          <span className="text-xs font-bold uppercase text-[#a3a3a3]">Total Reservas</span>
          <strong className="text-2xl block mt-1 text-[#f5f5f5]">{bookings.length} horas</strong>
          <p className="text-xs text-[#d4af37] mt-1.5">
            {pendingBookings.length} por confirmar
          </p>
        </div>

        <div
          onClick={() => onNavigate("editor")}
          className="p-5 rounded-2xl bg-[#141414] border border-white/10 hover:border-[#d4af37] transition cursor-pointer"
        >
          <span className="text-xs font-bold uppercase text-[#a3a3a3]">Personalizar Web</span>
          <strong className="text-2xl block mt-1 text-[#f5f5f5]">Editar Todo</strong>
          <p className="text-xs text-[#a3a3a3] mt-1.5">
            Logo, fotos de cortes, precios y redes
          </p>
        </div>

        <div
          onClick={() => onNavigate("dashboard")}
          className="p-5 rounded-2xl bg-[#141414] border border-white/10 hover:border-[#d4af37] transition cursor-pointer"
        >
          <span className="text-xs font-bold uppercase text-[#a3a3a3]">Reseñas</span>
          <strong className="text-2xl block mt-1 text-[#f5f5f5]">
            {pendingReviews.length} nuevas
          </strong>
          <p className="text-xs text-[#a3a3a3] mt-1.5">
            {pendingReviews.length > 0
              ? "Pendientes de aprobación"
              : "Opiniones al día"}
          </p>
        </div>
      </aside>

      <div className="grid gap-6">
        <div className="p-7 rounded-3xl bg-gradient-to-r from-[#191919] via-[#1f1212] to-[#191919] border border-[#d4af37]/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#d4af37]">
              Panel de Control
            </span>
            <h2 className="text-3xl md:text-4xl mt-1 text-[#f5f5f5]">
              ¡Hola, {config.barberName}! 💈
            </h2>
            <p className="text-sm mt-2 max-w-xl text-[#a3a3a3]">
              Revisa tus horas agendadas del día, sube fotos de tus últimos cortes al carrusel y
              actualiza tus tarifas cuando quieras.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("citas")}
            className="button self-start md:self-center"
          >
            Ver reservas <Icon name="arrow" size={18} />
          </button>
        </div>

        <section className="p-6 rounded-3xl bg-[#141414] border border-white/10 grid gap-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg sm:text-xl font-bold text-[#d4af37]">{monthTitle}</h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleShiftWeek(-1)}
                aria-label="Semana anterior"
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 text-white font-bold grid place-items-center transition cursor-pointer"
              >
                &lt;
              </button>
              <button
                type="button"
                onClick={handleGoToday}
                className="px-3.5 py-1.5 rounded-xl bg-[#b91c1c] hover:bg-[#991b1b] text-white font-bold text-xs transition cursor-pointer"
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => handleShiftWeek(1)}
                aria-label="Semana siguiente"
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 text-white font-bold grid place-items-center transition cursor-pointer"
              >
                &gt;
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center border-b border-white/10 pb-4">
            {weekDays.map((day) => {
              const isSelected = day.iso === selectedIsoDate;
              return (
                <button
                  key={day.iso}
                  type="button"
                  onClick={() => setSelectedIsoDate(day.iso)}
                  className="flex flex-col items-center gap-1.5 py-1.5 rounded-2xl transition cursor-pointer group"
                >
                  <span className="text-[11px] font-bold text-[#a3a3a3] group-hover:text-white">
                    {day.letter}
                  </span>
                  <span
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full grid place-items-center text-sm font-bold transition ${
                      isSelected
                        ? "bg-[#b91c1c] text-white border border-[#d4af37]"
                        : day.isToday
                        ? "ring-2 ring-[#d4af37] text-[#d4af37]"
                        : "text-white group-hover:bg-white/10"
                    }`}
                  >
                    {day.dayNumber}
                  </span>
                  <span className="h-1.5 flex items-center justify-center">
                    {day.hasBookings && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs sm:text-sm text-[#c9b38c] font-bold">
            <span>{selectedDayFullLabel}</span>
            <span className="text-[#d4af37]">
              {selectedDayBookings.length}{" "}
              {selectedDayBookings.length === 1 ? "hora agendada" : "horas agendadas"}
            </span>
          </div>

          {selectedDayBookings.length === 0 ? (
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 text-center text-xs sm:text-sm text-[#a3a3a3]">
              No hay clientes agendados para este día.
            </div>
          ) : (
            <div className="grid gap-3">
              {selectedDayBookings.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl bg-[#191919] border border-white/10 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="grid gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#b91c1c]/25 border border-[#b91c1c] text-[#fca5a5] text-xs font-bold">
                        {b.time}
                      </span>
                      <span className="text-xs text-[#d4af37] font-semibold">{b.id}</span>
                    </div>
                    <strong className="text-sm sm:text-base font-bold text-white">
                      {b.clientName} — {b.phone}
                    </strong>
                    {b.selectedServices && b.selectedServices.length > 0 && (
                      <span className="text-xs text-[#a3a3a3]">
                        {b.selectedServices.map((s) => s.title).join(" + ")}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                        b.status === "confirmada"
                          ? "bg-emerald-950 text-emerald-300 border border-emerald-500/40"
                          : "bg-amber-950 text-amber-300 border border-amber-500/40"
                      }`}
                    >
                      {b.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate("citas")}
                      className="px-3 py-1.5 rounded-xl bg-white text-[#0a0a0a] hover:bg-[#d4af37] text-xs font-bold transition cursor-pointer"
                    >
                      Gestionar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}