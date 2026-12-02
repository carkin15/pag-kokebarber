import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { sendBookingEmails } from "../../services/emailService";
import { storageService } from "../../services/storageService";
import {
  BookingItem,
  OnlinePaymentProvider,
  ServiceItem,
  SiteConfig,
} from "../../types/project";
import { Icon } from "../common/Icon";

interface DateOption {
  value: string;
  shortDate: string;
  fullLabel: string;
  dayOfWeek: number;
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

function isValidPersonName(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 2) return false;
  return /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+(?:[ '-][A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*$/.test(trimmed);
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
      error: `¿Quisiste escribir ${trimmed.split("@")[0]}@${TYPO_DOMAIN_SUGGESTIONS[domain]}? Revisa el dominio.`,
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
          error: `El dominio "@${domain}" no parece tener correo activo. Verifica tu correo.`,
        };
      }
    }
  } catch {
    // Continuar si falla red DNS
  }

  return { valid: true };
}

// Días disponibles: Martes (2) a Sábado (6)
function getUpcomingBarberDates(daysAhead = 21): DateOption[] {
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  const list: DateOption[] = [];
  for (let i = 0; i < daysAhead; i++) {
    const candidate = new Date(today);
    candidate.setDate(today.getDate() + i);
    const dow = candidate.getDay();

    // Martes a Sábado (2, 3, 4, 5, 6)
    if (dow >= 2 && dow <= 6) {
      const yyyy = candidate.getFullYear();
      const mm = String(candidate.getMonth() + 1).padStart(2, "0");
      const dd = String(candidate.getDate()).padStart(2, "0");
      const value = `${yyyy}-${mm}-${dd}`;

      const shortDate = candidate.toLocaleDateString("es-CL", {
        weekday: "short",
        day: "numeric",
        month: "short",
      });

      const rawFull = candidate.toLocaleDateString("es-CL", {
        weekday: "long",
        day: "numeric",
        month: "long",
      });
      const fullLabel = rawFull.charAt(0).toUpperCase() + rawFull.slice(1);

      list.push({ value, shortDate, fullLabel, dayOfWeek: dow });
    }
  }
  return list;
}

function getTimeSlotsForDay(dayOfWeek: number | null): string[] {
  if (dayOfWeek === null) return [];
  if (dayOfWeek === 6) {
    return [
      "10:00 hrs",
      "11:00 hrs",
      "12:00 hrs",
      "13:00 hrs",
      "15:00 hrs",
      "16:00 hrs",
      "17:00 hrs",
      "18:00 hrs",
    ];
  }
  return [
    "10:30 hrs",
    "11:30 hrs",
    "12:30 hrs",
    "14:30 hrs",
    "15:30 hrs",
    "16:30 hrs",
    "17:30 hrs",
    "18:30 hrs",
    "19:30 hrs",
  ];
}

