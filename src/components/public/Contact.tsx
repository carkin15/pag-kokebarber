import { FormEvent, useState } from "react";
import { sendContactEmail } from "../../services/emailService";
import { SiteConfig } from "../../types/project";
import { Icon } from "../common/Icon";

export function Contact({ config }: { config: SiteConfig }) {
  const [contactSent, setContactSent] = useState(false);
  const [contactOk, setContactOk] = useState(false);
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
    setContactOk(res.ok);

    if (res.ok) {
      setStatusMsg(`¡Gracias, ${name}! Tu mensaje fue enviado a ${config.brandName}.`);
      formEl.reset();
    } else {
      setStatusMsg(
        "No pudimos enviar tu mensaje por correo en este momento. Escríbenos directo por WhatsApp para responderte más rápido."
      );
    }
  }

  return (
    <section className="contact section" id="contacto">
      <div className="section-heading">
        <div>
          <span className="kicker">Ubicación & Redes</span>
          <h2>
            Encuéntranos en <em>{config.brandName}</em>
          </h2>
        </div>
        <p>
          ¿Tienes alguna duda sobre un corte, disponibilidad o atención a domicilio/eventos?
          Escríbenos directo o revisa nuestra ubicación.
        </p>
      </div>

      <div className="contact-layout">
        <div className="contact-channels">
          <a
            href={`https://wa.me/${config.whatsappNumber}`}
            target="_blank"
            rel="noreferrer"
          >
            <span className="channel-icon">
              <Icon name="whatsapp" />
            </span>
            <span>
              <strong>WhatsApp directo</strong>
              <small>Consultas rápidas por chat</small>
            </span>
            <Icon name="arrow" size={19} />
          </a>

          <a href={`tel:${config.whatsappNumber}`}>
            <span className="channel-icon">
              <Icon name="phone" />
            </span>
            <span>
              <strong>Teléfono</strong>
              <small>{config.phoneDisplay}</small>
            </span>
            <Icon name="arrow" size={19} />
          </a>

          <a
            href={config.googleMapsUrl || "https://maps.google.com"}
            target="_blank"
            rel="noreferrer"
          >
            <span className="channel-icon">
              <Icon name="map" />
            </span>
            <span>
              <strong>Cómo llegar</strong>
              <small>{config.addressText}</small>
            </span>
            <Icon name="arrow" size={19} />
          </a>

          <a href={`mailto:${config.adminEmail}`}>
            <span className="channel-icon">
              <Icon name="mail" />
            </span>
            <span>
              <strong>Correo electrónico</strong>
              <small>{config.adminEmail}</small>
            </span>
            <Icon name="arrow" size={19} />
          </a>

          <div className="social-row">
            <span>Síguenos en redes</span>
            {config.instagramUrl && (
              <a
                href={config.instagramUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <Icon name="instagram" />
              </a>
            )}
            {config.tiktokUrl && (
              <a
                href={config.tiktokUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
              >
                <Icon name="tiktok" />
              </a>
            )}
          </div>
        </div>

        <form className="contact-form" onSubmit={(e) => void handleContactSubmit(e)}>
          <div className="form-grid">
            <label>
              Nombre completo
              <input name="name" required placeholder="Tu nombre" />
            </label>
            <label>
              WhatsApp o correo
              <input name="contactInfo" required placeholder="¿Cómo te respondemos?" />
            </label>
            <label className="full">
              Motivo
              <select name="reason" required defaultValue="">
                <option value="" disabled>
                  Selecciona una opción
                </option>
                <option value="Consulta sobre corte o estilo">
                  Consulta sobre corte o estilo
                </option>
                <option value="Consulta sobre horarios">Consulta sobre horarios</option>
                <option value="Atención especial / eventos">
                  Atención especial / eventos
                </option>
              </select>
            </label>
            <label className="full">
              Mensaje
              <textarea
                name="message"
                required
                rows={4}
                placeholder="Escribe tu mensaje aquí..."
              />
            </label>
          </div>
          <button className="button" type="submit" disabled={sending}>
            {sending ? "Enviando mensaje..." : "Enviar mensaje"} <Icon name="arrow" size={19} />
          </button>
          {contactSent && (
            <div className={`form-message ${contactOk ? "success" : "error"}`}>
              {statusMsg}
            </div>
          )}
        </form>
      </div>
    </section>
  );
}