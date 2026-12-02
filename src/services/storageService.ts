import {
  ActivityItem,
  BankTransferRecord,
  BookingHoldItem,
  BookingItem,
  CharacterItem,
  SiteConfig,
  SiteMetrics,
  TestimonialItem,
  ValueItem,
} from "../types/project";
import { getBookingSessionToken, hasSupabase, supabase } from "./supabaseClient";

const KEYS = {
  CONFIG: "amarce_config_v1",
  CHARACTERS: "amarce_characters_v1",
  ACTIVITIES: "amarce_activities_v1",
  VALUES: "amarce_values_v1",
  TESTIMONIALS: "amarce_testimonials_v1",
  BOOKINGS: "amarce_bookings_v1",
  HOLDS: "amarce_booking_holds_v1",
  TRANSFERS: "amarce_bank_transfers_v1",
  METRICS: "amarce_metrics_v1",
};

export const DEFAULT_CONFIG: SiteConfig = {
  teacherName: "Profe Carolina",
  brandName: "amarce",
  brandTagline: "Bienestar infantil",
  logoUrl: "",
  heroEyebrow: "Crecer con empatía también se aprende",
  heroTitle: "Pequeños corazones,",
  heroHighlight: "grandes valores.",
  heroSubtitle:
    "Talleres de convivencia positiva que combinan cuentos, arte, yoga infantil y sonoterapia para que niños y niñas aprendan a convivir desde la calma.",
  experienceKicker: "Nuestra experiencia",
  experienceTitle: "Aprender a convivir puede ser",
  experienceHighlight: "una aventura",
  experienceSubtitle:
    "Una experiencia psicopedagógica respetuosa y no invasiva que convierte valores esenciales en momentos que los niños pueden sentir y recordar.",
  aboutKicker: "Mucho más que un taller",
  aboutTitle: "Historias que dejan huella",
  aboutDescription:
    "Guiados por una psicopedagoga especialista, los niños exploran situaciones reales de convivencia mediante animales y aves nativas de la Región Metropolitana.",
  familyScheduleText: "Viernes tarde, sábados y domingos",
  schoolScheduleText: "Martes y miércoles, jornada diurna",
  paymentPolicyText:
    "Abona el 50% al reservar tu cupo y paga el 50% restante al finalizar la sesión.",
  sessionPriceCLP: 25000,
  maxCapacityPerSlot: 12,
  adminEmail: "abrazo.de.amor81@gmail.com",
  whatsappNumber: "56900000000",
  phoneDisplay: "+56 9 0000 0000",
  instagramUrl: "https://instagram.com",
  bankDetails:
    "BancoEstado - CuentaRUT\nTitular: Profe Carolina\nRUT: 12.345.678-9\nN° Cuenta: 12345678\nCorreo: abrazo.de.amor81@gmail.com",
  mercadoPagoLink: "https://link.mercadopago.cl/tu-link-prueba",
  enableMercadoPago: true,
  enableTransbank: false,
  transbankCommerceCode: "",
  enableKhipu: false,
  khipuPaymentLink: "",
  adminPassword: "admin123",
};

