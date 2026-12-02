import emailjs from "@emailjs/browser";
import { BookingItem, SiteConfig } from "../types/project";

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || "";
const TEMPLATE_ADMIN = import.meta.env.VITE_EMAILJS_TEMPLATE_ADMIN || "";
const TEMPLATE_CLIENT = import.meta.env.VITE_EMAILJS_TEMPLATE_CLIENT || "";
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "";

export async function sendBookingEmails(
  booking: BookingItem,
  config: SiteConfig
): Promise<{ ok: boolean; error?: string }> {
  if (!SERVICE_ID || !PUBLIC_KEY || SERVICE_ID === "tu_service_id_aqui") {
    return { ok: false, error: "Faltan claves en .env" };
  }

  const childrenSummary =
    booking.type === "family"
      ? `Niños/as: ${booking.childOrInstitution} (${booking.ageOrLevel}) | `
      : `Institución: ${booking.childOrInstitution} (${booking.ageOrLevel}) | `;

  const templateParams = {
    to_email: config.adminEmail,
    nombre_proyecto: config.brandName,
    tipo_reserva: booking.type === "family" ? "Sesión Familiar" : "Institución Educativa",
    nombre_contacto: booking.guardian,
    ninos_o_institucion: booking.childOrInstitution,
    edades_o_nivel: booking.ageOrLevel,
    correo_visitante: booking.email,
    telefono: booking.phone,
    fecha: booking.date,
    horario: booking.time,
    cantidad: String(booking.count),
    metodo_pago:
      booking.paymentMethod === "transferencia"
        ? "Transferencia Bancaria"
        : "Tarjeta / Mercado Pago",
    mensaje: `${childrenSummary}${booking.message || "Sin observaciones adicionales"}`,
    datos_bancarios: config.bankDetails,
  };

  try {
    if (TEMPLATE_ADMIN && TEMPLATE_ADMIN !== "tu_template_id_admin_aqui") {
      await emailjs.send(SERVICE_ID, TEMPLATE_ADMIN, templateParams, PUBLIC_KEY);
    }
    if (TEMPLATE_CLIENT && TEMPLATE_CLIENT !== "tu_template_id_cliente_aqui") {
      await emailjs.send(SERVICE_ID, TEMPLATE_CLIENT, templateParams, PUBLIC_KEY);
    }
    return { ok: true };
  } catch (err) {
    console.error("Error enviando correos con EmailJS:", err);
    return { ok: false, error: "No se pudo conectar con EmailJS" };
  }
}

export async function sendContactEmail(
  data: {
    name: string;
    contactInfo: string;
    reason: string;
    message: string;
  },
  config: SiteConfig
): Promise<{ ok: boolean; error?: string }> {
  if (!SERVICE_ID || !PUBLIC_KEY || SERVICE_ID === "tu_service_id_aqui") {
    return { ok: false, error: "Faltan claves de EmailJS en .env" };
  }

  const templateParams = {
    to_email: config.adminEmail,
    nombre_proyecto: config.brandName,
    tipo_reserva: `Consulta Web: ${data.reason}`,
    nombre_contacto: data.name,
    ninos_o_institucion: data.reason,
    edades_o_nivel: "Consulta desde sección Contacto",
    correo_visitante: data.contactInfo,
    telefono: data.contactInfo,
    fecha: new Date().toLocaleDateString("es-CL"),
    horario: "Contacto directo",
    cantidad: "-",
    metodo_pago: "-",
    mensaje: data.message,
    datos_bancarios: "",
  };

  try {
    if (TEMPLATE_ADMIN && TEMPLATE_ADMIN !== "tu_template_id_admin_aqui") {
      await emailjs.send(SERVICE_ID, TEMPLATE_ADMIN, templateParams, PUBLIC_KEY);
    }
    return { ok: true };
  } catch (err) {
    console.error("Error enviando consulta de contacto:", err);
    return { ok: false, error: "No se pudo enviar el correo" };
  }
}