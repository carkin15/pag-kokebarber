import { SiteConfig } from "../../../types/project";

export function SubTabInicio({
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
          <h2 className="text-2xl text-[#f5f5f5]">Portada Principal</h2>
          <p className="text-xs text-[#a3a3a3]">
            Edita tu nombre en el panel y los textos principales de bienvenida.
          </p>
        </div>
        <button
          type="button"
          disabled={isBusy}
          onClick={onSave}
          className="button button-small"
        >
          Guardar Portada
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4 text-xs">
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Nombre del Barbero
          <input
            value={formConfig.barberName}
            onChange={(e) => setFormConfig({ ...formConfig, barberName: e.target.value })}
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Nombre de la Barbería
          <input
            value={formConfig.brandName}
            onChange={(e) => setFormConfig({ ...formConfig, brandName: e.target.value })}
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Subtítulo del Logo
          <input
            value={formConfig.brandTagline}
            onChange={(e) => setFormConfig({ ...formConfig, brandTagline: e.target.value })}
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Etiqueta Superior Portada
          <input
            value={formConfig.heroEyebrow}
            onChange={(e) => setFormConfig({ ...formConfig, heroEyebrow: e.target.value })}
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Título Principal
          <input
            value={formConfig.heroTitle}
            onChange={(e) => setFormConfig({ ...formConfig, heroTitle: e.target.value })}
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Frase Destacada (en rojo carmesí)
          <input
            value={formConfig.heroHighlight}
            onChange={(e) => setFormConfig({ ...formConfig, heroHighlight: e.target.value })}
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c] md:col-span-2">
          Descripción de Portada
          <textarea
            rows={3}
            value={formConfig.heroSubtitle}
            onChange={(e) => setFormConfig({ ...formConfig, heroSubtitle: e.target.value })}
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
      </div>
    </div>
  );
}