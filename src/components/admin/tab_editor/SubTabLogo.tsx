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
      const dataUrl = await compressImageFile(file, 600, 0.9);
      setProgress(80, "Guardando logo...");
      const updated = { ...formConfig, logoUrl: dataUrl };
      setFormConfig(updated);
      await onSaveSection("Logo", updated);
      setProgress(100, "Logo guardado.");
      showSaved("✓ Logo oficial actualizado.");
    } catch (err) {
      showError(
        `No se pudo cargar el logo: ${err instanceof Error ? err.message : "Error"}.`
      );
    } finally {
      setTimeout(() => setProgress(0, ""), 600);
      setIsBusy(false);
    }
  }

  async function handleRemoveLogo() {
    const updated = { ...formConfig, logoUrl: "" };
    setFormConfig(updated);
    await onSaveSection("Logo (quitado)", updated);
  }

  return (
    <div className="p-6 rounded-3xl bg-[#141414] border border-white/10 grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-[#f5f5f5]">Logo de la Barbería</h2>
          <p className="text-xs text-[#a3a3a3]">
            Sube el emblema de Koke Barber en PNG o WebP (se mostrará en la barra superior y en la
            portada).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {formConfig.logoUrl && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleRemoveLogo()}
              className="px-4 py-2 rounded-xl bg-[#b91c1c]/20 text-red-300 text-xs font-bold cursor-pointer"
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
        <div className="w-28 h-28 rounded-2xl overflow-hidden border border-[#d4af37]/50 bg-[#0a0a0a] grid place-items-center shrink-0 p-2">
          {formConfig.logoUrl ? (
            <img
              src={formConfig.logoUrl}
              alt={formConfig.brandName}
              className="w-full h-full object-contain"
            />
          ) : (
            <span className="text-xs font-bold text-[#d4af37] text-center">
              {formConfig.brandName}
            </span>
          )}
        </div>

        <label className="border border-dashed border-[#d4af37]/40 rounded-2xl p-5 bg-[#191919] hover:border-[#d4af37] cursor-pointer flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <p className="font-bold text-[#f5f5f5]">
              {formConfig.logoUrl ? "Cambiar imagen del logo" : "Subir imagen del logo"}
            </p>
            <p className="text-[#a3a3a3] mt-0.5">PNG, JPG o WebP recomendado</p>
          </div>
          <span className="px-4 py-2 rounded-xl bg-[#b91c1c] text-white font-bold">
            Elegir archivo
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => void handleLogoUpload(e)}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}