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
    <div className="p-6 rounded-3xl bg-white border border-slate-200 grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-[#2d3748]">Sección Inicio (Portada y Marca)</h2>
          <p className="text-xs text-slate-500">
            Edita el saludo del panel, el nombre de la marca y los textos principales de la portada.
          </p>
        </div>
        <button
          type="button"
          disabled={isBusy}
          onClick={onSave}
          className="button button-small"
        >
          Guardar Inicio
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4 text-xs">
        <label className="grid gap-1 font-bold">
          Nombre de la Profesional (Saludo Panel)
          <input
            value={formConfig.teacherName}
            onChange={(e) => setFormConfig({ ...formConfig, teacherName: e.target.value })}
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          Nombre de la Marca
          <input
            value={formConfig.brandName}
            onChange={(e) => setFormConfig({ ...formConfig, brandName: e.target.value })}
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          Bajada del Logo
          <input
            value={formConfig.brandTagline}
            onChange={(e) => setFormConfig({ ...formConfig, brandTagline: e.target.value })}
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          Etiqueta Superior Portada
          <input
            value={formConfig.heroEyebrow}
            onChange={(e) => setFormConfig({ ...formConfig, heroEyebrow: e.target.value })}
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          Título Principal Portada
          <input
            value={formConfig.heroTitle}
            onChange={(e) => setFormConfig({ ...formConfig, heroTitle: e.target.value })}
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          Frase Destacada Portada (en coral)
          <input
            value={formConfig.heroHighlight}
            onChange={(e) => setFormConfig({ ...formConfig, heroHighlight: e.target.value })}
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold md:col-span-2">
          Subtítulo de Portada
          <textarea
            rows={3}
            value={formConfig.heroSubtitle}
            onChange={(e) => setFormConfig({ ...formConfig, heroSubtitle: e.target.value })}
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
      </div>
    </div>
  );
}