import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { sendBookingEmails } from "../../services/emailService";
import { storageService } from "../../services/storageService";
import {
  ActivityItem,
  BookingItem,
  OnlinePaymentProvider,
  SiteConfig,
} from "../../types/project";
import { Icon } from "../common/Icon";

interface DateOption {
  value: string;
  shortDate: string;
  fullLabel: string;
  dayOfWeek: number;
}

interface ChildEntry {
  name: string;
  age: string;
}

const COUNTRY_CODES = [
  { code: "+56", label: "🇨🇱 +56 (Chile)", mobilePrefix: "9", digitsCount: 8 },
  { code: "+58", label: "🇻🇪 +58 (Venezuela)", mobilePrefix: "4", digitsCount: 9 },
  { code: "+54", label: "🇦🇷 +54 (Argentina)", mobilePrefix: "9", digitsCount: 9 },
  { code: "+51", label: "🇵🇪 +51 (Perú)", mobilePrefix: "9", digitsCount: 8 },
  { code: "+57", label: "🇨🇴 +57 (Colombia)", mobilePrefix: "3", digitsCount: 9 },
];

const TYPO_DOMAIN_SUGGESTIONS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmail.cl": "gmail.com",
  "hotmal.com": "hotmail.com",
  "hotmai.com": "hotmail.com",
  "outlok.com": "outlook.com",
  "yaho.com": "yahoo.com",
};

const INSTITUTION_KEYWORDS = [
  "colegio",
  "escuela",
  "jardin",
  "jardín",
  "sala cuna",
  "liceo",
  "instituto",
  "academ",
  "educacion",
  "educación",
  "parvular",
  "párvular",
];

function isValidPersonName(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 2) return false;
  return /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+(?:[ '-][A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*$/.test(trimmed);
}

function isValidInstitutionName(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 5) return false;
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length < 2) return false;
  if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .'-]+$/.test(trimmed)) return false;
  const lower = trimmed.toLowerCase();
  return INSTITUTION_KEYWORDS.some((kw) => lower.includes(kw));
}

