import { useEffect, useState } from "react";
import { SiteConfig } from "../../../types/project";

export function SubTabReservas({
  formConfig,
  setFormConfig,
  isBusy,
  onSave,
}: {
  formConfig: SiteConfig;
  setFormConfig: (cfg: SiteConfig) => void;
  isBusy: boolean;
  onSave: () => void;
}) {
  const [priceDraft, setPriceDraft] = useState(
    formConfig.basePriceCLP > 0 ? String(formConfig.basePriceCLP) : ""
  );

  useEffect(() => {
    setPriceDraft(formConfig.basePriceCLP > 0 ? String(formConfig.basePriceCLP) : "");
  }, [formConfig.basePriceCLP]);

  return (
    <div className="p-6 rounded-3xl bg-[#141414] border border-white/10 grid gap-6 text-[#f5f5f5]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-[#f5f5f5]">
            Sección Reservas, Horarios y Medios de Pago
          </h2>
          <p className="text-xs text-[#a3a3a3]">
            Configura horarios, cupos por bloque, datos bancarios y pasarelas online.
          </p>
        </div>
        <button
          type="button"
          disabled={isBusy}
          onClick={onSave}
          className="button button-small"
        >
          {isBusy ? "Guardando..." : "Guardar Reservas y Pagos"}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4 text-xs">
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Horario de semana
          <input
            value={formConfig.scheduleWeekdaysText}
            onChange={(e) =>
              setFormConfig({ ...formConfig, scheduleWeekdaysText: e.target.value })
            }
            placeholder="Ej. Martes a Viernes: 10:30 a 20:00 hrs"
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] placeholder:text-[#737373] font-normal"
          />
        </label>

        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Horario fin de semana / sábado
          <input
            value={formConfig.scheduleWeekendText}
            onChange={(e) =>
              setFormConfig({ ...formConfig, scheduleWeekendText: e.target.value })
            }
            placeholder="Ej. Sábados: 10:00 a 19:00 hrs"
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] placeholder:text-[#737373] font-normal"
          />
        </label>

        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Valor base referencial (CLP)
          <input
            type="text"
            inputMode="numeric"
            value={priceDraft}
            onChange={(e) => {
              const onlyDigits = e.target.value.replace(/[^\d]/g, "");
              setPriceDraft(onlyDigits);
              setFormConfig({
                ...formConfig,
                basePriceCLP: onlyDigits === "" ? 0 : Number(onlyDigits),
              });
            }}
            placeholder="Ej. 12000"
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] placeholder:text-[#737373] font-normal"
          />
        </label>

        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Cupo máximo por bloque horario (clientes)
          <input
            type="number"
            min={1}
            max={10}
            value={formConfig.maxCapacityPerSlot ?? 1}
            onChange={(e) =>
              setFormConfig({
                ...formConfig,
                maxCapacityPerSlot: Math.max(1, Number(e.target.value) || 1),
              })
            }
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>

        <label className="md:col-span-2 flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#191919] border border-white/10 cursor-pointer">
          <div>
            <strong className="text-sm text-[#f5f5f5] block">
              Exigir abono al reservar
            </strong>
            <span className="text-[11px] text-[#a3a3a3]">
              Si está desactivado, el cliente puede reservar pagando el total en el local.
            </span>
          </div>
          <input
            type="checkbox"
            checked={formConfig.requireDeposit ?? false}
            onChange={(e) =>
              setFormConfig({ ...formConfig, requireDeposit: e.target.checked })
            }
            className="w-4 h-4 accent-[#d4af37] cursor-pointer shrink-0"
          />
        </label>

        <label className="grid gap-1 font-bold text-[#c9b38c] md:col-span-2">
          Política de abono / pago
          <input
            value={formConfig.paymentPolicyText}
            onChange={(e) =>
              setFormConfig({ ...formConfig, paymentPolicyText: e.target.value })
            }
            placeholder="Ej. Puedes reservar pagando en el local o mediante transferencia / pago online."
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] placeholder:text-[#737373] font-normal"
          />
        </label>

        <label className="grid gap-1 font-bold text-[#c9b38c] md:col-span-2">
          Datos bancarios para transferencia
          <textarea
            rows={4}
            value={formConfig.bankDetails}
            onChange={(e) =>
              setFormConfig({ ...formConfig, bankDetails: e.target.value })
            }
            placeholder={"BancoEstado - CuentaRUT\nTitular: ...\nRUT: ...\nN° Cuenta: ..."}
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] placeholder:text-[#737373] font-normal"
          />
        </label>
      </div>

      {/* PASARELAS DE PAGO ONLINE */}
      <div className="p-4 rounded-2xl bg-[#191919] border border-white/10 grid gap-4 text-xs">
        <div>
          <strong className="text-sm text-[#f5f5f5]">
            Pasarelas de Pago Online (al elegir Tarjeta / Online)
          </strong>
          <p className="text-[#a3a3a3] mt-0.5">
            Activa los medios que tengas habilitados. El cliente podrá elegir entre ellos
            al momento de pagar.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          {/* Mercado Pago */}
          <div className="p-3.5 rounded-2xl bg-[#0a0a0a] border border-white/10 grid gap-2.5">
            <label className="flex items-center justify-between gap-2 font-bold text-[#f5f5f5] cursor-pointer">
              <span>Mercado Pago</span>
              <input
                type="checkbox"
                checked={formConfig.enableMercadoPago ?? true}
                onChange={(e) =>
                  setFormConfig({ ...formConfig, enableMercadoPago: e.target.checked })
                }
                className="w-4 h-4 accent-[#d4af37] cursor-pointer"
              />
            </label>
            <input
              value={formConfig.mercadoPagoLink}
              onChange={(e) =>
                setFormConfig({ ...formConfig, mercadoPagoLink: e.target.value })
              }
              placeholder="https://link.mercadopago.cl/..."
              className="border border-white/15 bg-[#141414] rounded-xl px-3 py-2 text-[#f5f5f5] placeholder:text-[#737373] font-normal"
            />
          </div>

          {/* Transbank Webpay */}
          <div className="p-3.5 rounded-2xl bg-[#0a0a0a] border border-white/10 grid gap-2.5">
            <label className="flex items-center justify-between gap-2 font-bold text-[#f5f5f5] cursor-pointer">
              <span>Transbank (Webpay)</span>
              <input
                type="checkbox"
                checked={formConfig.enableTransbank ?? false}
                onChange={(e) =>
                  setFormConfig({ ...formConfig, enableTransbank: e.target.checked })
                }
                className="w-4 h-4 accent-[#d4af37] cursor-pointer"
              />
            </label>
            <input
              value={formConfig.transbankCommerceCode || ""}
              onChange={(e) =>
                setFormConfig({ ...formConfig, transbankCommerceCode: e.target.value })
              }
              placeholder="Código de Comercio Transbank"
              className="border border-white/15 bg-[#141414] rounded-xl px-3 py-2 text-[#f5f5f5] placeholder:text-[#737373] font-normal"
            />
          </div>

          {/* Khipu */}
          <div className="p-3.5 rounded-2xl bg-[#0a0a0a] border border-white/10 grid gap-2.5">
            <label className="flex items-center justify-between gap-2 font-bold text-[#f5f5f5] cursor-pointer">
              <span>Khipu</span>
              <input
                type="checkbox"
                checked={formConfig.enableKhipu ?? false}
                onChange={(e) =>
                  setFormConfig({ ...formConfig, enableKhipu: e.target.checked })
                }
                className="w-4 h-4 accent-[#d4af37] cursor-pointer"
              />
            </label>
            <input
              value={formConfig.khipuPaymentLink || ""}
              onChange={(e) =>
                setFormConfig({ ...formConfig, khipuPaymentLink: e.target.value })
              }
              placeholder="Enlace de cobro Khipu (opcional)"
              className="border border-white/15 bg-[#141414] rounded-xl px-3 py-2 text-[#f5f5f5] placeholder:text-[#737373] font-normal"
            />
          </div>
        </div>
      </div>

      <p className="text-[11px] text-[#a3a3a3] px-1">
        La contraseña de acceso al panel administrador se gestiona de forma segura desde{" "}
        <strong className="text-[#c9b38c]">Supabase → Authentication → Users</strong>.
      </p>
    </div>
  );
}