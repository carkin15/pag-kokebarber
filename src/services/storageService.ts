import {
  BookingHoldItem,
  BookingItem,
  GalleryItem,
  ServiceItem,
  SiteConfig,
  SiteMetrics,
  TestimonialItem,
} from "../types/project";
import { getBookingSessionToken, hasSupabase, supabase } from "./supabaseClient";

const KEYS = {
  CONFIG: "kokebarber_config_v1",
  GALLERY: "kokebarber_gallery_v1",
  SERVICES: "kokebarber_services_v1",
  TESTIMONIALS: "kokebarber_testimonials_v1",
  BOOKINGS: "kokebarber_bookings_v1",
  HOLDS: "kokebarber_booking_holds_v1",
  METRICS: "kokebarber_metrics_v1",
};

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

const DEFAULT_BOOKINGS: BookingItem[] = [];

const DEFAULT_METRICS: SiteMetrics = {
  pageViews: 0,
  bookingClicks: 0,
  sectionViews: {},
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn(`No se pudo cachear ${key} en localStorage:`, err);
  }
  window.dispatchEvent(new Event("kokebarber-storage-updated"));
}

async function deleteRemovedIds(table: string, currentIds: string[]): Promise<void> {
  if (!hasSupabase || !supabase) return;
  const { data: existingRows, error: selectError } = await supabase
    .from(table)
    .select("id");
  if (selectError) throw new Error(selectError.message);

  const keepSet = new Set(currentIds);
  const removedIds = (existingRows || [])
    .map((r: { id: string }) => r.id)
    .filter((id) => !keepSet.has(id));

  if (removedIds.length > 0) {
    const { error: deleteError } = await supabase
      .from(table)
      .delete()
      .in("id", removedIds);
    if (deleteError) throw new Error(deleteError.message);
  }
}

function mapBookingToRow(b: BookingItem) {
  return {
    id: b.id,
    client_name: b.clientName,
    phone: b.phone,
    email: b.email,
    date: b.date,
    time: b.time,
    count: b.count,
    message: b.message,
    selected_services: b.selectedServices || [],
    total_price: b.totalPrice || 0,
    deposit_amount: b.depositAmount || 0,
    transfer_sender_name: b.transferSenderName || null,
    payment_method: b.paymentMethod,
    payment_status: b.paymentStatus,
    status: b.status,
    receipt_image: b.receiptImage || null,
    created_at: b.createdAt,
  };
}

function mapTestimonialToRow(t: TestimonialItem) {
  return {
    id: t.id,
    quote: t.quote,
    name: t.name,
    detail: t.detail,
    initials: t.initials,
    approved: t.approved,
    created_at: t.createdAt,
  };
}

