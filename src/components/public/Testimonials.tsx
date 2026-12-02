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
      detail: detail || "Familia participante",
      quote,
      initials: initials || "AN",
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
        <span className="kicker">Experiencias que nos inspiran</span>
        <h2>Lo que dicen las familias y docentes</h2>
        <div className="mt-4">
          <button
            type="button"
            onClick={() => {
              setShowForm(!showForm);
              setSentNotice(false);
            }}
            className="text-xs font-bold px-4 py-2 rounded-full bg-white text-[#2d3748] shadow-sm hover:bg-[#98d8aa] transition cursor-pointer"
          >
            {showForm ? "Cerrar formulario" : "+ Dejar mi experiencia"}
          </button>
        </div>
      </div>

      {sentNotice && (
        <div className="max-w-xl mx-auto mb-6 p-3 rounded-xl bg-[#98d8aa] text-[#2d3748] text-xs font-bold text-center">
          ¡Gracias por compartir tu experiencia! Tu comentario fue enviado y aparecerá en la web
          apenas sea revisado por la profesional.
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="max-w-xl mx-auto mb-8 p-6 rounded-2xl bg-white shadow-md grid gap-3"
        >
          <h3 className="text-lg font-bold">Cuéntanos cómo fue tu experiencia</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              name="name"
              required
              placeholder="Tu nombre (ej. Camila Soto)"
              className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
            />
            <input
              name="detail"
              required
              placeholder="Ej. Mamá de Tomás, 6 años"
              className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <textarea
            name="quote"
            required
            rows={3}
            placeholder="Escribe aquí tu testimonio..."
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
          <button type="submit" className="button button-small">
            Enviar testimonio
          </button>
        </form>
      )}

      <div className="testimonial-grid">
        {approvedList.map((item, index) => (
          <blockquote
            key={item.id}
            className={index === 1 ? "testimonial featured" : "testimonial"}
          >
            <div className="stars" aria-label="5 de 5 estrellas">
              ★★★★★
            </div>
            <p>“{item.quote}”</p>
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