export const DEFAULT_CHARACTERS: CharacterItem[] = [
  { id: "c1", kind: "picaflor", name: "Picaflor", species: "Ave nativa", value: "Alegría", description: "Nos anima a disfrutar los pequeños momentos y compartir energía positiva.", sound: "bird", active: true, order: 1 },
  { id: "c2", kind: "zorzal", name: "Zorzal", species: "Ave cantora", value: "Escucha", description: "Nos enseña a escuchar con atención antes de responder.", sound: "bird", active: true, order: 2 },
  { id: "c3", kind: "mirlo", name: "Mirlo", species: "Ave de humedales", value: "Cooperación", description: "Nos recuerda que juntos podemos cuidarnos mejor.", sound: "bird", active: true, order: 3 },
  { id: "c4", kind: "tenca", name: "Tenca", species: "Ave cantora", value: "Expresión", description: "Nos invita a expresar lo que sentimos con confianza.", sound: "bird", active: true, order: 4 },
  { id: "c5", kind: "condor", name: "Cóndor", species: "Ave de la cordillera", value: "Respeto", description: "Desde lo alto nos muestra que todas las miradas importan.", sound: "low", active: true, order: 5 },
  { id: "c6", kind: "halcon", name: "Halcón Peregrino", species: "Ave rapaz", value: "Atención", description: "Nos ayuda a observar antes de actuar y tomar buenas decisiones.", sound: "bird", active: true, order: 6 },
  { id: "c7", kind: "puma", name: "Puma", species: "Felino nativo", value: "Valentía", description: "Nos da valor para pedir ayuda y defender el buen trato.", sound: "low", active: true, order: 7 },
  { id: "c8", kind: "zorro", name: "Zorro", species: "Mamífero nativo", value: "Empatía", description: "Nos invita a acompañar a quien se siente solo.", sound: "soft", active: true, order: 8 },
  { id: "c9", kind: "vizcacha", name: "Vizcacha", species: "Habitante de roqueríos", value: "Calma", description: "Nos enseña a hacer una pausa y volver a intentarlo.", sound: "soft", active: true, order: 9 },
  { id: "c10", kind: "cururo", name: "Cururo", species: "Roedor subterráneo", value: "Perseverancia", description: "Avanza paso a paso y nunca se rinde frente a un desafío.", sound: "low", active: true, order: 10 },
  { id: "c11", kind: "degu", name: "Degú", species: "Roedor social", value: "Solidaridad", description: "Nos muestra cómo colaborar y cuidar al grupo.", sound: "soft", active: true, order: 11 },
  { id: "c12", kind: "culebra", name: "Culebra de Cola Corta", species: "Reptil nativo", value: "Autocuidado", description: "Nos recuerda respetar el espacio y los límites de cada persona.", sound: "soft", active: true, order: 12 },
  { id: "c13", kind: "libelula", name: "Libélula", species: "Insecto de humedales", value: "Flexibilidad", description: "Nos enseña a adaptarnos con calma a los cambios.", sound: "buzz", active: true, order: 13 },
  { id: "c14", kind: "mariposa", name: "Mariposa Colorada", species: "Insecto polinizador", value: "Transformación", description: "Nos inspira a aprender de los errores y seguir creciendo.", sound: "buzz", active: false, order: 14 },
  { id: "c15", kind: "gallo", name: "Gallo Chileno", species: "Ave de corral", value: "Confianza", description: "Nos anima a usar nuestra voz con respeto y seguridad.", sound: "bird", active: false, order: 15 },
];

export const DEFAULT_ACTIVITIES: ActivityItem[] = [
  { id: "a1", title: "Bienvenida y acogida", time: "5 min", description: "Círculo de bienvenida y conexión grupal.", focus: "Calidez y seguridad", icon: "heart", price: 3000 },
  { id: "a2", title: "Cuento con fauna nativa", time: "15–20 min", description: "Relato participativo sobre la fauna de la Región Metropolitana.", focus: "Empatía y pertenencia", icon: "book", price: 5000 },
  { id: "a3", title: "Función de títeres", time: "10 min", description: "Historias sobre valores y situaciones cotidianas del aula.", focus: "Respeto y solidaridad", icon: "puppet", price: 5000 },
  { id: "a4", title: "Arte y pintura de láminas", time: "20 min", description: "Expresión creativa a través de colores, formas y emociones.", focus: "Creatividad y emoción", icon: "palette", price: 5000 },
  { id: "a5", title: "Pausa de relajación", time: "10 min", description: "Yoga infantil, respiración consciente y sonoterapia.", focus: "Calma y autocontrol", icon: "lotus", price: 4000 },
  { id: "a6", title: "Juego libre guiado", time: "15 min", description: "Dinámicas colaborativas con acompañamiento respetuoso.", focus: "Integración y equipo", icon: "game", price: 3000 },
  { id: "a7", title: "Colación saludable", time: "10 min", description: "Alimentación consciente y socialización amable.", focus: "Generosidad y respeto", icon: "apple", price: 3000 },
  { id: "a8", title: "Cierre y compromiso", time: "5 min", description: "Reflexión y compromiso compartido de buen trato.", focus: "Amabilidad", icon: "flag", price: 2000 },
];