export function Booking({
  config,
  services = [],
  bookings = [],
  onNewBooking,
}: {
  config: SiteConfig;
  services?: ServiceItem[];
  bookings?: BookingItem[];
  onNewBooking: (b: BookingItem) => void;
}) {
  const maxCapacity = Math.max(1, config.maxCapacityPerSlot ?? 1);

  const [clientName, setClientName] = useState("");
  const [countryCode, setCountryCode] = useState("+56");
  const [mobilePrefix, setMobilePrefix] = useState("9");
  const [phoneNumberBody, setPhoneNumberBody] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [messageInput, setMessageInput] = useState("");

  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(() =>
    services[0] ? [services[0].id] : []
  );
  const [servicesModalOpen, setServicesModalOpen] = useState(false);

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [holdExpiresAt, setHoldExpiresAt] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);

  const [step, setStep] = useState<"form" | "payment" | "done">("form");
  const [draftBooking, setDraftBooking] = useState<BookingItem | null>(null);
  const [paymentCategory, setPaymentCategory] = useState<
    "local" | "transferencia" | "online"
  >("local");
  const [onlineProvider, setOnlineProvider] =
    useState<OnlinePaymentProvider>("mercadopago");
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
            "Se agotó el tiempo de 5 minutos para confirmar tu hora. Vuelve a seleccionar el bloque."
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

  const upcomingDates = useMemo(() => getUpcomingBarberDates(21), []);
  const selectedDateObj = upcomingDates.find((d) => d.value === selectedDate);
  const availableSlots = getTimeSlotsForDay(
    selectedDateObj ? selectedDateObj.dayOfWeek : null
  );

  function getSlotAvailability(dateOption: DateOption, slotLabel: string) {
    const fullDateString = `${dateOption.fullLabel} (${dateOption.value})`;
    const occupied = storageService.getOccupiedSpotsForSlot(fullDateString, slotLabel);
    const remaining = Math.max(0, maxCapacity - occupied);
    return { occupied, remaining, isFull: remaining <= 0 };
  }

  function isDayCompletelyFull(dateOption: DateOption): boolean {
    const slots = getTimeSlotsForDay(dateOption.dayOfWeek);
    if (slots.length === 0) return true;
    return slots.every((slot) => getSlotAvailability(dateOption, slot).isFull);
  }

  const selectedServices = useMemo(() => {
    const map = new Map(services.map((s) => [s.id, s]));
    return selectedServiceIds
      .map((id) => map.get(id))
      .filter((s): s is ServiceItem => Boolean(s));
  }, [services, selectedServiceIds]);

  const totalCLP = useMemo(() => {
    const sum = selectedServices.reduce((acc, item) => acc + (item.price ?? 0), 0);
    return sum > 0 ? sum : config.basePriceCLP;
  }, [selectedServices, config.basePriceCLP]);

  function handleCountryCodeChange(nextCode: string) {
    setCountryCode(nextCode);
    const found = COUNTRY_CODES.find((c) => c.code === nextCode);
    if (found) setMobilePrefix(found.mobilePrefix);
    setPhoneNumberBody("");
  }

  function handlePhoneBodyChange(raw: string) {
    const digitsOnly = raw.replace(/\D/g, "").slice(0, activeCountry.digitsCount);
    setPhoneNumberBody(digitsOnly);
  }

  function handleToggleService(serviceId: string) {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  }

  function handleSelectDate(dateOption: DateOption) {
    if (isDayCompletelyFull(dateOption)) return;
    setSelectedDate(dateOption.value);
    const slots = getTimeSlotsForDay(dateOption.dayOfWeek);
    const firstAvailableSlot = slots.find(
      (slot) => !getSlotAvailability(dateOption, slot).isFull
    );
    setSelectedTime(firstAvailableSlot || "");
    setDateDropdownOpen(false);
    setFormMessage("");
  }

  function handleSelectOnlineProvider(provider: OnlinePaymentProvider) {
    setOnlineProvider(provider);
    if (provider === "mercadopago" && config.mercadoPagoLink?.trim()) {
      window.open(config.mercadoPagoLink.trim(), "_blank", "noopener,noreferrer");
    } else if (provider === "khipu" && config.khipuPaymentLink?.trim()) {
      window.open(config.khipuPaymentLink.trim(), "_blank", "noopener,noreferrer");
    }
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

    if (!isValidPersonName(clientName)) {
      setFormMessage("Ingresa tu nombre y apellido (solo letras).");
      return;
    }

    if (selectedServices.length === 0) {
      setFormMessage("Selecciona al menos un servicio (ej. Corte Clásico o Fade).");
      return;
    }

    if (phoneNumberBody.length !== activeCountry.digitsCount) {
      setFormMessage(
        `Completa los ${activeCountry.digitsCount} dígitos de tu WhatsApp después de ${activeCountry.code} ${mobilePrefix}.`
      );
      return;
    }

    if (!selectedDate || !selectedTime || !selectedDateObj) {
      setFormMessage("Elige un día disponible y su bloque horario.");
      return;
    }

    const fullDateLabel = `${selectedDateObj.fullLabel} (${selectedDateObj.value})`;
    const occupied = storageService.getOccupiedSpotsForSlot(fullDateLabel, selectedTime);
    if (occupied >= maxCapacity) {
      setFormMessage("Este horario acaba de ser tomado. Elige otro bloque disponible.");
      return;
    }

    setLoading(true);
    const emailCheck = await verifyEmailExists(emailInput);
    setLoading(false);

    if (!emailCheck.valid) {
      setFormMessage(emailCheck.error || "Verifica tu correo electrónico.");
      return;
    }

    const hold = await storageService.createOrRefreshHold(fullDateLabel, selectedTime, 1);
    setHoldExpiresAt(new Date(hold.expiresAt).getTime());

    const code = `KB-${Math.floor(1000 + Math.random() * 9000)}`;
    const formattedPhone = `${countryCode} ${mobilePrefix} ${phoneNumberBody}`.trim();

    const draft: BookingItem = {
      id: code,
      clientName: clientName.trim(),
      phone: formattedPhone,
      email: emailInput.trim(),
      date: fullDateLabel,
      time: selectedTime,
      count: 1,
      message: messageInput.trim(),
      selectedServices: selectedServices.map((s) => ({
        id: s.id,
        title: s.title,
        price: s.price,
      })),
      totalPrice: totalCLP,
      depositAmount: 0,
      paymentMethod: "local",
      paymentStatus: "pendiente",
      status: "pendiente",
      createdAt: new Date().toLocaleString("es-CL"),
    };

    setDraftBooking(draft);
    setFormMessage("");
    setStep("payment");
  }

  async function handleFinalSubmit(e: FormEvent) {
    e.preventDefault();
    if (!draftBooking) return;

    if (paymentCategory === "transferencia" && !isValidPersonName(payerName)) {
      setFormMessage("Ingresa el nombre del titular de la cuenta que transfiere.");
      return;
    }

    setLoading(true);
    setFormMessage("");

    const chosenMethod: BookingItem["paymentMethod"] =
      paymentCategory === "local"
        ? "local"
        : paymentCategory === "transferencia"
        ? "transferencia"
        : onlineProvider;

    const finalBooking: BookingItem = {
      ...draftBooking,
      paymentMethod: chosenMethod,
      transferSenderName:
        paymentCategory === "transferencia" ? payerName.trim() : undefined,
      paymentStatus: paymentCategory === "online" ? "pagado" : "pendiente",
      status: paymentCategory === "online" ? "confirmada" : "pendiente",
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
        ? `¡Listo! Enviamos el detalle de tu reserva ${finalBooking.id} a ${finalBooking.email}.`
        : `¡Hora reservada con éxito! Tu código es ${finalBooking.id}.`
    );
  }

  function resetAll() {
    void storageService.releaseBookingHold();
    setHoldExpiresAt(null);
    setStep("form");
    setDraftBooking(null);
    setClientName("");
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

  // Evitar variable sin usar bookings
  void bookings;

  return (
    <section className="booking section" id="reservas">
      <div className="booking-copy">
        <span className="kicker">Agenda online</span>
        <h2>
          Reserva tu hora en <em>{config.brandName}</em>
        </h2>
        <p>
          Selecciona tu servicio, el día y la hora que más te acomode. Retenemos tu bloque por 5
          minutos mientras confirmas.
        </p>

        <div className="booking-facts">
          <div>
            <span>
              <Icon name="calendar" />
            </span>
            <p>
              <strong>Martes a Viernes</strong>
              {config.scheduleWeekdaysText}
            </p>
          </div>
          <div>
            <span>
              <Icon name="clock" />
            </span>
            <p>
              <strong>Sábados</strong>
              {config.scheduleWeekendText}
            </p>
          </div>
          <div>
            <span>
              <Icon name="map" />
            </span>
            <p>
              <strong>Ubicación del local</strong>
              {config.addressText}
            </p>
          </div>
        </div>

        <div className="payment-note" role="note">
          <strong>Total seleccionado: ${totalCLP.toLocaleString("es-CL")} CLP</strong>
          <p>{config.paymentPolicyText}</p>
        </div>
      </div>

      <div className="booking-form-card">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5 text-xs font-bold">
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full ${
                step === "form"
                  ? "bg-[#b91c1c] text-white"
                  : "bg-[#d4af37]/20 text-[#d4af37] border border-[#d4af37]/40"
              }`}
            >
              1. Servicio y Hora
            </span>
            <span className="text-[#a3a3a3]">→</span>
            <span
              className={`px-3 py-1 rounded-full ${
                step === "payment"
                  ? "bg-[#b91c1c] text-white"
                  : step === "done"
                  ? "bg-[#d4af37]/20 text-[#d4af37]"
                  : "bg-white/5 text-[#a3a3a3]"
              }`}
            >
              2. Confirmación
            </span>
          </div>

          {remainingSeconds > 0 && step === "payment" && (
            <span className="px-3 py-1 rounded-full bg-[#b91c1c]/25 border border-[#b91c1c] text-[#fca5a5]">
              ⏱ Bloque retenido: {formattedTimer}
            </span>
          )}
        </div>

        {step === "form" && (
          <form onSubmit={(e) => void handleStepOneSubmit(e)}>
            <h3>Completa tus datos</h3>
            <p>Recibirás el código de confirmación en tu correo electrónico.</p>

            <div className="form-grid">
              <label className="full">
                Nombre y apellido
                <input
                  required
                  value={clientName}
                  onChange={(e) =>
                    setClientName(
                      e.target.value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ '-]/g, "")
                    )
                  }
                  placeholder="Ej. Matías Contreras"
                />
              </label>

              {/* TELÉFONO DIVIDIDO EN 3 PARTES */}
              <div className="full grid gap-1.5">
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#c9b38c]">
                  WhatsApp o teléfono
                </span>
                <div className="grid grid-cols-[125px_68px_1fr] gap-2">
                  <select
                    aria-label="Código de país"
                    value={countryCode}
                    onChange={(e) => handleCountryCodeChange(e.target.value)}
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
                    className="text-center font-bold"
                    placeholder="9"
                  />

                  <input
                    aria-label="Número de teléfono"
                    required
                    inputMode="numeric"
                    value={phoneNumberBody}
                    onChange={(e) => handlePhoneBodyChange(e.target.value)}
                    placeholder={`Ej. 12345678 (${activeCountry.digitsCount} dígitos)`}
                  />
                </div>
              </div>

              <label className="full">
                Correo electrónico
                <input
                  required
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="nombre@correo.cl"
                />
              </label>

              {/* SELECTOR DE SERVICIOS */}
              <div className="full relative grid gap-1.5">
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#c9b38c]">
                  Servicios a realizar
                </span>
                <button
                  type="button"
                  onClick={() => setServicesModalOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between text-left px-4 py-3 rounded-xl border border-white/15 hover:border-[#d4af37] bg-[#0a0a0a] text-xs transition cursor-pointer"
                >
                  <span className="font-semibold text-[#f5f5f5]">
                    {selectedServices.length > 0
                      ? `${selectedServices.map((s) => s.title).join(" + ")} — $${totalCLP.toLocaleString("es-CL")} CLP`
                      : "Selecciona uno o más servicios"}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#b91c1c] text-white font-bold text-[11px] shrink-0">
                    {servicesModalOpen ? "Listo" : "Elegir"}
                  </span>
                </button>

                {servicesModalOpen && (
                  <div className="p-4 rounded-2xl bg-[#111111] border border-[#d4af37]/40 shadow-2xl grid gap-3">
                    <div className="flex items-center justify-between">
                      <strong className="text-xs text-[#f5f5f5]">
                        Marca los servicios que deseas
                      </strong>
                      <span className="text-xs font-bold text-[#d4af37]">
                        Total: ${totalCLP.toLocaleString("es-CL")} CLP
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2.5 max-h-60 overflow-y-auto pr-1">
                      {services.map((srv) => {
                        const checked = selectedServiceIds.includes(srv.id);
                        return (
                          <button
                            key={srv.id}
                            type="button"
                            onClick={() => handleToggleService(srv.id)}
                            className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-start justify-between gap-2 ${
                              checked
                                ? "bg-[#b91c1c]/20 border-[#d4af37]"
                                : "bg-[#191919] border-white/10 hover:border-white/30"
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#f5f5f5] truncate">
                                {srv.title}
                              </p>
                              <span className="text-[11px] text-[#a3a3a3] block">
                                {srv.duration}
                              </span>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-[#0a0a0a] border border-[#d4af37]/40 text-[11px] font-bold text-[#d4af37] shrink-0">
                              ${srv.price.toLocaleString("es-CL")}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* DÍA DISPONIBLE */}
              <div className="relative grid gap-1.5 content-start" ref={dropdownRef}>
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#c9b38c]">
                  Día disponible
                </span>
                <button
                  type="button"
                  onClick={() => setDateDropdownOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between text-left px-3.5 py-3 rounded-xl border border-white/15 hover:border-[#d4af37] bg-[#0a0a0a] text-xs transition cursor-pointer"
                >
                  <span
                    className={
                      selectedDateObj ? "font-bold text-[#f5f5f5]" : "text-[#a3a3a3]"
                    }
                  >
                    {selectedDateObj ? selectedDateObj.fullLabel : "Elige un día"}
                  </span>
                  <span className="text-[#d4af37]">▾</span>
                </button>

                {dateDropdownOpen && (
                  <div className="absolute left-0 top-[72px] z-30 w-[290px] sm:w-[340px] bg-[#141414] rounded-2xl shadow-2xl border border-[#d4af37]/40 p-3 grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                    {upcomingDates.map((d) => {
                      const isSelected = selectedDate === d.value;
                      const fullDay = isDayCompletelyFull(d);
                      return (
                        <button
                          key={d.value}
                          type="button"
                          disabled={fullDay}
                          onClick={() => handleSelectDate(d)}
                          className={`py-2 px-2.5 rounded-xl text-xs font-semibold transition text-left ${
                            fullDay
                              ? "bg-white/5 text-white/30 cursor-not-allowed line-through"
                              : isSelected
                              ? "bg-[#b91c1c] text-white border border-[#d4af37]"
                              : "bg-[#191919] text-[#f5f5f5] border border-white/10 hover:border-[#d4af37] cursor-pointer"
                          }`}
                        >
                          {d.shortDate}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* HORA DISPONIBLE */}
              <div className="grid gap-1.5 content-start">
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#c9b38c]">
                  Hora disponible
                </span>
                <select
                  required
                  value={selectedTime}
                  disabled={!selectedDate}
                  onChange={(e) => setSelectedTime(e.target.value)}
                >
                  <option value="" disabled>
                    {selectedDate ? "Selecciona hora" : "Primero elige un día"}
                  </option>
                  {availableSlots.map((slot) => {
                    const slotInfo = selectedDateObj
                      ? getSlotAvailability(selectedDateObj, slot)
                      : { isFull: false };
                    return (
                      <option key={slot} value={slot} disabled={slotInfo.isFull}>
                        {slotInfo.isFull ? `${slot} — Ocupado` : `${slot} (Disponible)`}
                      </option>
                    );
                  })}
                </select>
              </div>

              <label className="full">
                Indicaciones para el barbero (opcional)
                <textarea
                  rows={2}
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Ej. Mid fade con navaja, perfilado de barba..."
                />
              </label>
            </div>

            <button className="button submit-button" type="submit" disabled={loading}>
              {loading ? "Validando disponibilidad..." : "Continuar a confirmación"}{" "}
              <Icon name="arrow" size={19} />
            </button>

            {formMessage && <div className="form-message error">{formMessage}</div>}
          </form>
        )}

        {step === "payment" && draftBooking && (
          <form onSubmit={(e) => void handleFinalSubmit(e)} className="grid gap-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#d4af37]">
                  Paso 2 de 2 • Código {draftBooking.id}
                </span>
                <h3 className="text-xl text-[#f5f5f5]">Confirma tu forma de pago</h3>
              </div>
              <button
                type="button"
                onClick={() => setStep("form")}
                className="text-xs font-semibold text-[#a3a3a3] hover:text-white underline cursor-pointer"
              >
                ← Editar datos
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0a0a0a] border border-white/10 text-xs flex flex-wrap justify-between gap-2">
              <div>
                <strong className="text-[#f5f5f5]">{draftBooking.clientName}</strong>
                <span className="block text-[#a3a3a3] mt-0.5">
                  {draftBooking.date} • {draftBooking.time}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[#a3a3a3] block">Total servicio</span>
                <strong className="text-base text-[#d4af37]">
                  ${totalCLP.toLocaleString("es-CL")} CLP
                </strong>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentCategory("local")}
                className={`p-3 rounded-xl border text-xs font-bold cursor-pointer transition text-left ${
                  paymentCategory === "local"
                    ? "bg-[#b91c1c]/20 border-[#d4af37] text-[#f5f5f5]"
                    : "bg-[#0a0a0a] border-white/10 text-[#a3a3a3]"
                }`}
              >
                💈 Pago en el local
                <span className="block font-normal text-[11px] mt-1 text-[#a3a3a3]">
                  Pagas al terminar tu corte
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentCategory("transferencia")}
                className={`p-3 rounded-xl border text-xs font-bold cursor-pointer transition text-left ${
                  paymentCategory === "transferencia"
                    ? "bg-[#b91c1c]/20 border-[#d4af37] text-[#f5f5f5]"
                    : "bg-[#0a0a0a] border-white/10 text-[#a3a3a3]"
                }`}
              >
                🏦 Transferencia
                <span className="block font-normal text-[11px] mt-1 text-[#a3a3a3]">
                  Datos bancarios directos
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentCategory("online")}
                className={`p-3 rounded-xl border text-xs font-bold cursor-pointer transition text-left ${
                  paymentCategory === "online"
                    ? "bg-[#b91c1c]/20 border-[#d4af37] text-[#f5f5f5]"
                    : "bg-[#0a0a0a] border-white/10 text-[#a3a3a3]"
                }`}
              >
                💳 Pago Online
                <span className="block font-normal text-[11px] mt-1 text-[#a3a3a3]">
                  Mercado Pago / Tarjetas
                </span>
              </button>
            </div>

            {paymentCategory === "transferencia" && (
              <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/10 grid gap-3 text-xs">
                <strong className="text-[#d4af37]">
                  Datos para transferir (${totalCLP.toLocaleString("es-CL")} CLP):
                </strong>
                <pre className="whitespace-pre-wrap font-sans text-xs bg-[#141414] p-3 rounded-lg border border-white/10 text-[#f5f5f5]">
                  {config.bankDetails}
                </pre>
                <label className="grid gap-1 font-bold text-[#c9b38c]">
                  Nombre del titular que transfiere
                  <input
                    value={payerName}
                    onChange={(e) =>
                      setPayerName(
                        e.target.value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ '-]/g, "")
                      )
                    }
                    required
                    placeholder="Ej. Matías Contreras"
                    className="border border-white/15 bg-[#141414] rounded-lg px-3 py-2 text-[#f5f5f5] font-normal"
                  />
                </label>
                <label className="grid gap-1 font-bold text-[#c9b38c]">
                  Comprobante (opcional)
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="border border-white/15 bg-[#141414] rounded-lg px-3 py-2 text-[#f5f5f5] font-normal"
                  />
                </label>
              </div>
            )}

            {paymentCategory === "online" && (
              <div className="p-4 rounded-xl bg-[#0a0a0a] border border-white/10 grid gap-3 text-xs">
                <strong className="text-[#d4af37]">Selecciona tu pasarela de pago:</strong>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {(config.enableMercadoPago ?? true) && (
                    <button
                      type="button"
                      onClick={() => handleSelectOnlineProvider("mercadopago")}
                      className={`p-3 rounded-xl border text-left cursor-pointer ${
                        onlineProvider === "mercadopago"
                          ? "bg-[#b91c1c]/20 border-[#d4af37]"
                          : "bg-[#141414] border-white/10"
                      }`}
                    >
                      <span className="font-bold text-[#f5f5f5] block">
                        Mercado Pago / Tarjetas
                      </span>
                      <span className="text-[11px] text-[#a3a3a3]">
                        Clic para abrir enlace de pago
                      </span>
                    </button>
                  )}
                  {config.enableKhipu && (
                    <button
                      type="button"
                      onClick={() => handleSelectOnlineProvider("khipu")}
                      className={`p-3 rounded-xl border text-left cursor-pointer ${
                        onlineProvider === "khipu"
                          ? "bg-[#b91c1c]/20 border-[#d4af37]"
                          : "bg-[#141414] border-white/10"
                      }`}
                    >
                      <span className="font-bold text-[#f5f5f5] block">
                        Khipu (Transferencia rápida)
                      </span>
                      <span className="text-[11px] text-[#a3a3a3]">
                        Clic para elegir tu banco
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {formMessage && <div className="form-message error">{formMessage}</div>}

            <button className="button submit-button" type="submit" disabled={loading}>
              {loading ? "Confirmando reserva..." : "Confirmar Reserva"}{" "}
              <Icon name="check" size={19} />
            </button>
          </form>
        )}

        {step === "done" && draftBooking && (
          <div className="p-6 rounded-2xl bg-[#0a0a0a] border border-[#d4af37] grid gap-4 text-center">
            <div className="w-12 h-12 rounded-full bg-[#b91c1c] border border-[#d4af37] text-white mx-auto grid place-items-center">
              <Icon name="check" size={24} />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#d4af37]">
                Código de Reserva
              </span>
              <h3 className="text-3xl text-[#f5f5f5] mt-1">{draftBooking.id}</h3>
            </div>
            <p className="text-sm text-[#a3a3a3]">{formMessage}</p>
            <div className="p-3.5 rounded-xl bg-[#141414] text-xs text-left grid gap-1.5 border border-white/10">
              <span>
                <strong className="text-[#d4af37]">Fecha y hora:</strong> {draftBooking.date} —{" "}
                {draftBooking.time}
              </span>
              <span>
                <strong className="text-[#d4af37]">Total:</strong> $
                {(draftBooking.totalPrice ?? totalCLP).toLocaleString("es-CL")} CLP
              </span>
              <span>
                <strong className="text-[#d4af37]">Dirección:</strong> {config.addressText}
              </span>
            </div>
            <button type="button" onClick={resetAll} className="button button-small mx-auto">
              Agendar otra hora
            </button>
          </div>
        )}
      </div>
    </section>
  );
}