import { useEffect, useRef, useState } from "react";

export interface CountryOption {
  code: string;
  name: string;
  mobilePrefix: string;
  digitsCount: number;
}

export const COUNTRY_CODES: CountryOption[] = [
  { code: "+56", name: "Chile", mobilePrefix: "9", digitsCount: 8 },
  { code: "+58", name: "Venezuela", mobilePrefix: "4", digitsCount: 9 },
  { code: "+54", name: "Argentina", mobilePrefix: "9", digitsCount: 9 },
  { code: "+51", name: "Perú", mobilePrefix: "9", digitsCount: 8 },
  { code: "+57", name: "Colombia", mobilePrefix: "3", digitsCount: 9 },
];

function CountryFlag({ code }: { code: string }) {
  switch (code) {
    case "+56":
      return (
        <svg viewBox="0 0 24 16" className="w-5 h-3.5 rounded-[2px] shrink-0" aria-hidden="true">
          <rect width="24" height="8" fill="#ffffff" />
          <rect y="8" width="24" height="8" fill="#d52b1e" />
          <rect width="8" height="8" fill="#0039a6" />
          <circle cx="4" cy="4" r="1.5" fill="#ffffff" />
        </svg>
      );
    case "+58":
      return (
        <svg viewBox="0 0 24 16" className="w-5 h-3.5 rounded-[2px] shrink-0" aria-hidden="true">
          <rect width="24" height="5.33" fill="#ffcc00" />
          <rect y="5.33" width="24" height="5.34" fill="#00247d" />
          <rect y="10.67" width="24" height="5.33" fill="#cf142b" />
          <path
            d="M8 8.7 A4.5 4.5 0 0 1 16 8.7"
            fill="none"
            stroke="#ffffff"
            strokeWidth="0.9"
            strokeDasharray="1 1"
          />
        </svg>
      );
    case "+54":
      return (
        <svg viewBox="0 0 24 16" className="w-5 h-3.5 rounded-[2px] shrink-0" aria-hidden="true">
          <rect width="24" height="5.33" fill="#74acdf" />
          <rect y="5.33" width="24" height="5.34" fill="#ffffff" />
          <rect y="10.67" width="24" height="5.33" fill="#74acdf" />
          <circle cx="12" cy="8" r="1.6" fill="#f6b40e" />
        </svg>
      );
    case "+51":
      return (
        <svg viewBox="0 0 24 16" className="w-5 h-3.5 rounded-[2px] shrink-0" aria-hidden="true">
          <rect width="8" height="16" fill="#d91023" />
          <rect x="8" width="8" height="16" fill="#ffffff" />
          <rect x="16" width="8" height="16" fill="#d91023" />
        </svg>
      );
    case "+57":
      return (
        <svg viewBox="0 0 24 16" className="w-5 h-3.5 rounded-[2px] shrink-0" aria-hidden="true">
          <rect width="24" height="8" fill="#fcd116" />
          <rect y="8" width="24" height="4" fill="#003893" />
          <rect y="12" width="24" height="4" fill="#ce1126" />
        </svg>
      );
    default:
      return null;
  }
}

interface PhoneInputProps {
  countryCode: string;
  mobilePrefix: string;
  phoneNumberBody: string;
  onCountryChange: (code: string) => void;
  onPrefixChange: (prefix: string) => void;
  onBodyChange: (body: string) => void;
}

export function PhoneInput({
  countryCode,
  mobilePrefix,
  phoneNumberBody,
  onCountryChange,
  onPrefixChange,
  onBodyChange,
}: PhoneInputProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const active =
    COUNTRY_CODES.find((c) => c.code === countryCode) || COUNTRY_CODES[0];

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <div className="full relative grid gap-1.5" ref={wrapperRef}>
      <span className="text-[11px] uppercase tracking-wider font-bold text-[#c9b38c]">
        WhatsApp o teléfono
      </span>

      <div className="flex items-center rounded-xl border border-white/15 focus-within:border-[#d4af37] focus-within:ring-2 focus-within:ring-[#d4af37]/20 bg-[#0a0a0a] transition overflow-visible">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Seleccionar país"
          className="flex items-center gap-2 px-3 h-11 text-xs font-bold text-[#f5f5f5] hover:bg-white/5 rounded-l-xl shrink-0 cursor-pointer"
        >
          <CountryFlag code={active.code} />
          <span>{active.code}</span>
          <span className="text-[#d4af37] text-[10px]">▾</span>
        </button>

        <span className="h-6 w-px bg-white/15 shrink-0" />

        <input
          type="text"
          inputMode="numeric"
          aria-label="Prefijo móvil"
          value={mobilePrefix}
          onChange={(e) =>
            onPrefixChange(e.target.value.replace(/\D/g, "").slice(0, 2))
          }
          placeholder={active.mobilePrefix}
          className="text-center text-xs font-bold text-[#d4af37] shrink-0"
          style={{
            width: "44px",
            minHeight: "44px",
            padding: "0 4px",
            border: 0,
            borderRadius: 0,
            background: "transparent",
            boxShadow: "none",
          }}
        />

        <span className="h-6 w-px bg-white/10 shrink-0" />

        <input
          type="tel"
          required
          inputMode="numeric"
          aria-label="Número de teléfono"
          value={phoneNumberBody}
          onChange={(e) =>
            onBodyChange(e.target.value.replace(/\D/g, "").slice(0, active.digitsCount))
          }
          placeholder={`12345678 (${active.digitsCount} dígitos)`}
          className="text-xs text-[#f5f5f5] placeholder:text-[#737373]"
          style={{
            width: "auto",
            flex: "1 1 0%",
            minWidth: 0,
            minHeight: "44px",
            padding: "0 12px",
            border: 0,
            borderRadius: 0,
            background: "transparent",
            boxShadow: "none",
          }}
        />
      </div>

      {open && (
        <div className="absolute left-0 top-[68px] z-40 w-56 rounded-2xl bg-[#141414] border border-[#d4af37]/40 shadow-2xl p-1.5 grid gap-1">
          {COUNTRY_CODES.map((c) => {
            const selected = c.code === active.code;
            return (
              <button
                key={c.code}
                type="button"
                onClick={() => {
                  onCountryChange(c.code);
                  setOpen(false);
                }}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition cursor-pointer ${
                  selected
                    ? "bg-[#b91c1c]/25 text-white border border-[#d4af37]/50 font-bold"
                    : "text-[#f5f5f5] hover:bg-white/10 border border-transparent"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <CountryFlag code={c.code} />
                  <span>{c.name}</span>
                </span>
                <span className="text-[#d4af37] font-bold">{c.code}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}