export const DEFAULT_VALUES: ValueItem[] = [
  { id: "v1", title: "Prevención del bullying", description: "Aprendemos a reconocer situaciones injustas, pedir ayuda y cuidar a quien lo necesita.", icon: "shield" },
  { id: "v2", title: "Empatía", description: "Nos ponemos en el lugar de otros para comprender cómo se sienten.", icon: "heart" },
  { id: "v3", title: "Amabilidad", description: "Descubrimos que los pequeños gestos pueden hacer sentir bien a toda la comunidad.", icon: "spark" },
  { id: "v4", title: "Respeto", description: "Escuchamos, valoramos las diferencias y cuidamos los límites propios y ajenos.", icon: "check" },
  { id: "v5", title: "Solidaridad", description: "Colaboramos y acompañamos para que nadie se sienta solo o quede fuera del juego.", icon: "users" },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "t1",
    quote: "Lucas suele ser muy ansioso en el colegio, pero las dinámicas y la sonoterapia le hicieron un clic enorme. Ahora, cuando se frustra, él mismo se acuerda de respirar hondo.",
    name: "Marcela Gómez",
    detail: "Mamá de Lucas, 6 años",
    initials: "MG",
    approved: true,
    createdAt: "2026-11-10",
  },
  {
    id: "t2",
    quote: "Lo que más rescato es cómo aterrizan la empatía a través del cuentacuentos y los títeres. Da mucha tranquilidad ver un espacio tan seguro, profesional y amoroso.",
    name: "Rodrigo Valenzuela",
    detail: "Papá de Sofía, 5 años",
    initials: "RV",
    approved: true,
    createdAt: "2026-11-12",
  },
  {
    id: "t3",
    quote: "La psicopedagoga logra conectar la fauna de nuestra región con el respeto mutuo de una forma no invasiva y lúdica. La calma y colaboración se ha mantenido en los recreos.",
    name: "Claudia Morales",
    detail: "Educadora de párvulos",
    initials: "CM",
    approved: true,
    createdAt: "2026-11-15",
  },
];

const DEFAULT_BOOKINGS: BookingItem[] = [
  {
    id: "AM-1001",
    type: "family",
    guardian: "Juan Salazar",
    childOrInstitution: "Mateo Salazar",
    ageOrLevel: "6 años",
    count: 1,
    phone: "+56 9 8765 4321",
    email: "juan.salazar@ejemplo.cl",
    date: "2026-11-21",
    time: "Sábado — mañana (10:00 a 12:00)",
    message: "Titular que transfiere: Almara Sandoval (Mamá)",
    paymentMethod: "transferencia",
    paymentStatus: "pendiente",
    status: "pendiente",
    createdAt: "2026-11-18 14:30",
  },
];

const DEFAULT_METRICS: SiteMetrics = {
  pageViews: 48,
  bookingClicks: 12,
  characterClicks: { Picaflor: 19, Zorzal: 14, Zorro: 23, Cóndor: 11, Vizcacha: 16 },
  sectionViews: { inicio: 48, personajes: 35, actividades: 27, reservas: 19 },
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
  window.dispatchEvent(new Event("amarce-storage-updated"));
}

