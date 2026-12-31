import {
  BookingItem,
  GalleryItem,
  ServiceItem,
  SiteConfig,
  SiteMetrics,
  TestimonialItem,
} from "../types/project";

export const DEFAULT_CONFIG: SiteConfig = {
  barberName: "Koke",
  brandName: "KOKE BARBER",
  brandTagline: "The Best Shave Parlor",
  logoUrl: "",
  barberPhotoUrl: "",
  heroEyebrow: "Precisión clásica & estilo moderno",
  heroTitle: "Tu mejor imagen,",
  heroHighlight: "corte a corte.",
  heroSubtitle:
    "Barbería clásica especializada en fades limpios, cortes a tijera y ritual de barba con toalla caliente. Agenda tu hora sin esperas.",
  aboutKicker: "Quiénes somos",
  aboutTitle: "Tradición de barbería con",
  aboutHighlight: "detalle y carácter",
  aboutSubtitle:
    "Más que un corte de pelo, un espacio pensado para que salgas renovado, con asesoría según tu tipo de rostro y cabello.",
  storyKicker: "El barbero detrás de la silla",
  storyTitle: "Pasión por el oficio y la navaja",
  storyDescription:
    "Cada servicio se trabaja sin apuros, cuidando las transiciones, los contornos y la higiene de cada herramienta para garantizar un acabado impecable.",
  scheduleWeekdaysText: "Martes a Viernes: 10:30 a 20:00 hrs",
  scheduleWeekendText: "Sábados: 10:00 a 19:00 hrs",
  addressText: "Peñaflor, Región Metropolitana (actualizar dirección exacta en panel)",
  googleMapsUrl: "https://maps.google.com/?q=Penaflor,Chile",
  paymentPolicyText:
    "Puedes reservar pagando en el local al terminar tu corte o asegurar tu bloque mediante transferencia / pago online.",
  requireDeposit: false,
  basePriceCLP: 12000,
  maxCapacityPerSlot: 1,
  adminEmail: "kokebarber@ejemplo.cl",
  whatsappNumber: "56900000000",
  phoneDisplay: "+56 9 0000 0000",
  instagramUrl: "https://instagram.com",
  tiktokUrl: "https://tiktok.com",
  bankDetails:
    "BancoEstado - CuentaRUT\nTitular: Koke Barber\nRUT: 12.345.678-9\nN° Cuenta: 12345678\nCorreo: kokebarber@ejemplo.cl",
  mercadoPagoLink: "https://link.mercadopago.cl/tu-link",
  enableMercadoPago: true,
  enableTransbank: false,
  transbankCommerceCode: "",
  enableKhipu: false,
  khipuPaymentLink: "",
  adminPassword: "",
};

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: "g1",
    title: "Mid Fade Texturizado",
    category: "Degradado",
    badge: "Top Corte",
    description: "Degradado medio limpio con textura natural en la parte superior.",
    active: true,
    order: 1,
  },
  {
    id: "g2",
    title: "Corte Clásico & Barba",
    category: "Combo",
    badge: "Clásico",
    description: "Peinado lateral definido acompañado de perfilado de barba a navaja.",
    active: true,
    order: 2,
  },
  {
    id: "g3",
    title: "Low Taper Fade",
    category: "Degradado",
    badge: "Tendencia",
    description: "Terminación sutil en patillas y nuca manteniendo volumen natural.",
    active: true,
    order: 3,
  },
  {
    id: "g4",
    title: "Ritual Barba & Toalla Caliente",
    category: "Barba",
    badge: "Premium",
    description: "Vaporización, aceites esenciales, perfilado exacto e hidratación.",
    active: true,
    order: 4,
  },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: "s1",
    title: "Corte Clásico o Fade",
    duration: "45 min",
    description: "Asesoría, corte a máquina y tijera, lavado y peinado con productos premium.",
    tag: "Más pedido",
    icon: "scissors",
    price: 12000,
  },
  {
    id: "s2",
    title: "Combo Corte + Barba",
    duration: "60 min",
    description: "Corte completo más diseño y perfilado de barba con ritual de toalla caliente.",
    tag: "Completo",
    icon: "crown",
    price: 17000,
  },
  {
    id: "s3",
    title: "Perfilado de Barba",
    duration: "30 min",
    description: "Rebaje, marcación a navaja, toalla caliente y aceite hidratante.",
    tag: "Ritual",
    icon: "razor",
    price: 8000,
  },
  {
    id: "s4",
    title: "Corte + Barba + Cejas",
    duration: "70 min",
    description: "Servicio integral de imagen masculina con limpieza y perfilado de cejas.",
    tag: "Full VIP",
    icon: "spark",
    price: 19000,
  },
  {
    id: "s5",
    title: "Corte Infantil / Escolar",
    duration: "35 min",
    description: "Corte prolijo y cómodo para niños y jóvenes.",
    tag: "Juvenil",
    icon: "star",
    price: 10000,
  },
  {
    id: "s6",
    title: "Perfilado de Cejas",
    duration: "15 min",
    description: "Limpieza natural a navaja o tijera para enmarcar la mirada.",
    tag: "Detalle",
    icon: "check",
    price: 3000,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "t1",
    quote:
      "Excelente mano para los fades, súper puntual y el ambiente del local es de primera. Totalmente recomendado.",
    name: "Matías Contreras",
    detail: "Cliente frecuente",
    initials: "MC",
    approved: true,
    createdAt: "2026-11-10",
  },
  {
    id: "t2",
    quote:
      "El combo corte más barba con toalla caliente es otro nivel. Se toma el tiempo necesario para que quede perfecto.",
    name: "Sebastián Rojas",
    detail: "Combo Corte + Barba",
    initials: "SR",
    approved: true,
    createdAt: "2026-11-15",
  },
  {
    id: "t3",
    quote:
      "Fácil agendar por la página, llegas a tu hora y te atienden al tiro. Sin duda mi barbería fija.",
    name: "Diego Morales",
    detail: "Cliente",
    initials: "DM",
    approved: true,
    createdAt: "2026-11-20",
  },
];

export const DEFAULT_BOOKINGS: BookingItem[] = [];

export const DEFAULT_METRICS: SiteMetrics = {
  pageViews: 0,
  bookingClicks: 0,
  sectionViews: {},
};