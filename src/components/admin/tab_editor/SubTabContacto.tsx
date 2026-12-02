import { SiteConfig } from "../../../types/project";

export function SubTabContacto({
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
    <div className="p-6 rounded-3xl bg-white border border-slate-200 grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-[#2d3748]">Sección Contacto y Redes Sociales</h2>
          <p className="text-xs text-slate-500">
            Edita el correo receptor, WhatsApp, teléfono visible y enlace de Instagram.
          </p>
        </div>
        <button
          type="button"
          disabled={isBusy}
          onClick={onSave}
          className="button button-small"
        >
          Guardar Contacto
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4 text-xs">
        <label className="grid gap-1 font-bold">
          Correo Electrónico (Reservas y Contacto)
          <input
            type="email"
            value={formConfig.adminEmail}
            onChange={(e) => setFormConfig({ ...formConfig, adminEmail: e.target.value })}
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          WhatsApp (solo dígitos, ej. 56900000000)
          <input
            value={formConfig.whatsappNumber}
            onChange={(e) => setFormConfig({ ...formConfig, whatsappNumber: e.target.value })}
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          Teléfono Visible en Tarjeta
          <input
            value={formConfig.phoneDisplay}
            onChange={(e) => setFormConfig({ ...formConfig, phoneDisplay: e.target.value })}
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          Enlace Instagram
          <input
            value={formConfig.instagramUrl}
            onChange={(e) => setFormConfig({ ...formConfig, instagramUrl: e.target.value })}
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
      </div>
    </div>
  );
}