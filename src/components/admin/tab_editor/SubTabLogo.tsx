import { ChangeEvent } from "react";
import { SiteConfig } from "../../../types/project";
import { compressImageFile } from "./editorUtils";

export function SubTabLogo({
  formConfig,
  setFormConfig,
  isBusy,
  setIsBusy,
  setProgress,
  onSaveSection,
  showSaved,
  showError,
}: {
  formConfig: SiteConfig;
  setFormConfig: (cfg: SiteConfig) => void;
  isBusy: boolean;
  setIsBusy: (busy: boolean) => void;
  setProgress: (percent: number, detail: string) => void;
  onSaveSection: (label: string, nextCfg?: SiteConfig) => Promise<void>;
  showSaved: (msg: string) => void;
  showError: (msg: string) => void;
}) {
  async function handleLogoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showError(`"${file.name}" no es una imagen válida.`);
      return;
    }

    setIsBusy(true);
    setProgress(40, `Optimizando logo: ${file.name}...`);
    try {
      const dataUrl = await compressImageFile(file, 400, 0.85);
      setProgress(80, "Guardando logo...");
      const updated = { ...formConfig, logoUrl: dataUrl };
      setFormConfig(updated);
      await onSaveSection("Logo", updated);
      setProgress(100, "Logo guardado.");
      showSaved("✓ Logo actualizado y guardado.");
    } catch (err) {
      showError(
        `No se pudo cargar el logo "${file.name}": ${err instanceof Error ? err.message : "Error desconocido"}.`
      );
    } finally {
      setTimeout(() => {
        setProgress(0, "");
      }, 600);
      setIsBusy(false);
    }
  }

  async function handleRemoveLogo() {
    const updated = { ...formConfig, logoUrl: "" };
    setFormConfig(updated);
    await onSaveSection("Logo (quitado)", updated);
  }

  return (
    <div className="p-6 rounded-3xl bg-white border border-slate-200 grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-[#2d3748]">Apartado de Logo</h2>
          <p className="text-xs text-slate-500">
            Usa una imagen cuadrada (1:1, ej. 512x512 px en PNG o WebP) para que se vea completa en el círculo.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {formConfig.logoUrl && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleRemoveLogo()}
              className="px-4 py-2 rounded-xl bg-[#ff7a6e]/15 hover:bg-[#ff7a6e] text-[#ff7a6e] hover:text-white text-xs font-extrabold transition cursor-pointer"
            >
              Quitar logo
            </button>
          )}
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void onSaveSection("Logo")}
            className="button button-small"
          >
            Guardar Logo
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-[auto_1fr] gap-6 items-center">
        <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-slate-200 bg-[#bee3f8]/40 grid place-items-center shrink-0">
          {formConfig.logoUrl ? (
            <img
              src={formConfig.logoUrl}
              alt={formConfig.brandName}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <span className="text-xs font-extrabold text-[#2d3748] text-center px-2">
              {formConfig.brandName}
            </span>
          )}
        </div>

        <div className="grid gap-3 text-xs">
          <label className="border border-dashed border-slate-300 rounded-2xl p-4 bg-slate-50/70 hover:bg-slate-50 cursor-pointer flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-extrabold text-[#2d3748]">
                {formConfig.logoUrl ? "Cambiar imagen del logo" : "Subir imagen del logo"}
              </p>
              <p className="text-slate-500">PNG o WebP cuadrado (1:1) recomendado</p>
            </div>
            <span className="px-3.5 py-2 rounded-xl bg-[#2d3748] text-white font-bold">
              Elegir archivo
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => void handleLogoUpload(e)}
              className="hidden"
            />
          </label>

          <div className="grid sm:grid-cols-2 gap-3">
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
                onChange={(e) =>
                  setFormConfig({ ...formConfig, brandTagline: e.target.value })
                }
                className="border rounded-xl px-3 py-2 font-normal"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}