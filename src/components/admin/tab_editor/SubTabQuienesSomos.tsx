import { ChangeEvent } from "react";
import { SiteConfig } from "../../../types/project";
import { compressImageFile } from "./editorUtils";

export function SubTabQuienesSomos({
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
  async function handleBarberPhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showError(`"${file.name}" no es una imagen válida.`);
      return;
    }

    setIsBusy(true);
    setProgress(45, `Optimizando foto: ${file.name}...`);
    try {
      const dataUrl = await compressImageFile(file, 900, 0.85);
      setProgress(85, "Guardando foto en Quiénes Somos...");
      const updated = { ...formConfig, barberPhotoUrl: dataUrl };
      setFormConfig(updated);
      await onSaveSection("Quiénes Somos", updated);
      setProgress(100, "Foto publicada.");
      showSaved("✓ Foto del barbero / local actualizada.");
    } catch (err) {
      showError(
        `No se pudo subir la foto: ${err instanceof Error ? err.message : "Error"}.`
      );
    } finally {
      setTimeout(() => setProgress(0, ""), 600);
      setIsBusy(false);
    }
  }

  return (
    <div className="p-6 rounded-3xl bg-[#141414] border border-white/10 grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-[#f5f5f5]">Sección Quiénes Somos</h2>
          <p className="text-xs text-[#a3a3a3]">
            Sube una foto tuya trabajando o del local y edita la historia de la barbería.
          </p>
        </div>
        <button
          type="button"
          disabled={isBusy}
          onClick={() => void onSaveSection("Quiénes Somos")}
          className="button button-small"
        >
          Guardar Quiénes Somos
        </button>
      </div>

      {/* FOTO DEL BARBERO / LOCAL */}
      <div className="p-4 rounded-2xl bg-[#191919] border border-white/10 grid md:grid-cols-[140px_1fr] gap-5 items-center">
        <div className="w-36 h-36 rounded-2xl overflow-hidden bg-[#0a0a0a] border border-[#d4af37]/40 grid place-items-center">
          {formConfig.barberPhotoUrl ? (
            <img
              src={formConfig.barberPhotoUrl}
              alt={formConfig.barberName}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-[11px] text-[#a3a3a3] text-center px-2">Sin foto</span>
          )}
        </div>
        <div className="grid gap-2 text-xs">
          <strong className="text-sm text-[#f5f5f5]">Foto del Barbero / Local</strong>
          <p className="text-[#a3a3a3]">
            Esta imagen aparece junto a la reseña de tu experiencia y estilo de trabajo.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <label className="px-4 py-2 rounded-xl bg-[#b91c1c] text-white font-bold cursor-pointer">
              {formConfig.barberPhotoUrl ? "Cambiar foto" : "Subir foto"}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => void handleBarberPhotoUpload(e)}
                className="hidden"
              />
            </label>
            {formConfig.barberPhotoUrl && (
              <button
                type="button"
                onClick={() => {
                  const updated = { ...formConfig, barberPhotoUrl: "" };
                  setFormConfig(updated);
                  void onSaveSection("Quiénes Somos", updated);
                }}
                className="px-3 py-2 rounded-xl bg-white/10 text-red-300 font-bold cursor-pointer"
              >
                Quitar foto
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 text-xs">
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Etiqueta Superior
          <input
            value={formConfig.aboutKicker}
            onChange={(e) => setFormConfig({ ...formConfig, aboutKicker: e.target.value })}
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Título Sección
          <input
            value={formConfig.aboutTitle}
            onChange={(e) => setFormConfig({ ...formConfig, aboutTitle: e.target.value })}
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Palabra Destacada
          <input
            value={formConfig.aboutHighlight}
            onChange={(e) =>
              setFormConfig({ ...formConfig, aboutHighlight: e.target.value })
            }
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Etiqueta Historia
          <input
            value={formConfig.storyKicker}
            onChange={(e) => setFormConfig({ ...formConfig, storyKicker: e.target.value })}
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c] md:col-span-2">
          Subtítulo Quiénes Somos
          <textarea
            rows={2}
            value={formConfig.aboutSubtitle}
            onChange={(e) =>
              setFormConfig({ ...formConfig, aboutSubtitle: e.target.value })
            }
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Título Historia del Barbero
          <input
            value={formConfig.storyTitle}
            onChange={(e) => setFormConfig({ ...formConfig, storyTitle: e.target.value })}
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
        <label className="grid gap-1 font-bold text-[#c9b38c]">
          Descripción Historia del Barbero
          <textarea
            rows={3}
            value={formConfig.storyDescription}
            onChange={(e) =>
              setFormConfig({ ...formConfig, storyDescription: e.target.value })
            }
            className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2.5 text-[#f5f5f5] font-normal"
          />
        </label>
      </div>
    </div>
  );
}