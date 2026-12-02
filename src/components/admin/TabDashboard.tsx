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
        <h2 className="text-2xl text-[#f5f5f5]">Opiniones y Resumen</h2>
        <p className="text-xs text-[#a3a3a3]">
          Aprueba o elimina los comentarios que dejan los clientes en la web.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#141414] border border-white/10">
          <span className="text-xs font-bold text-[#a3a3a3] uppercase">Visitas a la web</span>
          <strong className="text-3xl block mt-1 text-[#f5f5f5]">{metrics.pageViews}</strong>
        </div>
        <div className="p-5 rounded-2xl bg-[#141414] border border-white/10">
          <span className="text-xs font-bold text-[#a3a3a3] uppercase">Clics en Reservar</span>
          <strong className="text-3xl block mt-1 text-[#d4af37]">{metrics.bookingClicks}</strong>
        </div>
        <div className="p-5 rounded-2xl bg-[#141414] border border-white/10">
          <span className="text-xs font-bold text-[#a3a3a3] uppercase">Horas Agendadas</span>
          <strong className="text-3xl block mt-1 text-[#f5f5f5]">{bookings.length}</strong>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-[#141414] border border-white/10 grid gap-4">
        <h3 className="text-lg font-bold text-[#d4af37]">
          Opiniones de Clientes ({testimonials.length})
        </h3>
        <div className="grid gap-3">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="p-4 rounded-2xl bg-[#191919] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="text-xs">
                <strong className="text-sm text-[#f5f5f5]">
                  {t.name} <span className="font-normal text-[#c9b38c]">({t.detail})</span>
                </strong>
                <p className="text-[#a3a3a3] mt-1">“{t.quote}”</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleApprove(t.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    t.approved
                      ? "bg-emerald-800 text-white"
                      : "bg-[#d4af37] text-[#0a0a0a]"
                  }`}
                >
                  {t.approved ? "✓ Publicada" : "Aprobar y Publicar"}
                </button>
                <button
                  type="button"
                  onClick={() => removeTestimonial(t.id)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-red-400 hover:bg-[#b91c1c]/20 cursor-pointer"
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