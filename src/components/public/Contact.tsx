import { FormEvent, useState } from "react";
import { sendContactEmail } from "../../services/emailService";
import { SiteConfig } from "../../types/project";
import { Icon } from "../common/Icon";

export function Contact({ config }: { config: SiteConfig }) {
  const [contactSent, setContactSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  async function handleContactSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const formData = new FormData(formEl);

    const name = String(formData.get("name") || "").trim();
    const contactInfo = String(formData.get("contactInfo") || "").trim();
    const reason = String(formData.get("reason") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !contactInfo || !message) return;

    setSending(true);
    setContactSent(false);

    const res = await sendContactEmail({ name, contactInfo, reason, message }, config);

    setSending(false);
    setContactSent(true);
    setStatusMsg(
      res.ok
        ? `¡Gracias, ${name}! Tu mensaje fue enviado a ${config.adminEmail}.`
        : `¡Gracias, ${name}! Tu mensaje quedó registrado. También puedes escribirnos directo a ${config.adminEmail}.`
    );
    formEl.reset();
  }

  return (
    <section className="contact section" id="contacto">
      <div className="section-heading">
        <div>
          <span className="kicker">Encuéntranos</span>
          <h2>¡Hablemos y conectemos!</h2>
        </div>
        <p>
          ¿Tienes dudas sobre las sesiones o quieres coordinar una visita a tu colegio? Escríbenos
          por cualquiera de nuestros canales.
        </p>
      </div>
      <div className="contact-layout">
        <div className="contact-channels">
          <a
            href={`https://wa.me/${config.whatsappNumber}`}
            target="_blank"
            rel="noreferrer"
          >
            <span className="channel-icon whatsapp">
              <Icon name="whatsapp" />
            </span>
            <span>
              <strong>WhatsApp directo</strong>
              <small>Conversemos por chat</small>
            </span>
            <Icon name="arrow" size={19} />
          </a>
          <a href={`tel:${config.whatsappNumber}`}>
            <span className="channel-icon phone">
              <Icon name="phone" />
            </span>
            <span>
              <strong>Llámanos</strong>
              <small>{config.phoneDisplay}</small>
            </span>
            <Icon name="arrow" size={19} />
          </a>
          <a href={`mailto:${config.adminEmail}`}>
            <span className="channel-icon mail">
              <Icon name="mail" />
            </span>
            <span>
              <strong>Correo electrónico</strong>
              <small>{config.adminEmail}</small>
            </span>
            <Icon name="arrow" size={19} />
          </a>
          <div className="social-row">
            <span>Síguenos y comparte</span>
            <a
              href={config.instagramUrl || "https://instagram.com"}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <Icon name="instagram" />
            </a>
          </div>
        </div>
        <form className="contact-form" onSubmit={(e) => void handleContactSubmit(e)}>
          <div className="form-grid">
            <label>
              Nombre completo
              <input name="name" required placeholder="Tu nombre" />
            </label>
            <label>
              Correo o WhatsApp
              <input name="contactInfo" required placeholder="¿Cómo te contactamos?" />
            </label>
            <label className="full">
              Motivo
              <select name="reason" required defaultValue="">
                <option value="" disabled>
                  Selecciona una opción
                </option>
                <option value="Duda general">Duda general</option>
                <option value="Consulta sobre abonos">Consulta sobre abonos</option>
                <option value="Solicitud para escuela o jardín">
                  Solicitud para escuela o jardín
                </option>
              </select>
            </label>
            <label className="full">
              Mensaje
              <textarea name="message" required rows={4} placeholder="Escribe tu mensaje aquí" />
            </label>
          </div>
          <button className="button" type="submit" disabled={sending}>
            {sending ? "Enviando mensaje..." : "Enviar mensaje"} <Icon name="arrow" size={19} />
          </button>
          {contactSent && <div className="form-message success">{statusMsg}</div>}
        </form>
      </div>
    </section>
  );
}