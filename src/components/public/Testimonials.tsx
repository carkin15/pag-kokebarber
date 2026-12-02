import { FormEvent, useState } from "react";
import { TestimonialItem } from "../../types/project";

export function Testimonials({
  testimonials,
  onAddTestimonial,
}: {
  testimonials: TestimonialItem[];
  onAddTestimonial: (t: TestimonialItem) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [sentNotice, setSentNotice] = useState(false);

  const approvedList = testimonials.filter((t) => t.approved);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") || "").trim();
    const detail = String(form.get("detail") || "").trim();
    const quote = String(form.get("quote") || "").trim();

    if (!name || !quote) return;

    const initials = name
      .split(" ")
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("");

    onAddTestimonial({
      id: `t-${Date.now()}`,
      name,
      detail: detail || "Cliente",
      quote,
      initials: initials || "KB",
      approved: false,
      createdAt: new Date().toISOString().slice(0, 10),
    });

    setSentNotice(true);
    setShowForm(false);
    e.currentTarget.reset();
  }

  return (
    <section className="testimonials section" id="testimonios">
      <div className="section-heading centered">
        <span className="kicker">Reseñas reales</span>
        <h2>
          Lo que dicen nuestros <em>clientes</em>
        </h2>
        <div className="mt-4">
          <button
            type="button"
            onClick={() => {
              setShowForm(!showForm);
              setSentNotice(false);
            }}
            className="text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-xl bg-[#191919] border border-[#d4af37]/50 text-[#d4af37] hover:bg-[#b91c1c] hover:text-white hover:border-[#b91c1c] transition cursor-pointer"
          >
            {showForm ? "Cerrar formulario" : "+ Dejar mi opinión"}
          </button>
        </div>
      </div>

      {sentNotice && (
        <div className="max-w-xl mx-auto mb-6 p-3.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs font-semibold text-center">
          ¡Gracias por tu comentario! Se publicará en la página apenas sea aprobado por el
          barbero.
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="max-w-xl mx-auto mb-8 p-6 rounded-2xl bg-[#191919] border border-[#d4af37]/30 grid gap-3"
        >
          <h3 className="text-lg font-bold text-[#f5f5f5]">Cuéntanos cómo quedó tu corte</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              name="name"
              required
              placeholder="Tu nombre (ej. Felipe Soto)"
              className="border border-white/15 bg-[#0a0a0a] text-[#f5f5f5] rounded-xl px-3.5 py-2.5 text-sm"
            />
            <input
              name="detail"
              required
              placeholder="Servicio (ej. Fade + Barba)"
              className="border border-white/15 bg-[#0a0a0a] text-[#f5f5f5] rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <textarea
            name="quote"
            required
            rows={3}
            placeholder="Escribe aquí tu opinión..."
            className="border border-white/15 bg-[#0a0a0a] text-[#f5f5f5] rounded-xl px-3.5 py-2.5 text-sm"
          />
          <button type="submit" className="button button-small">
            Enviar opinión
          </button>
        </form>
      )}

      <div className="testimonial-grid">
        {approvedList.map((item, index) => (
          <blockquote
            key={item.id}
            className={index === 1 ? "testimonial featured" : "testimonial"}
          >
            <div>
              <div className="stars" aria-label="5 de 5 estrellas">
                ★★★★★
              </div>
              <p>“{item.quote}”</p>
            </div>
            <footer>
              <span className="avatar">{item.initials}</span>
              <span>
                <strong>{item.name}</strong>
                <small>{item.detail}</small>
              </span>
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}