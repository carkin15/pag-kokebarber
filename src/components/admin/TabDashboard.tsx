import { BookingItem, SiteMetrics, TestimonialItem } from "../../types/project";

export function TabDashboard({
  metrics,
  bookings,
  testimonials,
  onUpdateTestimonials,
}: {
  metrics: SiteMetrics;
  bookings: BookingItem[];
  testimonials: TestimonialItem[];
  onUpdateTestimonials: (list: TestimonialItem[]) => void;
}) {
  const sortedChars = Object.entries(metrics.characterClicks).sort((a, b) => b[1] - a[1]);
  const maxClicks = sortedChars[0]?.[1] || 1;

  function toggleApprove(id: string) {
    const updated = testimonials.map((t) =>
      t.id === id ? { ...t, approved: !t.approved } : t
    );
    onUpdateTestimonials(updated);
  }

  function removeTestimonial(id: string) {
    onUpdateTestimonials(testimonials.filter((t) => t.id !== id));
  }

  return (
    <div className="grid gap-8">
      <div>
        <h2 className="text-2xl text-[#2d3748]">Estadísticas y Comunidad</h2>
        <p className="text-xs text-slate-500">
          Métricas reales de visitas, interés en personajes y moderación de testimonios.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200">
          <span className="text-xs font-bold text-slate-400 uppercase">Visitas a la web</span>
          <strong className="text-3xl block mt-1 text-[#2d3748]">{metrics.pageViews}</strong>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200">
          <span className="text-xs font-bold text-slate-400 uppercase">Clics en Reservar</span>
          <strong className="text-3xl block mt-1 text-[#2d3748]">{metrics.bookingClicks}</strong>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200">
          <span className="text-xs font-bold text-slate-400 uppercase">Citas Registradas</span>
          <strong className="text-3xl block mt-1 text-[#2d3748]">{bookings.length}</strong>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-white border border-slate-200 grid gap-4">
        <h3 className="text-lg font-bold text-[#2d3748]">
          Personajes más escuchados por los niños
        </h3>
        <div className="grid gap-3">
          {sortedChars.map(([name, count]) => (
            <div key={name} className="grid grid-cols-[130px_1fr_45px] items-center gap-3 text-xs">
              <strong className="text-[#2d3748]">{name}</strong>
              <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-[#98d8aa] rounded-full"
                  style={{ width: `${Math.round((count / maxClicks) * 100)}%` }}
                />
              </div>
              <span className="font-bold text-right text-slate-600">{count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-white border border-slate-200 grid gap-4">
        <h3 className="text-lg font-bold text-[#2d3748]">
          Opiniones y Testimonios de Familias ({testimonials.length})
        </h3>
        <div className="grid gap-3">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="text-xs">
                <strong className="text-sm text-[#2d3748]">
                  {t.name} <span className="font-normal text-slate-500">({t.detail})</span>
                </strong>
                <p className="text-slate-600 mt-1">“{t.quote}”</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleApprove(t.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    t.approved
                      ? "bg-[#98d8aa] text-[#2d3748]"
                      : "bg-amber-200 text-amber-900"
                  }`}
                >
                  {t.approved ? "✓ Publicado" : "Aprobar y Publicar"}
                </button>
                <button
                  type="button"
                  onClick={() => removeTestimonial(t.id)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#ff7a6e] cursor-pointer"
                >
                  Borrar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
