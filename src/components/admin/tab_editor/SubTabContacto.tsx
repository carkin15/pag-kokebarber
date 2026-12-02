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
    <div className="p-6 rounded-3xl bg-[#141414] border border-white/10 grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-[#f5f5f5]">Ubicación y Redes Sociales</h2>
          <p className="text-xs text-[#a3a3a3]">
            Configura tu dirección, enlace de Google Maps, WhatsApp, Instagram y TikTok.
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
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Dirección Exacta del Local
          <input
            value={formConfig.addressText}
            onChange={(e) => setFormConfig({ ...formConfig, addressText: e.target.value })}
            placeholder="Ej. Av. Vicuña Mackenna 1234, Peñaflor"
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Enlace Google Maps
          <input
            value={formConfig.googleMapsUrl}
            onChange={(e) => setFormConfig({ ...formConfig, googleMapsUrl: e.target.value })}
            placeholder="https://maps.app.goo.gl/..."
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          WhatsApp (solo números, ej. 56912345678)
          <input
            value={formConfig.whatsappNumber}
            onChange={(e) => setFormConfig({ ...formConfig, whatsappNumber: e.target.value })}
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Teléfono Visible
          <input
            value={formConfig.phoneDisplay}
            onChange={(e) => setFormConfig({ ...formConfig, phoneDisplay: e.target.value })}
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Link Instagram
          <input
            value={formConfig.instagramUrl}
            onChange={(e) => setFormConfig({ ...formConfig, instagramUrl: e.target.value })}
            placeholder="https://instagram.com/kokebarber..."
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Link TikTok
          <input
            value={formConfig.tiktokUrl}
            onChange={(e) => setFormConfig({ ...formConfig, tiktokUrl: e.target.value })}
            placeholder="https://tiktok.com/@kokebarber..."
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c] md:col-span-2">
          Correo Electrónico (donde llegan las reservas y acceso admin)
          <input
            type="email"
            value={formConfig.adminEmail}
            onChange={(e) => setFormConfig({ ...formConfig, adminEmail: e.target.value })}
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
      </div>
    </div>
  );
}