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
  const pendingPayments = bookings.filter((b) => b.paymentStatus === "pendiente");
  const pendingReviews = testimonials.filter((t) => !t.approved);

  const bookingsByIso = useMemo(() => {
    const map = new Map<string, BookingItem[]>();
    for (const item of bookings) {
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
    <div className="grid lg:grid-cols-[270px_1fr] gap-6 items-start">
      <aside className="grid gap-4 lg:sticky lg:top-6">
        <div
          onClick={() => onNavigate("citas")}
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-[#2d3748] transition cursor-pointer"
        >
          <span className="text-xs font-extrabold uppercase text-slate-400">Agenda total</span>
          <strong className="text-2xl block mt-1 text-[#2d3748]">{bookings.length} citas</strong>
          <p className="text-xs text-slate-500 mt-1.5">
            {pendingPayments.length} con abono por verificar
          </p>
        </div>

        <div
          onClick={() => onNavigate("editor")}
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-[#2d3748] transition cursor-pointer"
        >
          <span className="text-xs font-extrabold uppercase text-slate-400">Personalización</span>
          <strong className="text-2xl block mt-1 text-[#2d3748]">Editar Web</strong>
          <p className="text-xs text-slate-500 mt-1.5">
            Personajes, horarios, precios y datos bancarios
          </p>
        </div>

        <div
          onClick={() => onNavigate("dashboard")}
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-[#2d3748] transition cursor-pointer"
        >
          <span className="text-xs font-extrabold uppercase text-slate-400">Comunidad</span>
          <strong className="text-2xl block mt-1 text-[#2d3748]">
            {pendingReviews.length} opiniones
          </strong>
          <p className="text-xs text-slate-500 mt-1.5">
            {pendingReviews.length > 0
              ? "Pendientes de aprobación"
              : "Todos los testimonios al día"}
          </p>
        </div>
      </aside>

      <div className="grid gap-6">
        <div className="p-7 rounded-3xl bg-gradient-to-r from-[#bee3f8] to-[#98d8aa] text-[#2d3748] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest opacity-80">
              Bienvenida de vuelta
            </span>
            <h2 className="text-3xl md:text-4xl mt-1">¡Hola, {config.teacherName}! 🌿</h2>
            <p className="text-sm mt-2 max-w-xl font-medium">
              Desde aquí puedes revisar tus reservas agendadas, validar transferencias, editar los
              personajes y ver cómo interactúan las familias con tu página.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("citas")}
            className="button self-start md:self-center"
          >
            Ver mis citas <Icon name="arrow" size={18} />
          </button>
        </div>

        {pendingBookings.length > 0 && (
          <div className="p-5 rounded-2xl bg-[#ff7a6e]/15 border border-[#ff7a6e] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#ff7a6e] text-white grid place-items-center font-bold">
                {pendingBookings.length}
              </span>
              <div>
                <strong className="text-sm block text-[#2d3748]">
                  Tienes {pendingBookings.length}{" "}
                  {pendingBookings.length === 1 ? "reserva pendiente" : "reservas pendientes"} por
                  revisar
                </strong>
                <span className="text-xs text-slate-600">
                  Verifica el comprobante o pago y confirma el cupo a la familia.
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("citas")}
              className="px-4 py-2 rounded-xl bg-[#2d3748] text-white text-xs font-bold cursor-pointer"
            >
              Revisar ahora
            </button>
          </div>
        )}

        <section className="p-6 rounded-3xl bg-[#2d3748] text-white grid gap-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg sm:text-xl font-extrabold text-[#98d8aa]">{monthTitle}</h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleShiftWeek(-1)}
                aria-label="Semana anterior"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white font-extrabold grid place-items-center transition cursor-pointer"
              >
                &lt;
              </button>
              <button
                type="button"
                onClick={handleGoToday}
                className="px-3.5 py-1.5 rounded-xl bg-[#98d8aa] hover:bg-[#84cf99] text-[#2d3748] font-extrabold text-xs transition cursor-pointer"
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => handleShiftWeek(1)}
                aria-label="Semana siguiente"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white font-extrabold grid place-items-center transition cursor-pointer"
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
                  <span className="text-[11px] font-bold text-slate-300 group-hover:text-white">
                    {day.letter}
                  </span>
                  <span
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full grid place-items-center text-sm font-extrabold transition ${
                      isSelected
                        ? "bg-[#98d8aa] text-[#2d3748]"
                        : day.isToday
                        ? "ring-2 ring-[#bee3f8] text-[#bee3f8]"
                        : "text-white group-hover:bg-white/10"
                    }`}
                  >
                    {day.dayNumber}
                  </span>
                  <span className="h-1.5 flex items-center justify-center">
                    {day.hasBookings && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? "bg-[#2d3748]" : "bg-[#98d8aa]"
                        }`}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-200 font-bold">
            <span>{selectedDayFullLabel}</span>
            <span className="text-[#bee3f8]">
              {selectedDayBookings.length}{" "}
              {selectedDayBookings.length === 1 ? "cita programada" : "citas programadas"}
            </span>
          </div>

          {selectedDayBookings.length === 0 ? (
            <div className="p-5 rounded-2xl bg-white/5 border border-white/10 text-center text-xs sm:text-sm text-slate-300">
              No hay citas agendadas para este día. Usa las flechas{" "}
              <strong className="text-[#98d8aa]">&lt;</strong> /{" "}
              <strong className="text-[#98d8aa]">&gt;</strong> para cambiar de semana.
            </div>
          ) : (
            <div className="grid gap-3">
              {selectedDayBookings.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl bg-white/10 border border-white/10 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="grid gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#98d8aa]/20 text-[#98d8aa] text-xs font-extrabold">
                        {b.time}
                      </span>
                      <span className="text-xs text-slate-300 font-semibold">
                        {b.type === "family" ? "Familia" : "Institución"} • {b.count} cupos
                      </span>
                    </div>
                    <strong className="text-sm sm:text-base font-extrabold text-white">
                      {b.guardian} — {b.childOrInstitution}
                    </strong>
                    {b.ageOrLevel && (
                      <span className="text-xs text-slate-300">{b.ageOrLevel}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                        b.status === "confirmada"
                          ? "bg-[#98d8aa] text-[#2d3748]"
                          : "bg-[#bee3f8] text-[#2d3748]"
                      }`}
                    >
                      {b.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate("citas")}
                      className="px-3 py-1.5 rounded-xl bg-white text-[#2d3748] hover:bg-slate-100 text-xs font-extrabold transition cursor-pointer"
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