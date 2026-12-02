import { SiteConfig } from "../../../types/project";

export function SubTabQueHacemos({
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
          <h2 className="text-2xl text-[#2d3748]">Sección ¿Qué hacemos?</h2>
          <p className="text-xs text-slate-500">
            Personaliza los títulos y descripciones de la experiencia educativa.
          </p>
        </div>
        <button
          type="button"
          disabled={isBusy}
          onClick={onSave}
          className="button button-small"
        >
          Guardar ¿Qué hacemos?
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4 text-xs">
        <label className="grid gap-1 font-bold">
          Etiqueta Superior
          <input
            value={formConfig.experienceKicker}
            onChange={(e) =>
              setFormConfig({ ...formConfig, experienceKicker: e.target.value })
            }
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          Título Principal
          <input
            value={formConfig.experienceTitle}
            onChange={(e) =>
              setFormConfig({ ...formConfig, experienceTitle: e.target.value })
            }
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          Palabra / Frase Destacada
          <input
            value={formConfig.experienceHighlight}
            onChange={(e) =>
              setFormConfig({ ...formConfig, experienceHighlight: e.target.value })
            }
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          Etiqueta Bloque Historia
          <input
            value={formConfig.aboutKicker}
            onChange={(e) => setFormConfig({ ...formConfig, aboutKicker: e.target.value })}
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold md:col-span-2">
          Descripción Principal
          <textarea
            rows={2}
            value={formConfig.experienceSubtitle}
            onChange={(e) =>
              setFormConfig({ ...formConfig, experienceSubtitle: e.target.value })
            }
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          Título Bloque Historia
          <input
            value={formConfig.aboutTitle}
            onChange={(e) => setFormConfig({ ...formConfig, aboutTitle: e.target.value })}
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold">
          Descripción Bloque Historia
          <textarea
            rows={3}
            value={formConfig.aboutDescription}
            onChange={(e) =>
              setFormConfig({ ...formConfig, aboutDescription: e.target.value })
            }
            className="border rounded-xl px-3 py-2 font-normal"
          />
        </label>
      </div>
    </div>
  );
}