export const storageService = {
  async syncFromCloud(): Promise<void> {
    if (!hasSupabase || !supabase) return;
    try {
      const [cfgRes, charRes, actRes, valRes, bookRes, testRes, metRes, holdsRes, transfersRes] =
        await Promise.all([
          supabase.from("site_config").select("data").eq("id", 1).maybeSingle(),
          supabase.from("characters").select("*").order("sort_order", { ascending: true }),
          supabase.from("activities").select("*").order("sort_order", { ascending: true }),
          supabase.from("values_items").select("*").order("sort_order", { ascending: true }),
          supabase.from("bookings").select("*"),
          supabase.from("testimonials").select("*"),
          supabase.from("site_metrics").select("data").eq("id", 1).maybeSingle(),
          supabase.from("booking_holds").select("*").gt("expires_at", new Date().toISOString()),
          supabase.from("bank_transfers").select("*"),
        ]);

      if (cfgRes.data?.data) write(KEYS.CONFIG, { ...DEFAULT_CONFIG, ...cfgRes.data.data });

      if (charRes.data && charRes.data.length > 0) {
        const mapped: CharacterItem[] = charRes.data.map((r) => ({
          id: r.id,
          kind: r.kind,
          name: r.name,
          species: r.species,
          value: r.value,
          description: r.description,
          sound: r.sound,
          imageUrl: r.image_url || undefined,
          audioUrl: r.audio_url || undefined,
          active: r.active,
          order: r.sort_order,
        }));
        write(KEYS.CHARACTERS, mapped);
      } else {
        await storageService.saveCharacters(DEFAULT_CHARACTERS);
      }

      if (actRes.data && actRes.data.length > 0) {
        const mappedActs: ActivityItem[] = actRes.data.map((a) => ({
          id: a.id,
          title: a.title,
          time: a.time,
          description: a.description,
          focus: a.focus,
          icon: a.icon,
          price: typeof a.price === "number" ? a.price : 0,
        }));
        write(KEYS.ACTIVITIES, mappedActs);
      } else {
        await storageService.saveActivities(DEFAULT_ACTIVITIES);
      }

      if (valRes.data && valRes.data.length > 0) {
        const mappedVals: ValueItem[] = valRes.data.map((v) => ({
          id: v.id,
          title: v.title,
          description: v.description,
          icon: v.icon,
        }));
        write(KEYS.VALUES, mappedVals);
      } else {
        await storageService.saveValues(DEFAULT_VALUES);
      }

      if (bookRes.data && bookRes.data.length > 0) {
        const mappedBookings: BookingItem[] = bookRes.data.map((b) => ({
          id: b.id,
          type: b.type,
          guardian: b.guardian,
          childOrInstitution: b.child_or_institution,
          ageOrLevel: b.age_or_level,
          count: b.count,
          phone: b.phone,
          email: b.email,
          date: b.date,
          time: b.time,
          message: b.message || "",
          selectedActivities: Array.isArray(b.selected_activities) ? b.selected_activities : undefined,
          totalPrice: typeof b.total_price === "number" ? b.total_price : undefined,
          depositAmount: typeof b.deposit_amount === "number" ? b.deposit_amount : undefined,
          transferSenderName: b.transfer_sender_name || undefined,
          verificationNote: b.verification_note || undefined,
          paymentMethod: b.payment_method,
          paymentStatus: b.payment_status,
          status: b.status,
          receiptImage: b.receipt_image || undefined,
          createdAt: b.created_at,
        }));
        write(KEYS.BOOKINGS, mappedBookings.reverse());
      }

      if (testRes.data && testRes.data.length > 0) {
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
      } else {
        await storageService.saveTestimonials(DEFAULT_TESTIMONIALS);
      }

      if (holdsRes.data) {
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

      if (transfersRes.data) {
        const mappedTransfers: BankTransferRecord[] = transfersRes.data.map((tr) => ({
          id: tr.id,
          senderName: tr.sender_name,
          amount: tr.amount,
          transferDate: tr.transfer_date,
          rawSubject: tr.raw_subject || undefined,
          matchedBookingId: tr.matched_booking_id || undefined,
        }));
        write(KEYS.TRANSFERS, mappedTransfers);
      }

      if (metRes.data?.data) write(KEYS.METRICS, metRes.data.data);
    } catch (err) {
      console.warn("Modo offline/localStorage activo:", err);
    }
  },

  getConfig: () => ({ ...DEFAULT_CONFIG, ...read<Partial<SiteConfig>>(KEYS.CONFIG, {}) }),
  saveConfig: async (cfg: SiteConfig): Promise<void> => {
    write(KEYS.CONFIG, cfg);
    if (hasSupabase && supabase) {
      const { error } = await supabase.from("site_config").upsert({ id: 1, data: cfg });
      if (error) throw new Error(error.message);
    }
  },

  getCharacters: () =>
    read<CharacterItem[]>(KEYS.CHARACTERS, DEFAULT_CHARACTERS).sort((a, b) => a.order - b.order),
  saveCharacters: async (
    list: CharacterItem[],
    onProgress?: (percent: number, detail: string) => void
  ): Promise<void> => {
    write(KEYS.CHARACTERS, list);
    if (hasSupabase && supabase) {
      const currentIds = list.map((c) => c.id);

      if (currentIds.length > 0) {
        const { error: cleanupError } = await supabase
          .from("characters")
          .delete()
          .not("id", "in", `(${currentIds.map((id) => `"${id}"`).join(",")})`);
        if (cleanupError) throw new Error(cleanupError.message);
      } else {
        const { error: delAllError } = await supabase.from("characters").delete().neq("id", "");
        if (delAllError) throw new Error(delAllError.message);
        onProgress?.(100, "Todos los personajes han sido eliminados.");
        return;
      }

      const rows = list.map((c) => ({
        id: c.id,
        kind: c.kind,
        name: c.name,
        species: c.species,
        value: c.value,
        description: c.description,
        sound: c.sound,
        image_url: c.imageUrl || null,
        audio_url: c.audioUrl || null,
        active: c.active,
        sort_order: c.order,
      }));

      const BATCH_SIZE = 3;
      const totalBatches = Math.ceil(rows.length / BATCH_SIZE);

      for (let i = 0; i < rows.length; i += BATCH_SIZE) {
        const batchIndex = Math.floor(i / BATCH_SIZE);
        const batch = rows.slice(i, i + BATCH_SIZE);
        const pct = 50 + Math.round((batchIndex / totalBatches) * 45);
        onProgress?.(pct, `Subiendo lote ${batchIndex + 1} de ${totalBatches} a la base de datos...`);

        const { error } = await supabase.from("characters").upsert(batch);
        if (error) throw new Error(error.message);
      }

      onProgress?.(99, "Verificando registros en la base de datos (99%)...");

      const expectedIdsWithImage = list
        .filter((c) => Boolean(c.imageUrl))
        .map((c) => c.id);

      const { data: verifiedRows, error: verifyError } = await supabase
        .from("characters")
        .select("id, image_url")
        .in("id", currentIds);

      if (verifyError) {
        throw new Error(`No se pudo verificar en la base de datos: ${verifyError.message}`);
      }

      const confirmedCount = (verifiedRows || []).filter(
        (r) => expectedIdsWithImage.includes(r.id) && Boolean(r.image_url)
      ).length;

      if (confirmedCount < expectedIdsWithImage.length) {
        throw new Error(
          `Verificación incompleta: se esperaban ${expectedIdsWithImage.length} imágenes guardadas y se confirmaron ${confirmedCount}.`
        );
      }

      onProgress?.(100, `¡100% verificado! ${confirmedCount} imágenes confirmadas en la base de datos.`);
    } else {
      onProgress?.(99, "Verificando almacenamiento local (99%)...");
      const expectedCount = list.filter((c) => Boolean(c.imageUrl)).length;
      const confirmedCount = storageService
        .getCharacters()
        .filter((c) => Boolean(c.imageUrl)).length;

      if (confirmedCount < expectedCount) {
        throw new Error("No se pudieron guardar todas las imágenes en el navegador.");
      }
      onProgress?.(100, `¡100% verificado! ${confirmedCount} imágenes confirmadas.`);
    }
  },

  getActivities: () => read<ActivityItem[]>(KEYS.ACTIVITIES, DEFAULT_ACTIVITIES),
  saveActivities: async (list: ActivityItem[]): Promise<void> => {
    write(KEYS.ACTIVITIES, list);
    if (hasSupabase && supabase) {
      const { error: delError } = await supabase.from("activities").delete().neq("id", "");
      if (delError) throw new Error(delError.message);
      if (list.length > 0) {
        const rows = list.map((a, idx) => ({
          id: a.id,
          title: a.title,
          time: a.time,
          description: a.description,
          focus: a.focus,
          icon: a.icon,
          price: typeof a.price === "number" ? a.price : 0,
          sort_order: idx + 1,
        }));
        const { error } = await supabase.from("activities").upsert(rows);
        if (error) throw new Error(error.message);
      }
    }
  },

  getValues: () => read<ValueItem[]>(KEYS.VALUES, DEFAULT_VALUES),
  saveValues: async (list: ValueItem[]): Promise<void> => {
    write(KEYS.VALUES, list);
    if (hasSupabase && supabase) {
      const { error: delError } = await supabase.from("values_items").delete().neq("id", "");
      if (delError) throw new Error(delError.message);
      if (list.length > 0) {
        const rows = list.map((v, idx) => ({
          id: v.id,
          title: v.title,
          description: v.description,
          icon: v.icon,
          sort_order: idx + 1,
        }));
        const { error } = await supabase.from("values_items").upsert(rows);
        if (error) throw new Error(error.message);
      }
    }
  },

  getTestimonials: () => read<TestimonialItem[]>(KEYS.TESTIMONIALS, DEFAULT_TESTIMONIALS),
  saveTestimonials: async (list: TestimonialItem[]): Promise<void> => {
    write(KEYS.TESTIMONIALS, list);
    if (hasSupabase && supabase) {
      const { error: delError } = await supabase.from("testimonials").delete().neq("id", "");
      if (delError) throw new Error(delError.message);
      if (list.length > 0) {
        const rows = list.map((t) => ({
          id: t.id,
          quote: t.quote,
          name: t.name,
          detail: t.detail,
          initials: t.initials,
          approved: t.approved,
          created_at: t.createdAt,
        }));
        const { error } = await supabase.from("testimonials").upsert(rows);
        if (error) throw new Error(error.message);
      }
    }
  },
  addTestimonial: (t: TestimonialItem) => {
    const current = storageService.getTestimonials();
    void storageService.saveTestimonials([t, ...current]);
  },

  getBookings: () => read<BookingItem[]>(KEYS.BOOKINGS, DEFAULT_BOOKINGS),
  saveBookings: async (list: BookingItem[]): Promise<void> => {
    write(KEYS.BOOKINGS, list);
    if (hasSupabase && supabase) {
      const { error: delError } = await supabase.from("bookings").delete().neq("id", "");
      if (delError) throw new Error(delError.message);
      if (list.length > 0) {
        const rows = list.map((b) => ({
          id: b.id,
          type: b.type,
          guardian: b.guardian,
          child_or_institution: b.childOrInstitution,
          age_or_level: b.ageOrLevel,
          count: b.count,
          phone: b.phone,
          email: b.email,
          date: b.date,
          time: b.time,
          message: b.message,
          selected_activities: b.selectedActivities || [],
          total_price: b.totalPrice || 0,
          deposit_amount: b.depositAmount || 0,
          transfer_sender_name: b.transferSenderName || null,
          verification_note: b.verificationNote || null,
          payment_method: b.paymentMethod,
          payment_status: b.paymentStatus,
          status: b.status,
          receipt_image: b.receiptImage || null,
          created_at: b.createdAt,
        }));
        const { error } = await supabase.from("bookings").upsert(rows);
        if (error) throw new Error(error.message);
      }
    }
  },
  addBooking: (b: BookingItem) => {
    const current = storageService.getBookings();
    void storageService.saveBookings([b, ...current]);
    void storageService.releaseBookingHold();
  },

  // --- Bloqueos temporales de 5 minutos (Holds) ---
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
    count: number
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
      .reduce((acc, b) => acc + (b.count || 0), 0);

    const heldByOthersCount = holds
      .filter(
        (h) =>
          h.sessionToken !== sessionToken &&
          h.date === date &&
          h.timeSlot === timeSlot
      )
      .reduce((acc, h) => acc + (h.count || 0), 0);

    return bookedCount + heldByOthersCount;
  },

  getBankTransfers: (): BankTransferRecord[] =>
    read<BankTransferRecord[]>(KEYS.TRANSFERS, []),

  getMetrics: () => read<SiteMetrics>(KEYS.METRICS, DEFAULT_METRICS),
  trackPageView: () => {
    const m = storageService.getMetrics();
    m.pageViews += 1;
    write(KEYS.METRICS, m);
    if (hasSupabase && supabase) {
      void supabase.from("site_metrics").upsert({ id: 1, data: m });
    }
  },
  trackCharacterClick: (name: string) => {
    const m = storageService.getMetrics();
    m.characterClicks[name] = (m.characterClicks[name] || 0) + 1;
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