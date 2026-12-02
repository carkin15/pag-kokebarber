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
  return (
    <div className="p-6 rounded-3xl bg-white border border-slate-200 grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-[#2d3748]">Sección Reservas, Horarios y Medios de Pago</h2>
          <p className="text-xs text-slate-500">
            Configura horarios, cupos máximos, datos bancarios y las pasarelas de pago online disponibles.
          </p>
        </div>
        <button
          type="button"
          disabled={isBusy}
          onClick={onSave}
          className="button button-small"
        >
          Guardar Reservas y Pagos
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4 text-xs">
        <label className="grid gap-1 font-bold">
          Horario Familias
          <input
            value={formConfig.familyScheduleText}
            onChange={(e) =>
              setFormConfig({ ...formConfig, familyScheduleText: e.target.value })
            }
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          Horario Instituciones
          <input
            value={formConfig.schoolScheduleText}
            onChange={(e) =>
              setFormConfig({ ...formConfig, schoolScheduleText: e.target.value })
            }
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          Valor Base Referencial (CLP)
          <input
            type="number"
            value={formConfig.sessionPriceCLP}
            onChange={(e) =>
              setFormConfig({ ...formConfig, sessionPriceCLP: Number(e.target.value) })
            }
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          Cupo Máximo por Bloque Horario (Niños)
          <input
            type="number"
            min={1}
            max={30}
            value={formConfig.maxCapacityPerSlot ?? 12}
            onChange={(e) =>
              setFormConfig({
                ...formConfig,
                maxCapacityPerSlot: Math.max(1, Number(e.target.value)),
              })
            }
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold md:col-span-2">
          Política de Abono / Pago
          <input
            value={formConfig.paymentPolicyText}
            onChange={(e) =>
              setFormConfig({ ...formConfig, paymentPolicyText: e.target.value })
            }
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold md:col-span-2">
          Datos Bancarios para Transferencia
          <textarea
            rows={4}
            value={formConfig.bankDetails}
            onChange={(e) => setFormConfig({ ...formConfig, bankDetails: e.target.value })}
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
      </div>

      {/* PASARELAS DE PAGO ONLINE */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid gap-4 text-xs">
        <div>
          <strong className="text-sm text-[#2d3748]">Pasarelas de Pago Online (al elegir Tarjeta / Online)</strong>
          <p className="text-slate-500 mt-0.5">
            Activa los medios que tengas habilitados. El cliente podrá elegir entre ellos al momento de pagar.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          {/* Mercado Pago */}
          <div className="p-3.5 rounded-2xl bg-white border border-slate-200 grid gap-2">
            <label className="flex items-center justify-between font-extrabold text-[#2d3748] cursor-pointer">
              <span>Mercado Pago / Mercado Libre</span>
              <input
                type="checkbox"
                checked={formConfig.enableMercadoPago ?? true}
                onChange={(e) =>
                  setFormConfig({ ...formConfig, enableMercadoPago: e.target.checked })
                }
              />
            </label>
            <input
              value={formConfig.mercadoPagoLink}
              onChange={(e) =>
                setFormConfig({ ...formConfig, mercadoPagoLink: e.target.value })
              }
              placeholder="https://link.mercadopago.cl/..."
              className="border rounded-xl px-3 py-2 font-normal"
            />
          </div>

          {/* Transbank Webpay */}
          <div className="p-3.5 rounded-2xl bg-white border border-slate-200 grid gap-2">
            <label className="flex items-center justify-between font-extrabold text-[#2d3748] cursor-pointer">
              <span>Transbank (Webpay Plus)</span>
              <input
                type="checkbox"
                checked={formConfig.enableTransbank ?? false}
                onChange={(e) =>
                  setFormConfig({ ...formConfig, enableTransbank: e.target.checked })
                }
              />
            </label>
            <input
              value={formConfig.transbankCommerceCode || ""}
              onChange={(e) =>
                setFormConfig({ ...formConfig, transbankCommerceCode: e.target.value })
              }
              placeholder="Código de Comercio Transbank"
              className="border rounded-xl px-3 py-2 font-normal"
            />
          </div>

          {/* Khipu / Transferencia entre bancos */}
          <div className="p-3.5 rounded-2xl bg-white border border-slate-200 grid gap-2">
            <label className="flex items-center justify-between font-extrabold text-[#2d3748] cursor-pointer">
              <span>Khipu (Elegir Banco y Pagar)</span>
              <input
                type="checkbox"
                checked={formConfig.enableKhipu ?? false}
                onChange={(e) =>
                  setFormConfig({ ...formConfig, enableKhipu: e.target.checked })
                }
              />
            </label>
            <input
              value={formConfig.khipuPaymentLink || ""}
              onChange={(e) =>
                setFormConfig({ ...formConfig, khipuPaymentLink: e.target.value })
              }
              placeholder="Enlace de cobro Khipu (opcional)"
              className="border rounded-xl px-3 py-2 font-normal"
            />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 text-xs">
        <label className="grid gap-1 font-bold">
          Contraseña Panel Manager
          <input
            value={formConfig.adminPassword}
            onChange={(e) => setFormConfig({ ...formConfig, adminPassword: e.target.value })}
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
      </div>
    </div>
  );
}