async function verifyEmailExists(email: string): Promise<{ valid: boolean; error?: string }> {
  const trimmed = email.trim().toLowerCase();
  const basicRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!basicRegex.test(trimmed)) {
    return { valid: false, error: "Ingresa un correo electrónico válido (ej. nombre@correo.cl)." };
  }

  const [, domain] = trimmed.split("@");
  if (TYPO_DOMAIN_SUGGESTIONS[domain]) {
    return {
      valid: false,
      error: `¿Quisiste escribir ${trimmed.split("@")[0]}@${TYPO_DOMAIN_SUGGESTIONS[domain]}? Revisa el dominio del correo.`,
    };
  }

  try {
    const resp = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`,
      { cache: "no-store" }
    );
    if (resp.ok) {
      const data = (await resp.json()) as { Answer?: unknown[] };
      if (!Array.isArray(data.Answer) || data.Answer.length === 0) {
        return {
          valid: false,
          error: `El dominio "@${domain}" no parece tener correo activo. Verifica que el correo exista.`,
        };
      }
    }
  } catch {
    // Si falla la consulta DNS por red, mantenemos la validación sintáctica y de dominios
  }

  return { valid: true };
}

function getGroupedDatesByColumn(type: "family" | "school", weeksAhead = 5) {
  const columns =
    type === "family"
      ? [
          { dow: 5, title: "Viernes" },
          { dow: 6, title: "Sábado" },
          { dow: 0, title: "Domingo" },
        ]
      : [
          { dow: 2, title: "Martes" },
          { dow: 3, title: "Miércoles" },
        ];

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  const rawDates: DateOption[] = [];
  for (let i = 1; i <= weeksAhead * 7; i++) {
    const candidate = new Date(today);
    candidate.setDate(today.getDate() + i);
    const dow = candidate.getDay();

    if (columns.some((c) => c.dow === dow)) {
      const yyyy = candidate.getFullYear();
      const mm = String(candidate.getMonth() + 1).padStart(2, "0");
      const dd = String(candidate.getDate()).padStart(2, "0");
      const value = `${yyyy}-${mm}-${dd}`;

      const shortDate = candidate.toLocaleDateString("es-CL", {
        day: "numeric",
        month: "short",
      });

      const rawFull = candidate.toLocaleDateString("es-CL", {
        weekday: "long",
        day: "numeric",
        month: "long",
      });
      const fullLabel = rawFull.charAt(0).toUpperCase() + rawFull.slice(1);

      rawDates.push({ value, shortDate, fullLabel, dayOfWeek: dow });
    }
  }

  return columns.map((col) => ({
    ...col,
    dates: rawDates.filter((d) => d.dayOfWeek === col.dow).slice(0, weeksAhead),
  }));
}

function getTimeSlotsForDay(type: "family" | "school", dayOfWeek: number | null): string[] {
  if (dayOfWeek === null) return [];
  if (type === "family") {
    if (dayOfWeek === 5) return ["Viernes — tarde (16:00 - 17:30)"];
    if (dayOfWeek === 6)
      return ["Sábado — diurno (10:30 - 12:00)", "Sábado — tarde (16:00 - 17:30)"];
    if (dayOfWeek === 0)
      return ["Domingo — diurno (10:30 - 12:00)", "Domingo — tarde (16:00 - 17:30)"];
  } else {
    if (dayOfWeek === 2)
      return ["Martes — jornada diurna (09:30 - 11:00)", "Martes — mediodía (11:30 - 13:00)"];
    if (dayOfWeek === 3)
      return ["Miércoles — jornada diurna (09:30 - 11:00)", "Miércoles — mediodía (11:30 - 13:00)"];
  }
  return [];
}

export function Booking({
  config,
  activities = [],
  bookings = [],
  onNewBooking,
}: {
  config: SiteConfig;
  activities?: ActivityItem[];
  bookings?: BookingItem[];
  onNewBooking: (b: BookingItem) => void;
}) {
  const maxCapacity = Math.min(12, Math.max(1, config.maxCapacityPerSlot ?? 12));

  const [reserveType, setReserveType] = useState<"family" | "school">("family");
  const [guardianInput, setGuardianInput] = useState("");
  const [institutionInput, setInstitutionInput] = useState("");
  const [levelInput, setLevelInput] = useState("");
  const [childCountInput, setChildCountInput] = useState<string>("");
  const [childrenList, setChildrenList] = useState<ChildEntry[]>([]);
  const [overSchoolLimit, setOverSchoolLimit] = useState(false);

  // Teléfono en 3 partes: código país + prefijo móvil (9) + 8 dígitos
  const [countryCode, setCountryCode] = useState("+56");
  const [mobilePrefix, setMobilePrefix] = useState("9");
  const [phoneNumberBody, setPhoneNumberBody] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [messageInput, setMessageInput] = useState("");

  // Actividades / servicios seleccionables en ventana flotante (permite 0 desmarcadas)
  const [selectedActivityIds, setSelectedActivityIds] = useState<string[]>([]);
  const [activitiesModalOpen, setActivitiesModalOpen] = useState(false);

  // Fecha y horario
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Bloqueo temporal de 5 minutos
  const [holdExpiresAt, setHoldExpiresAt] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);

  // Pasos de reserva y pago
  const [step, setStep] = useState<"form" | "payment" | "done">("form");
  const [draftBooking, setDraftBooking] = useState<BookingItem | null>(null);
  const [paymentCategory, setPaymentCategory] = useState<"transferencia" | "online">(
    "transferencia"
  );
  const [onlineProvider, setOnlineProvider] = useState<OnlinePaymentProvider>("mercadopago");
  const [payerName, setPayerName] = useState("");
  const [receiptPreview, setReceiptPreview] = useState<string | undefined>(undefined);
  const [formMessage, setFormMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDateDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Temporizador del bloqueo de 5 minutos
  useEffect(() => {
    if (!holdExpiresAt) {
      setRemainingSeconds(0);
      return;
    }

    const tick = () => {
      const diff = Math.max(0, Math.floor((holdExpiresAt - Date.now()) / 1000));
      setRemainingSeconds(diff);
      if (diff <= 0) {
        setHoldExpiresAt(null);
        void storageService.releaseBookingHold();
        if (step === "payment") {
          setStep("form");
          setFormMessage(
            "Se agotó el tiempo de 5 minutos para completar el pago. Los cupos se liberaron; vuelve a confirmar tu horario."
          );
        }
      }
    };

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [holdExpiresAt, step]);

  const activeCountry = useMemo(
    () => COUNTRY_CODES.find((c) => c.code === countryCode) || COUNTRY_CODES[0],
    [countryCode]
  );

  const groupedColumns = useMemo(
    () => getGroupedDatesByColumn(reserveType, 5),
    [reserveType]
  );

  const allDatesFlat = useMemo(
    () => groupedColumns.flatMap((col) => col.dates),
    [groupedColumns]
  );

  const selectedDateObj = allDatesFlat.find((d) => d.value === selectedDate);
  const availableSlots = getTimeSlotsForDay(
    reserveType,
    selectedDateObj ? selectedDateObj.dayOfWeek : null
  );

  function getSlotAvailability(dateOption: DateOption, slotLabel: string) {
    const fullDateString = `${dateOption.fullLabel} (${dateOption.value})`;
    const occupied = storageService.getOccupiedSpotsForSlot(fullDateString, slotLabel);
    const remaining = Math.max(0, maxCapacity - occupied);
    return { occupied, remaining, isFull: remaining <= 0 };
  }

  function isDayCompletelyFull(dateOption: DateOption): boolean {
    const slots = getTimeSlotsForDay(reserveType, dateOption.dayOfWeek);
    if (slots.length === 0) return true;
    return slots.every((slot) => getSlotAvailability(dateOption, slot).isFull);
  }

  const maxAllowedInForm = useMemo(() => {
    if (!selectedDateObj || !selectedTime) return maxCapacity;
    const { remaining } = getSlotAvailability(selectedDateObj, selectedTime);
    return Math.max(0, Math.min(maxCapacity, remaining));
  }, [selectedDateObj, selectedTime, maxCapacity, bookings]);

  const parsedCount = useMemo(() => {
    const num = Number(childCountInput);
    if (!childCountInput.trim() || !Number.isFinite(num) || num < 1) return 0;
    return Math.min(maxCapacity, Math.floor(num));
  }, [childCountInput, maxCapacity]);

  const selectedActivities = useMemo(() => {
    const map = new Map(activities.map((a) => [a.id, a]));
    return selectedActivityIds
      .map((id) => map.get(id))
      .filter((a): a is ActivityItem => Boolean(a));
  }, [activities, selectedActivityIds]);

  const activitiesSumCLP = useMemo(
    () => selectedActivities.reduce((sum, item) => sum + (item.price ?? 0), 0),
    [selectedActivities]
  );

  const totalSessionCLP = useMemo(() => {
    if (activitiesSumCLP > 0) return activitiesSumCLP;
    return config.sessionPriceCLP;
  }, [activitiesSumCLP, config.sessionPriceCLP]);

  const abonoAmount = Math.round(totalSessionCLP * 0.5);

  function handleCountryCodeChange(nextCode: string) {
    setCountryCode(nextCode);
    const found = COUNTRY_CODES.find((c) => c.code === nextCode);
    if (found) {
      setMobilePrefix(found.mobilePrefix);
    }
    setPhoneNumberBody("");
  }

  function handlePhoneBodyChange(raw: string) {
    const digitsOnly = raw.replace(/\D/g, "").slice(0, activeCountry.digitsCount);
    setPhoneNumberBody(digitsOnly);
  }

  function applyChildCountValue(rawValue: string) {
    const digitsOnly = rawValue.replace(/\D/g, "");
    setFormMessage("");

    if (!digitsOnly) {
      setChildCountInput("");
      setOverSchoolLimit(false);
      setChildrenList([]);
      return;
    }

    const parsed = Math.floor(Number(digitsOnly));
    if (reserveType === "school" && parsed > maxCapacity) {
      setOverSchoolLimit(true);
      setChildCountInput(String(maxCapacity));
      setChildrenList((prev) => prev.slice(0, maxCapacity));
      return;
    }

    setOverSchoolLimit(false);
    const clamped = Math.min(maxCapacity, Math.max(1, parsed));
    setChildCountInput(String(clamped));

    if (reserveType === "family") {
      setChildrenList((prev) => {
        if (prev.length === clamped) return prev;
        if (prev.length < clamped) {
          return [
            ...prev,
            ...Array.from({ length: clamped - prev.length }, () => ({ name: "", age: "" })),
          ];
        }
        return prev.slice(0, clamped);
      });
    }
  }

  function handleChildFieldChange(index: number, field: keyof ChildEntry, value: string) {
    const sanitized =
      field === "name" ? value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ '-]/g, "") : value;
    setChildrenList((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: sanitized };
      return next;
    });
  }

  function handleToggleActivity(activityId: string) {
    setSelectedActivityIds((prev) =>
      prev.includes(activityId)
        ? prev.filter((id) => id !== activityId)
        : [...prev, activityId]
    );
  }

  function handleSelectOnlineProvider(provider: OnlinePaymentProvider) {
    setOnlineProvider(provider);
    if (provider === "mercadopago" && config.mercadoPagoLink?.trim()) {
      window.open(config.mercadoPagoLink.trim(), "_blank", "noopener,noreferrer");
    } else if (provider === "khipu" && config.khipuPaymentLink?.trim()) {
      window.open(config.khipuPaymentLink.trim(), "_blank", "noopener,noreferrer");
    }
  }

  function handleSwitchType(nextType: "family" | "school") {
    void storageService.releaseBookingHold();
    setHoldExpiresAt(null);
    setReserveType(nextType);
    setSelectedDate("");
    setSelectedTime("");
    setDateDropdownOpen(false);
    setOverSchoolLimit(false);
    setChildCountInput("");
    setChildrenList([]);
    setFormMessage("");
  }

  function handleSelectDate(dateOption: DateOption) {
    if (isDayCompletelyFull(dateOption)) return;
    setSelectedDate(dateOption.value);
    const slots = getTimeSlotsForDay(reserveType, dateOption.dayOfWeek);
    const firstAvailableSlot = slots.find(
      (slot) => !getSlotAvailability(dateOption, slot).isFull
    );
    setSelectedTime(firstAvailableSlot || "");
    setDateDropdownOpen(false);
    setFormMessage("");
  }

  function handleGoToContactForMoreStudents() {
    const contactEl = document.getElementById("contacto");
    const reasonSelect = contactEl?.querySelector(
      'select[name="reason"]'
    ) as HTMLSelectElement | null;
    const msgTextarea = contactEl?.querySelector(
      'textarea[name="message"]'
    ) as HTMLTextAreaElement | null;

    if (reasonSelect) {
      reasonSelect.value = "Solicitud para escuela o jardín";
    }
    if (msgTextarea) {
      msgTextarea.value = `Consulta de institución (${
        institutionInput.trim() || "Colegio/Jardín"
      }): requerimos cupos para ${childCountInput || "más de " + maxCapacity} alumnos.`;
    }
    contactEl?.scrollIntoView({ behavior: "smooth" });
  }

  function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setReceiptPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleStepOneSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormMessage("");

    if (!isValidPersonName(guardianInput)) {
      setFormMessage(
        reserveType === "family"
          ? "Ingresa un nombre y apellido válido para el apoderado (solo letras, sin números)."
          : "Ingresa un nombre válido para el docente responsable (solo letras, sin números)."
      );
      return;
    }

    if (reserveType === "school") {
      if (!isValidInstitutionName(institutionInput)) {
        setFormMessage(
          "Escribe el nombre completo de la institución (ej. Colegio San Sebastián o Jardín Infantil Rayito de Sol)."
        );
        return;
      }
      if (!levelInput) {
        setFormMessage("Selecciona el nivel del curso.");
        return;
      }
    }

    const rawNum = Number(childCountInput);
    if (!childCountInput.trim() || !Number.isFinite(rawNum) || rawNum < 1) {
      setFormMessage("Indica la cantidad de niños (mínimo 1).");
      return;
    }

    if (rawNum > maxCapacity) {
      setFormMessage(
        `El máximo permitido por sesión es de ${maxCapacity} niños. ${
          reserveType === "school"
            ? "Si necesitas más alumnos, usa el botón de petición a Contacto."
            : ""
        }`
      );
      return;
    }

    const count = Math.min(maxCapacity, Math.floor(rawNum));

    if (reserveType === "family") {
      const activeChildren = childrenList.slice(0, count);
      const hasIncompleteChild = activeChildren.some(
        (child) => !isValidPersonName(child.name) || !child.age.trim()
      );
      if (hasIncompleteChild) {
        setFormMessage(
          "Completa el nombre (solo letras) y la edad de cada niño o niña."
        );
        return;
      }
    }

    if (phoneNumberBody.length !== activeCountry.digitsCount) {
      setFormMessage(
        `Completa los ${activeCountry.digitsCount} dígitos del teléfono después del prefijo ${activeCountry.code} ${mobilePrefix}.`
      );
      return;
    }

    if (!selectedDate || !selectedTime || !selectedDateObj) {
      setFormMessage("Elige un día disponible y su bloque horario.");
      return;
    }

    const fullDateLabel = `${selectedDateObj.fullLabel} (${selectedDateObj.value})`;
    const occupied = storageService.getOccupiedSpotsForSlot(fullDateLabel, selectedTime);
    const availableSpots = Math.max(0, maxCapacity - occupied);

    if (count > availableSpots) {
      setFormMessage(
        availableSpots === 0
          ? "Este bloque horario acaba de completarse. Elige otro horario o día."
          : `Solo quedan ${availableSpots} cupo(s) disponibles en este horario.`
      );
      return;
    }

    setLoading(true);
    const emailCheck = await verifyEmailExists(emailInput);
    setLoading(false);

    if (!emailCheck.valid) {
      setFormMessage(emailCheck.error || "Verifica tu correo electrónico.");
      return;
    }

    const hold = await storageService.createOrRefreshHold(
      fullDateLabel,
      selectedTime,
      count
    );
    setHoldExpiresAt(new Date(hold.expiresAt).getTime());

    const code = `AM-${Math.floor(1000 + Math.random() * 9000)}`;
    const formattedPhone = `${countryCode} ${mobilePrefix} ${phoneNumberBody}`.trim();

    const activeChildren = childrenList.slice(0, count);
    const combinedChildrenNames = activeChildren
      .map((child) => child.name.trim())
      .filter(Boolean)
      .join(", ");

    const combinedChildrenAges =
      count === 1
        ? activeChildren[0]?.age.trim() || ""
        : activeChildren
            .map((child) => `${child.name.trim()}: ${child.age.trim()}`)
            .join(", ");

    const draft: BookingItem = {
      id: code,
      type: reserveType,
      guardian: guardianInput.trim(),
      childOrInstitution:
        reserveType === "family" ? combinedChildrenNames : institutionInput.trim(),
      ageOrLevel: reserveType === "family" ? combinedChildrenAges : levelInput,
      count,
      phone: formattedPhone,
      email: emailInput.trim(),
      date: fullDateLabel,
      time: selectedTime,
      message: messageInput.trim(),
      selectedActivities: selectedActivities.map((a) => ({
        id: a.id,
        title: a.title,
        price: a.price ?? 0,
      })),
      totalPrice: totalSessionCLP,
      depositAmount: abonoAmount,
      paymentMethod: "transferencia",
      paymentStatus: "pendiente",
      status: "pendiente",
      createdAt: new Date().toLocaleString("es-CL"),
    };

    setDraftBooking(draft);
    setFormMessage("");
    setStep("payment");
  }

  async function handleFinalPaymentSubmit(e: FormEvent) {
    e.preventDefault();
    if (!draftBooking) return;

    if (paymentCategory === "transferencia" && !isValidPersonName(payerName)) {
      setFormMessage("Ingresa el nombre completo del titular de la cuenta que transfiere.");
      return;
    }

    setLoading(true);
    setFormMessage("");

    if (paymentCategory === "online") {
      await new Promise((r) => setTimeout(r, 1100));
    }

    const chosenMethod: BookingItem["paymentMethod"] =
      paymentCategory === "transferencia" ? "transferencia" : onlineProvider;

    const providerLabel =
      onlineProvider === "mercadopago"
        ? "Mercado Pago / Mercado Libre"
        : onlineProvider === "transbank"
        ? "Transbank Webpay Plus"
        : "Khipu (Transferencia Bancaria Directa)";

    const extraNote =
      paymentCategory === "transferencia"
        ? `Titular que transfiere: ${payerName.trim()}${
            draftBooking.message ? ` | ${draftBooking.message}` : ""
          }`
        : `${draftBooking.message ? draftBooking.message + " | " : ""}Pago Online (${providerLabel})`;

    const finalBooking: BookingItem = {
      ...draftBooking,
      paymentMethod: chosenMethod,
      transferSenderName:
        paymentCategory === "transferencia" ? payerName.trim() : undefined,
      paymentStatus: paymentCategory === "online" ? "pagado" : "pendiente",
      status: paymentCategory === "online" ? "confirmada" : "pendiente",
      message: extraNote,
      ...(receiptPreview ? { receiptImage: receiptPreview } : {}),
    };

    onNewBooking(finalBooking);
    const emailRes = await sendBookingEmails(finalBooking, config);

    setHoldExpiresAt(null);
    setDraftBooking(finalBooking);
    setLoading(false);
    setStep("done");
    setFormMessage(
      emailRes.ok
        ? `¡Listo! Enviamos el comprobante y resumen de la reserva ${finalBooking.id} a ${finalBooking.email}.`
        : `¡Reserva ${finalBooking.id} registrada con éxito! Guarda tu código como referencia.`
    );
  }

  function resetAll() {
    void storageService.releaseBookingHold();
    setHoldExpiresAt(null);
    setStep("form");
    setDraftBooking(null);
    setGuardianInput("");
    setInstitutionInput("");
    setLevelInput("");
    setChildCountInput("");
    setChildrenList([]);
    setOverSchoolLimit(false);
    setPhoneNumberBody("");
    setEmailInput("");
    setMessageInput("");
    setSelectedDate("");
    setSelectedTime("");
    setPayerName("");
    setReceiptPreview(undefined);
    setFormMessage("");
  }

  const formattedTimer = useMemo(() => {
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }, [remainingSeconds]);

  return (
    <section className="booking section" id="reservas">
      <div className="booking-copy">
        <span className="kicker light">Reservas</span>
        <h2>Elige la experiencia ideal para tu comunidad</h2>
        <p>
          Selecciona el tipo de sesión, tus actividades y horario. Tus cupos se retienen por 5
          minutos mientras completas el pago.
        </p>
        <div className="booking-facts">
          <div>
            <span>
              <Icon name="calendar" />
            </span>
            <p>
              <strong>Familias</strong>
              {config.familyScheduleText}
            </p>
          </div>
          <div>
            <span>
              <Icon name="school" />
            </span>
            <p>
              <strong>Instituciones</strong>
              {config.schoolScheduleText}
            </p>
          </div>
          <div>
            <span>
              <Icon name="users" />
            </span>
            <p>
              <strong>Cupo por sesión</strong>Máximo {maxCapacity} niños/as por bloque horario
            </p>
          </div>
        </div>
        <div className="payment-note" role="note">
          <strong>
            {`Total estimado: $${totalSessionCLP.toLocaleString("es-CL")} CLP (Abono 50%: $${abonoAmount.toLocaleString("es-CL")})`}
          </strong>
          <p>{config.paymentPolicyText}</p>
          <p className="mt-1.5">
            • Al cancelar una clase se devuelve el 80% del abono; la Profe retiene el 20% no
            reembolsable.
          </p>
        </div>
      </div>

      <div className="booking-form-card">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5 text-xs font-extrabold">
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full ${
                step === "form" ? "bg-[#2d3748] text-white" : "bg-[#98d8aa] text-[#2d3748]"
              }`}
            >
              1. Datos y Actividades
            </span>
            <span className="text-slate-400">→</span>
            <span
              className={`px-3 py-1 rounded-full ${
                step === "payment"
                  ? "bg-[#2d3748] text-white"
                  : step === "done"
                  ? "bg-[#98d8aa] text-[#2d3748]"
                  : "bg-slate-100 text-slate-400"
              }`}
            >
              2. Pago
            </span>
          </div>

          {remainingSeconds > 0 && step === "payment" && (
            <span className="px-3 py-1 rounded-full bg-[#ff7a6e]/15 text-[#b83227] font-extrabold">
              ⏱ Cupos retenidos: {formattedTimer}
            </span>
          )}
        </div>

        {step === "form" && (
          <>
            <div className="form-tabs" role="tablist" aria-label="Tipo de reserva">
              <button
                type="button"
                role="tab"
                aria-selected={reserveType === "family"}
                className={reserveType === "family" ? "active" : ""}
                onClick={() => handleSwitchType("family")}
              >
                <Icon name="heart" size={19} /> Familias
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={reserveType === "school"}
                className={reserveType === "school" ? "active" : ""}
                onClick={() => handleSwitchType("school")}
              >
                <Icon name="school" size={19} /> Escuelas y jardines
              </button>
            </div>

            <form onSubmit={(e) => void handleStepOneSubmit(e)}>
              <h3>
                {reserveType === "family"
                  ? "Reserva para familias"
                  : "Coordina una visita educativa"}
              </h3>
              <p>
                {reserveType === "family"
                  ? `Para niños y niñas de 5 a 7 años (máx. ${maxCapacity} cupos por bloque).`
                  : `Máximo 1 docente y hasta ${maxCapacity} alumnos por taller.`}
              </p>

              <div className="form-grid">
                {reserveType === "family" ? (
                  <>
                    <label>
                      Nombre y apellido del apoderado
                      <input
                        name="guardian"
                        required
                        value={guardianInput}
                        onChange={(e) =>
                          setGuardianInput(
                            e.target.value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ '-]/g, "")
                          )
                        }
                        placeholder="Ej. Camila Rojas"
                      />
                    </label>
                    <label>
                      Cantidad de niños (máx. {maxCapacity})
                      <input
                        name="count"
                        required
                        type="number"
                        min={1}
                        max={maxAllowedInForm || maxCapacity}
                        value={childCountInput}
                        onChange={(e) => applyChildCountValue(e.target.value)}
                        onBlur={(e) => applyChildCountValue(e.target.value)}
                        placeholder={`Ej. 1 o 2 (máx. ${maxCapacity})`}
                      />
                    </label>

                    {childrenList.slice(0, parsedCount).map((child, index) => (
                      <div key={index} className="full grid sm:grid-cols-2 gap-3.5">
                        <label>
                          {parsedCount === 1
                            ? "Nombre y apellido del niño/a"
                            : `Nombre y apellido niño/a ${index + 1}`}
                          <input
                            required
                            value={child.name}
                            onChange={(e) =>
                              handleChildFieldChange(index, "name", e.target.value)
                            }
                            placeholder={
                              parsedCount === 1 ? "Nombre y apellido" : `Nombre ${index + 1}`
                            }
                          />
                        </label>
                        <label>
                          {parsedCount === 1 ? "Edad" : `Edad niño/a ${index + 1}`}
                          <select
                            required
                            value={child.age}
                            onChange={(e) =>
                              handleChildFieldChange(index, "age", e.target.value)
                            }
                          >
                            <option value="" disabled>
                              Selecciona
                            </option>
                            <option value="5 años">5 años</option>
                            <option value="6 años">6 años</option>
                            <option value="7 años">7 años</option>
                          </select>
                        </label>
                      </div>
                    ))}
                  </>
                ) : (
                  <>
                    <label>
                      Nombre oficial del colegio o jardín
                      <input
                        name="institution"
                        required
                        value={institutionInput}
                        onChange={(e) => setInstitutionInput(e.target.value)}
                        placeholder="Ej. Colegio Santa María"
                      />
                    </label>
                    <label>
                      Docente responsable (máx. 1)
                      <input
                        name="guardian"
                        required
                        value={guardianInput}
                        onChange={(e) =>
                          setGuardianInput(
                            e.target.value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ '-]/g, "")
                          )
                        }
                        placeholder="Nombre y apellido del docente"
                      />
                    </label>
                    <label>
                      Nivel
                      <select
                        name="level"
                        required
                        value={levelInput}
                        onChange={(e) => setLevelInput(e.target.value)}
                      >
                        <option value="" disabled>
                          Selecciona
                        </option>
                        <option value="Pre-kínder">Pre-kínder</option>
                        <option value="Kínder">Kínder</option>
                        <option value="1° Básico">1° Básico</option>
                        <option value="2° Básico">2° Básico</option>
                      </select>
                    </label>
                    <label>
                      Cantidad de alumnos (máx. {maxCapacity})
                      <input
                        name="count"
                        required
                        type="number"
                        min={1}
                        max={maxCapacity}
                        value={childCountInput}
                        onChange={(e) => applyChildCountValue(e.target.value)}
                        onBlur={(e) => applyChildCountValue(e.target.value)}
                        placeholder={`Hasta ${maxCapacity} alumnos`}
                      />
                    </label>

                    {overSchoolLimit && (
                      <div className="full p-3.5 rounded-2xl bg-[#bee3f8]/45 border border-[#90cdf4] text-xs grid gap-2">
                        <p className="font-bold text-[#2d3748]">
                          El cupo estándar por taller es de hasta {maxCapacity} alumnos.
                        </p>
                        <p className="text-slate-600">
                          Si necesitan coordinar un grupo mayor, envía tu petición directa a
                          Contacto para evaluar una jornada especial.
                        </p>
                        <button
                          type="button"
                          onClick={handleGoToContactForMoreStudents}
                          className="justify-self-start px-3.5 py-1.5 rounded-xl bg-[#2d3748] text-white font-extrabold cursor-pointer"
                        >
                          Ir a Contacto por más alumnos →
                        </button>
                      </div>
                    )}
                  </>
                )}

                {/* TELÉFONO DIVIDIDO EN 3 PARTES: CÓDIGO PAÍS + 9 + 8 DÍGITOS */}
                <div className="full grid gap-1.5">
                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-[#2d3748]">
                    {reserveType === "family"
                      ? "WhatsApp o teléfono de contacto"
                      : "Teléfono institucional"}
                  </span>
                  <div className="grid grid-cols-[125px_72px_1fr] gap-2">
                    <select
                      aria-label="Código de país"
                      value={countryCode}
                      onChange={(e) => handleCountryCodeChange(e.target.value)}
                      className="border border-slate-300 rounded-xl px-2.5 py-2.5 bg-white text-xs font-bold text-[#2d3748]"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>

                    <input
                      aria-label="Prefijo móvil"
                      value={mobilePrefix}
                      onChange={(e) =>
                        setMobilePrefix(e.target.value.replace(/\D/g, "").slice(0, 2))
                      }
                      className="border border-slate-300 rounded-xl px-2.5 py-2.5 bg-slate-50 text-xs font-extrabold text-center text-[#2d3748]"
                      placeholder="9"
                    />

                    <input
                      aria-label="Número de 8 dígitos"
                      required
                      inputMode="numeric"
                      value={phoneNumberBody}
                      onChange={(e) => handlePhoneBodyChange(e.target.value)}
                      placeholder={`Ej. 51577608 (${activeCountry.digitsCount} dígitos)`}
                      className="border border-slate-300 rounded-xl px-3 py-2.5 bg-white text-xs text-[#2d3748]"
                    />
                  </div>
                </div>

                {/* CORREO ELECTRÓNICO */}
                <label className="full">
                  {reserveType === "family"
                    ? "Correo electrónico"
                    : "Correo institucional"}
                  <input
                    name="email"
                    required
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="nombre@correo.cl"
                  />
                </label>

                {/* SELECTOR FLOTANTE DE ACTIVIDADES Y SERVICIOS */}
                <div className="full relative grid gap-1.5">
                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-[#2d3748]">
                    Actividades / servicios de la sesión
                  </span>
                  <button
                    type="button"
                    onClick={() => setActivitiesModalOpen((prev) => !prev)}
                    className="w-full flex items-center justify-between text-left px-4 py-3 rounded-2xl border border-slate-300 hover:border-[#2d3748] bg-white text-xs transition cursor-pointer"
                  >
                    <span className="font-bold text-[#2d3748]">
                      {selectedActivities.length > 0
                        ? `${selectedActivities.length} actividad(es) seleccionada(s) — $${totalSessionCLP.toLocaleString("es-CL")} CLP`
                        : "Sin actividades marcadas (puedes elegir o dejar vacío)"}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#bee3f8] text-[#2d3748] font-extrabold text-[11px]">
                      {activitiesModalOpen ? "Cerrar" : "Elegir"}
                    </span>
                  </button>

                  {activitiesModalOpen && (
                    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xl grid gap-3">
                      <div className="flex items-center justify-between">
                        <strong className="text-xs text-[#2d3748]">
                          Selecciona o desmarca actividades (precios en vivo)
                        </strong>
                        <span className="text-[11px] font-extrabold text-[#ff7a6e]">
                          Total: ${totalSessionCLP.toLocaleString("es-CL")} CLP
                        </span>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                        {activities.map((act) => {
                          const checked = selectedActivityIds.includes(act.id);
                          const price = act.price ?? 0;
                          return (
                            <button
                              key={act.id}
                              type="button"
                              onClick={() => handleToggleActivity(act.id)}
                              className={`p-3 rounded-2xl border text-left transition cursor-pointer flex items-start justify-between gap-2 ${
                                checked
                                  ? "bg-[#98d8aa]/25 border-[#2d3748] ring-1 ring-[#2d3748]"
                                  : "bg-slate-50/70 border-slate-200 hover:bg-[#bee3f8]/30"
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-extrabold text-[#2d3748] truncate">
                                  {act.title}
                                </p>
                                <span className="text-[10px] text-slate-500 block">
                                  {act.time} • {act.focus}
                                </span>
                              </div>
                              <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[11px] font-extrabold text-[#2d3748] shrink-0">
                                ${price.toLocaleString("es-CL")}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() => setSelectedActivityIds([])}
                          className="text-[11px] font-bold text-slate-500 hover:text-[#2d3748] underline cursor-pointer"
                        >
                          Limpiar todo
                        </button>
                        <button
                          type="button"
                          onClick={() => setActivitiesModalOpen(false)}
                          className="px-4 py-2 rounded-xl bg-[#2d3748] text-white text-xs font-extrabold cursor-pointer"
                        >
                          Confirmar
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* FECHA DISPONIBLE */}
                <div className="relative grid gap-1.5 content-start" ref={dropdownRef}>
                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-[#2d3748]">
                    Fecha disponible
                  </span>

                  <button
                    type="button"
                    onClick={() => setDateDropdownOpen((prev) => !prev)}
                    className={`w-full flex items-center justify-between text-left px-4 py-3.5 rounded-2xl border bg-white text-sm transition cursor-pointer ${
                      dateDropdownOpen
                        ? "border-[#98d8aa] ring-2 ring-[#98d8aa]/50"
                        : "border-slate-300 hover:border-slate-400"
                    }`}
                  >
                    <span
                      className={
                        selectedDateObj ? "font-bold text-[#2d3748]" : "text-slate-500"
                      }
                    >
                      {selectedDateObj ? selectedDateObj.fullLabel : "Elige un día disponible"}
                    </span>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={`text-slate-500 transition-transform ${
                        dateDropdownOpen ? "rotate-180" : ""
                      }`}
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>

                  <span className="field-hint">
                    {reserveType === "family"
                      ? "Días completos ocupados aparecen en gris."
                      : "Solo se muestran martes y miércoles disponibles."}
                  </span>

                  {dateDropdownOpen && (
                    <div
                      className={`absolute left-0 top-[74px] z-30 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3.5 ${
                        reserveType === "family"
                          ? "w-[330px] sm:w-[370px]"
                          : "w-[270px] sm:w-[300px]"
                      }`}
                    >
                      <div
                        className={`grid gap-2.5 ${
                          reserveType === "family" ? "grid-cols-3" : "grid-cols-2"
                        }`}
                      >
                        {groupedColumns.map((col) => (
                          <div key={col.dow} className="grid gap-1.5 content-start">
                            <span className="text-xs font-extrabold text-center text-[#2d3748] pb-1.5 border-b border-slate-200 bg-slate-50 rounded-lg py-1">
                              {col.title}
                            </span>
                            {col.dates.map((d) => {
                              const isSelected = selectedDate === d.value;
                              const fullDay = isDayCompletelyFull(d);
                              return (
                                <button
                                  key={d.value}
                                  type="button"
                                  disabled={fullDay}
                                  onClick={() => handleSelectDate(d)}
                                  className={`py-2 px-1.5 rounded-xl text-xs font-bold transition text-center ${
                                    fullDay
                                      ? "bg-slate-200/80 text-slate-400 border border-slate-200 cursor-not-allowed line-through"
                                      : isSelected
                                      ? "bg-[#98d8aa] text-[#2d3748] ring-2 ring-[#2d3748] cursor-pointer"
                                      : "bg-white text-slate-700 border border-slate-200 hover:bg-[#bee3f8]/40 hover:border-[#2d3748] cursor-pointer"
                                  }`}
                                  title={
                                    fullDay
                                      ? "Sin cupos disponibles en este día"
                                      : `Seleccionar ${d.fullLabel}`
                                  }
                                >
                                  {d.shortDate}
                                </button>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* HORARIO DISPONIBLE */}
                <div className="grid gap-1.5 content-start">
                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-[#2d3748]">
                    Horario disponible
                  </span>
                  <select
                    required
                    value={selectedTime}
                    disabled={!selectedDate}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="w-full"
                  >
                    <option value="" disabled>
                      {selectedDate ? "Selecciona bloque" : "Primero elige un día"}
                    </option>
                    {availableSlots.map((slot) => {
                      const slotInfo = selectedDateObj
                        ? getSlotAvailability(selectedDateObj, slot)
                        : { remaining: maxCapacity, isFull: false };
                      return (
                        <option
                          key={slot}
                          value={slot}
                          disabled={slotInfo.isFull}
                          className={slotInfo.isFull ? "text-slate-400 bg-slate-100" : ""}
                        >
                          {slotInfo.isFull
                            ? `${slot} — Ocupado (0 cupos)`
                            : `${slot} (${slotInfo.remaining} cupos libres)`}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <label className="full">
                  Mensaje o necesidad particular
                  <textarea
                    name="message"
                    rows={2}
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Cuéntanos cómo podemos acompañarles (opcional)"
                  />
                </label>
              </div>

              <button className="button submit-button" type="submit" disabled={loading}>
                {loading
                  ? "Validando correo y reteniendo cupos..."
                  : "Retener cupos (5 min) y continuar"}{" "}
                <Icon name="arrow" size={19} />
              </button>

              {formMessage && <div className="form-message error">{formMessage}</div>}
            </form>
          </>
        )}

        {step === "payment" && draftBooking && (
          <form onSubmit={(e) => void handleFinalPaymentSubmit(e)} className="grid gap-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Paso 2 de 2 • Código {draftBooking.id}
                </span>
                <h3 className="text-2xl text-[#2d3748]">Elige tu método de pago</h3>
              </div>
              <button
                type="button"
                onClick={() => setStep("form")}
                className="text-xs font-bold text-slate-500 underline cursor-pointer"
              >
                ← Editar datos
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs flex flex-wrap justify-between gap-2">
              <div>
                <strong>{draftBooking.guardian}</strong> ({draftBooking.childOrInstitution})
                <span className="block text-slate-500">
                  {draftBooking.date} • {draftBooking.time} ({draftBooking.count} cupo/s)
                </span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 block">
                  Total ${totalSessionCLP.toLocaleString("es-CL")} • Abono (50%)
                </span>
                <strong className="text-base text-[#2d3748]">
                  ${abonoAmount.toLocaleString("es-CL")} CLP
                </strong>
              </div>
            </div>

            <p className="text-[11px] text-slate-600 bg-[#fff5f5] border border-[#feb2b2] px-3 py-2 rounded-xl">
              • Política de cancelación: se devuelve el <strong>80%</strong> del abono y la Profe
              retiene el <strong>20%</strong> no reembolsable.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentCategory("transferencia")}
                className={`p-3.5 rounded-2xl border-2 text-xs font-extrabold cursor-pointer transition text-left ${
                  paymentCategory === "transferencia"
                    ? "bg-[#98d8aa]/30 border-[#2d3748] text-[#2d3748]"
                    : "bg-white border-slate-200 text-slate-600"
                }`}
              >
                🏦 Transferencia Bancaria
                <span className="block font-normal text-[11px] mt-1 text-slate-600">
                  Transfiere indicando titular y monto
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentCategory("online")}
                className={`p-3.5 rounded-2xl border-2 text-xs font-extrabold cursor-pointer transition text-left ${
                  paymentCategory === "online"
                    ? "bg-[#bee3f8]/50 border-[#2d3748] text-[#2d3748]"
                    : "bg-white border-slate-200 text-slate-600"
                }`}
              >
                💳 Elegir Medio de Pago
                <span className="block font-normal text-[11px] mt-1 text-slate-600">
                  Mercado Pago / Mercado Libre, Transbank o Khipu
                </span>
              </button>
            </div>

            {paymentCategory === "transferencia" ? (
              <div className="p-4 rounded-2xl bg-[#f0f9ff] border border-[#bee3f8] grid gap-3 text-xs">
                <strong className="text-sm text-[#2d3748]">
                  Datos bancarios para transferir (${abonoAmount.toLocaleString("es-CL")} CLP):
                </strong>
                <pre className="whitespace-pre-wrap font-sans text-xs bg-white p-3 rounded-xl border border-slate-200 text-slate-700">
                  {config.bankDetails}
                </pre>
                <label className="grid gap-1 font-bold">
                  Nombre del titular de la cuenta que transfiere
                  <input
                    value={payerName}
                    onChange={(e) =>
                      setPayerName(
                        e.target.value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ '-]/g, "")
                      )
                    }
                    required
                    placeholder="Ej. Almara Sandoval"
                    className="border rounded-xl px-3 py-2 bg-white font-normal"
                  />
                </label>
                <label className="grid gap-1 font-bold">
                  Comprobante de transferencia (opcional)
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="border rounded-xl px-3 py-2 bg-white font-normal"
                  />
                </label>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 grid gap-3 text-xs">
                <strong className="text-sm text-[#2d3748]">
                  Haz clic en el medio de pago que deseas usar:
                </strong>

                <div className="grid sm:grid-cols-3 gap-2.5">
                  {(config.enableMercadoPago ?? true) && (
                    <button
                      type="button"
                      onClick={() => handleSelectOnlineProvider("mercadopago")}
                      className={`p-3 rounded-2xl border text-left transition cursor-pointer grid gap-1 ${
                        onlineProvider === "mercadopago"
                          ? "bg-[#bee3f8]/50 border-[#009ee3] ring-1 ring-[#009ee3]"
                          : "bg-white border-slate-200"
                      }`}
                    >
                      <span className="font-extrabold text-[#009ee3] text-xs">
                        🛒 Mercado Pago / Mercado Libre
                      </span>
                      <span className="text-[10px] text-slate-500">
                        Clic para ir a pagar
                      </span>
                    </button>
                  )}

                  {config.enableTransbank && (
                    <button
                      type="button"
                      onClick={() => handleSelectOnlineProvider("transbank")}
                      className={`p-3 rounded-2xl border text-left transition cursor-pointer grid gap-1 ${
                        onlineProvider === "transbank"
                          ? "bg-[#ff7a6e]/15 border-[#ff7a6e] ring-1 ring-[#ff7a6e]"
                          : "bg-white border-slate-200"
                      }`}
                    >
                      <span className="font-extrabold text-[#2d3748] text-xs">
                        💳 Transbank Webpay
                      </span>
                      <span className="text-[10px] text-slate-500">
                        Redcompra y tarjetas
                      </span>
                    </button>
                  )}

                  {config.enableKhipu && (
                    <button
                      type="button"
                      onClick={() => handleSelectOnlineProvider("khipu")}
                      className={`p-3 rounded-2xl border text-left transition cursor-pointer grid gap-1 ${
                        onlineProvider === "khipu"
                          ? "bg-[#98d8aa]/30 border-[#2d3748] ring-1 ring-[#2d3748]"
                          : "bg-white border-slate-200"
                      }`}
                    >
                      <span className="font-extrabold text-[#2d3748] text-xs">
                        🏦 Khipu (Elige tu banco)
                      </span>
                      <span className="text-[10px] text-slate-500">
                        Clic para elegir banco y pagar
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {formMessage && <div className="form-message error">{formMessage}</div>}

            <button className="button submit-button" type="submit" disabled={loading}>
              {loading
                ? "Procesando reserva y enviando correos..."
                : paymentCategory === "online"
                ? `Confirmar Pago ($${abonoAmount.toLocaleString("es-CL")} CLP)`
                : "Finalizar Reserva y Registrar Transferencia"}{" "}
              <Icon name="check" size={19} />
            </button>
          </form>
        )}

        {step === "done" && draftBooking && (
          <div className="p-6 rounded-2xl bg-[#98d8aa]/25 border border-[#98d8aa] grid gap-4 text-center">
            <div className="w-12 h-12 rounded-full bg-[#98d8aa] text-[#2d3748] mx-auto grid place-items-center">
              <Icon name="check" size={26} />
            </div>
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Código de Reserva
              </span>
              <h3 className="text-3xl text-[#2d3748] mt-1">{draftBooking.id}</h3>
            </div>
            <p className="text-sm text-slate-700">{formMessage}</p>
            <div className="p-3 rounded-xl bg-white text-xs text-left grid gap-1 border border-slate-200">
              <span>
                <strong>Fecha:</strong> {draftBooking.date} ({draftBooking.time})
              </span>
              <span>
                <strong>Total sesión:</strong> $
                {(draftBooking.totalPrice ?? totalSessionCLP).toLocaleString("es-CL")} CLP •{" "}
                <strong>Abono (50%):</strong> $
                {(draftBooking.depositAmount ?? abonoAmount).toLocaleString("es-CL")} CLP
              </span>
              <span>
                <strong>Método elegido:</strong>{" "}
                {draftBooking.paymentMethod === "transferencia"
                  ? `Transferencia Bancaria (Titular: ${draftBooking.transferSenderName || "-"})`
                  : draftBooking.paymentMethod === "mercadopago"
                  ? "Mercado Pago / Mercado Libre"
                  : draftBooking.paymentMethod === "transbank"
                  ? "Transbank Webpay"
                  : "Khipu (Transferencia Bancaria Directa)"}
              </span>
            </div>
            <button type="button" onClick={resetAll} className="button button-small mx-auto">
              Hacer otra reserva
            </button>
          </div>
        )}
      </div>
    </section>
  );
}