export const storageService = {
  async syncFromCloud(): Promise<void> {
    if (!hasSupabase || !supabase) return;
    try {
      const [cfgRes, galRes, srvRes, bookRes, testRes, metRes, holdsRes] =
        await Promise.all([
          supabase.from("site_config").select("data").eq("id", 1).maybeSingle(),
          supabase
            .from("gallery_items")
            .select("*")
            .order("sort_order", { ascending: true }),
          supabase
            .from("services_items")
            .select("*")
            .order("sort_order", { ascending: true }),
          supabase.from("bookings").select("*"),
          supabase.from("testimonials").select("*"),
          supabase.from("site_metrics").select("data").eq("id", 1).maybeSingle(),
          supabase
            .from("booking_holds")
            .select("*")
            .gt("expires_at", new Date().toISOString()),
        ]);

      if (!cfgRes.error && cfgRes.data?.data) {
        const sanitized = { ...cfgRes.data.data } as Partial<SiteConfig>;
        delete sanitized.adminPassword;
        write(KEYS.CONFIG, { ...DEFAULT_CONFIG, ...sanitized, adminPassword: "" });
      }

      if (!galRes.error && galRes.data && galRes.data.length > 0) {
        const mapped: GalleryItem[] = galRes.data.map((r) => ({
          id: r.id,
          title: r.title,
          category: r.category,
          badge: r.badge,
          description: r.description,
          imageUrl: r.image_url || undefined,
          active: r.active,
          order: r.sort_order,
        }));
        write(KEYS.GALLERY, mapped);
      }

      if (!srvRes.error && srvRes.data && srvRes.data.length > 0) {
        const mappedSrvs: ServiceItem[] = srvRes.data.map((s) => ({
          id: s.id,
          title: s.title,
          duration: s.duration,
          description: s.description,
          tag: s.tag,
          icon: s.icon,
          price: typeof s.price === "number" ? s.price : 0,
        }));
        write(KEYS.SERVICES, mappedSrvs);
      }

      if (!bookRes.error && bookRes.data) {
        const mappedBookings: BookingItem[] = bookRes.data.map((b) => ({
          id: b.id,
          clientName: b.client_name,
          phone: b.phone,
          email: b.email,
          date: b.date,
          time: b.time,
          count: b.count ?? 1,
          message: b.message || "",
          selectedServices: Array.isArray(b.selected_services)
            ? b.selected_services
            : undefined,
          totalPrice: typeof b.total_price === "number" ? b.total_price : undefined,
          depositAmount:
            typeof b.deposit_amount === "number" ? b.deposit_amount : undefined,
          transferSenderName: b.transfer_sender_name || undefined,
          paymentMethod: b.payment_method,
          paymentStatus: b.payment_status,
          status: b.status,
          receiptImage: b.receipt_image || undefined,
          createdAt: b.created_at,
        }));
        write(KEYS.BOOKINGS, mappedBookings.reverse());
      }

      if (!testRes.error && testRes.data && testRes.data.length > 0) {
        const mappedTests: TestimonialItem[] = testRes.data.map((t) => ({
          id: t.id,
          quote: t.quote,
          name: t.name,
          detail: t.detail,
          initials: t.initials,
          approved: t.approved,
          createdAt: t.created_at,
        }));
        write(KEYS.TESTIMONIALS, mappedTests);
      }

      if (!holdsRes.error && holdsRes.data) {
        const mappedHolds: BookingHoldItem[] = holdsRes.data.map((h) => ({
          id: h.id,
          date: h.date,
          timeSlot: h.time_slot,
          count: h.count,
          sessionToken: h.session_token,
          expiresAt: h.expires_at,
        }));
        write(KEYS.HOLDS, mappedHolds);
      }

      if (!metRes.error && metRes.data?.data) {
        write(KEYS.METRICS, metRes.data.data);
      }
    } catch (err) {
      console.warn("Modo offline/localStorage activo:", err);
    }
  },

  getConfig: () => ({
    ...DEFAULT_CONFIG,
    ...read<Partial<SiteConfig>>(KEYS.CONFIG, {}),
    adminPassword: "",
  }),

  saveConfig: async (cfg: SiteConfig): Promise<void> => {
    const { adminPassword: _ignored, ...safeConfig } = cfg;
    void _ignored;
    const configToPersist: SiteConfig = { ...safeConfig, adminPassword: "" };

    if (hasSupabase && supabase) {
      const { error } = await supabase
        .from("site_config")
        .upsert({ id: 1, data: safeConfig });
      if (error) throw new Error(error.message);
    }

    write(KEYS.CONFIG, configToPersist);
  },

  getGallery: () =>
    read<GalleryItem[]>(KEYS.GALLERY, DEFAULT_GALLERY).sort(
      (a, b) => a.order - b.order
    ),

  saveGallery: async (
    list: GalleryItem[],
    onProgress?: (percent: number, detail: string) => void
  ): Promise<void> => {
    if (hasSupabase && supabase) {
      const rows = list.map((c) => ({
        id: c.id,
        title: c.title,
        category: c.category,
        badge: c.badge,
        description: c.description,
        image_url: c.imageUrl || null,
        active: c.active,
        sort_order: c.order,
      }));

      const BATCH_SIZE = 3;
      const totalBatches = Math.max(1, Math.ceil(rows.length / BATCH_SIZE));

      for (let i = 0; i < rows.length; i += BATCH_SIZE) {
        const batchIndex = Math.floor(i / BATCH_SIZE);
        const batch = rows.slice(i, i + BATCH_SIZE);
        const pct = 30 + Math.round((batchIndex / totalBatches) * 55);
        onProgress?.(pct, `Subiendo lote ${batchIndex + 1} de ${totalBatches}...`);

        const { error } = await supabase.from("gallery_items").upsert(batch);
        if (error) throw new Error(error.message);
      }

      onProgress?.(90, "Limpiando elementos eliminados...");
      await deleteRemovedIds(
        "gallery_items",
        list.map((c) => c.id)
      );
      onProgress?.(100, "¡100% guardado y verificado!");
    } else {
      onProgress?.(100, "Guardado localmente.");
    }

    write(KEYS.GALLERY, list);
  },

  getServices: () => read<ServiceItem[]>(KEYS.SERVICES, DEFAULT_SERVICES),

  saveServices: async (list: ServiceItem[]): Promise<void> => {
    if (hasSupabase && supabase) {
      if (list.length > 0) {
        const rows = list.map((s, idx) => ({
          id: s.id,
          title: s.title,
          duration: s.duration,
          description: s.description,
          tag: s.tag,
          icon: s.icon,
          price: typeof s.price === "number" ? s.price : 0,
          sort_order: idx + 1,
        }));
        const { error } = await supabase.from("services_items").upsert(rows);
        if (error) throw new Error(error.message);
      }

      await deleteRemovedIds(
        "services_items",
        list.map((s) => s.id)
      );
    }

    write(KEYS.SERVICES, list);
  },

  getTestimonials: () =>
    read<TestimonialItem[]>(KEYS.TESTIMONIALS, DEFAULT_TESTIMONIALS),

  saveTestimonials: async (list: TestimonialItem[]): Promise<void> => {
    if (hasSupabase && supabase) {
      if (list.length > 0) {
        const rows = list.map(mapTestimonialToRow);
        const { error } = await supabase.from("testimonials").upsert(rows);
        if (error) throw new Error(error.message);
      }

      await deleteRemovedIds(
        "testimonials",
        list.map((t) => t.id)
      );
    }

    write(KEYS.TESTIMONIALS, list);
  },

  addTestimonial: (t: TestimonialItem) => {
    const safeTestimonial: TestimonialItem = { ...t, approved: false };
    const current = storageService.getTestimonials();
    write(KEYS.TESTIMONIALS, [safeTestimonial, ...current]);
    if (hasSupabase && supabase) {
      void supabase
        .from("testimonials")
        .insert(mapTestimonialToRow(safeTestimonial));
    }
  },

  getBookings: () => read<BookingItem[]>(KEYS.BOOKINGS, DEFAULT_BOOKINGS),

  saveBookings: async (list: BookingItem[]): Promise<void> => {
    if (hasSupabase && supabase) {
      if (list.length > 0) {
        const rows = list.map(mapBookingToRow);
        const { error } = await supabase.from("bookings").upsert(rows);
        if (error) throw new Error(error.message);
      }

      await deleteRemovedIds(
        "bookings",
        list.map((b) => b.id)
      );
    }

    write(KEYS.BOOKINGS, list);
  },

  addBooking: (b: BookingItem) => {
    const current = storageService.getBookings();
    write(KEYS.BOOKINGS, [b, ...current]);
    if (hasSupabase && supabase) {
      void supabase.from("bookings").insert(mapBookingToRow(b));
    }
    void storageService.releaseBookingHold();
  },

  getActiveHolds: (): BookingHoldItem[] => {
    const now = Date.now();
    const list = read<BookingHoldItem[]>(KEYS.HOLDS, []);
    const valid = list.filter((h) => new Date(h.expiresAt).getTime() > now);
    if (valid.length !== list.length) {
      write(KEYS.HOLDS, valid);
    }
    return valid;
  },

  async createOrRefreshHold(
    date: string,
    timeSlot: string,
    count = 1
  ): Promise<BookingHoldItem> {
    const sessionToken = getBookingSessionToken();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    const hold: BookingHoldItem = {
      id: `hold-${sessionToken}`,
      date,
      timeSlot,
      count,
      sessionToken,
      expiresAt,
    };

    const current = storageService
      .getActiveHolds()
      .filter((h) => h.sessionToken !== sessionToken);
    write(KEYS.HOLDS, [...current, hold]);

    if (hasSupabase && supabase) {
      await supabase
        .from("booking_holds")
        .delete()
        .lt("expires_at", new Date().toISOString());

      await supabase.from("booking_holds").upsert({
        id: hold.id,
        date: hold.date,
        time_slot: hold.timeSlot,
        count: hold.count,
        session_token: hold.sessionToken,
        expires_at: hold.expiresAt,
      });
    }
    return hold;
  },

  async releaseBookingHold(): Promise<void> {
    const sessionToken = getBookingSessionToken();
    const filtered = storageService
      .getActiveHolds()
      .filter((h) => h.sessionToken !== sessionToken);
    write(KEYS.HOLDS, filtered);

    if (hasSupabase && supabase) {
      await supabase
        .from("booking_holds")
        .delete()
        .eq("session_token", sessionToken);
    }
  },

  getOccupiedSpotsForSlot(date: string, timeSlot: string): number {
    const sessionToken = getBookingSessionToken();
    const bookings = storageService.getBookings();
    const holds = storageService.getActiveHolds();

    const bookedCount = bookings
      .filter(
        (b) =>
          b.status !== "cancelada" &&
          b.date === date &&
          b.time === timeSlot
      )
      .reduce((acc, b) => acc + (b.count || 1), 0);

    const heldByOthersCount = holds
      .filter(
        (h) =>
          h.sessionToken !== sessionToken &&
          h.date === date &&
          h.timeSlot === timeSlot
      )
      .reduce((acc, h) => acc + (h.count || 1), 0);

    return bookedCount + heldByOthersCount;
  },

  getMetrics: () => read<SiteMetrics>(KEYS.METRICS, DEFAULT_METRICS),
  trackPageView: () => {
    const m = storageService.getMetrics();
    m.pageViews += 1;
    write(KEYS.METRICS, m);
    if (hasSupabase && supabase) {
      void supabase.from("site_metrics").upsert({ id: 1, data: m });
    }
  },
  trackBookingClick: () => {
    const m = storageService.getMetrics();
    m.bookingClicks += 1;
    write(KEYS.METRICS, m);
    if (hasSupabase && supabase) {
      void supabase.from("site_metrics").upsert({ id: 1, data: m });
    }
  },
};