import { useEffect, useState } from "react";
import { GalleryItem, ServiceItem, SiteConfig } from "../../types/project";
import { SubTabInicio } from "./tab_editor/SubTabInicio";
import { SubTabLogo } from "./tab_editor/SubTabLogo";
import { SubTabQuienesSomos } from "./tab_editor/SubTabQuienesSomos";
import { SubTabGaleria } from "./tab_editor/SubTabGaleria";
import { SubTabServicios } from "./tab_editor/SubTabServicios";
import { SubTabReservas } from "./tab_editor/SubTabReservas";
import { SubTabContacto } from "./tab_editor/SubTabContacto";

type EditorSubTab =
  | "inicio"
  | "logo"
  | "quienes-somos"
  | "galeria"
  | "servicios"
  | "reservas"
  | "contacto";

export function TabEditor({
  config,
  gallery,
  services,
  onSaveConfig,
  onSaveGallery,
  onSaveServices,
}: {
  config: SiteConfig;
  gallery: GalleryItem[];
  services: ServiceItem[];
  onSaveConfig: (cfg: SiteConfig) => void | Promise<unknown>;
  onSaveGallery: (
    list: GalleryItem[],
    onProgress?: (percent: number, detail: string) => void
  ) => void | Promise<unknown>;
  onSaveServices: (list: ServiceItem[]) => void | Promise<unknown>;
}) {
  const [subTab, setSubTab] = useState<EditorSubTab>("inicio");
  const [formConfig, setFormConfig] = useState<SiteConfig>(config);

  useEffect(() => {
    setFormConfig(config);
  }, [config]);

  const [savedToast, setSavedToast] = useState("");
  const [errorAlert, setErrorAlert] = useState("");
  const [queueProgress, setQueueProgress] = useState("");
  const [queuePercent, setQueuePercent] = useState<number>(0);
  const [isBusy, setIsBusy] = useState(false);

  function showSaved(msg: string) {
    setErrorAlert("");
    setSavedToast(msg);
    setTimeout(() => setSavedToast(""), 3500);
  }

  function showError(msg: string) {
    setErrorAlert(msg);
  }

  function setProgress(percent: number, detail: string) {
    setQueuePercent(percent);
    setQueueProgress(detail);
  }

  async function handleSaveConfigSection(label: string, nextCfg: SiteConfig = formConfig) {
    setIsBusy(true);
    try {
      await onSaveConfig(nextCfg);
      showSaved(`✓ "${label}" guardado y publicado.`);
    } catch (err) {
      showError(
        `No se pudo guardar "${label}": ${err instanceof Error ? err.message : "Error de conexión"}.`
      );
    } finally {
      setIsBusy(false);
    }
  }

  const subTabs: { id: EditorSubTab; label: string }[] = [
    { id: "inicio", label: "Portada" },
    { id: "logo", label: "Logo" },
    { id: "quienes-somos", label: "Quiénes Somos y Foto" },
    { id: "galeria", label: "Galería de Cortes" },
    { id: "servicios", label: "Servicios y Precios" },
    { id: "reservas", label: "Horarios y Pagos" },
    { id: "contacto", label: "Ubicación y Redes" },
  ];

  return (
    <div className="grid gap-6">
      {savedToast && (
        <div className="fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl bg-[#191919] border border-[#d4af37] text-[#f5f5f5] text-xs font-bold shadow-xl">
          {savedToast}
        </div>
      )}

      {queueProgress && (
        <div className="p-4 rounded-2xl bg-[#191919] border border-[#d4af37]/40 text-white shadow-lg grid gap-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span>{queueProgress}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#b91c1c] text-white text-sm">
              {queuePercent}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#d4af37] transition-all duration-300 rounded-full"
              style={{ width: `${queuePercent}%` }}
            />
          </div>
        </div>
      )}

      {errorAlert && (
        <div className="p-4 rounded-2xl bg-[#b91c1c]/20 border border-[#b91c1c] text-red-200 text-xs font-bold flex items-start justify-between gap-3">
          <div>
            <p className="font-bold">Aviso:</p>
            <p className="mt-0.5 font-normal">{errorAlert}</p>
          </div>
          <button
            type="button"
            onClick={() => setErrorAlert("")}
            className="px-2.5 py-1 rounded-lg bg-white/10 text-xs font-bold cursor-pointer shrink-0"
          >
            Cerrar
          </button>
        </div>
      )}

      <div className="p-2 rounded-2xl bg-[#141414] border border-white/10 flex flex-wrap gap-1.5">
        {subTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              subTab === t.id
                ? "bg-[#b91c1c] text-white border border-[#d4af37]/40"
                : "bg-[#191919] text-[#a3a3a3] hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === "inicio" && (
        <SubTabInicio
          formConfig={formConfig}
          setFormConfig={setFormConfig}
          isBusy={isBusy}
          onSave={() => void handleSaveConfigSection("Portada")}
        />
      )}

      {subTab === "logo" && (
        <SubTabLogo
          formConfig={formConfig}
          setFormConfig={setFormConfig}
          isBusy={isBusy}
          setIsBusy={setIsBusy}
          setProgress={setProgress}
          onSaveSection={handleSaveConfigSection}
          showSaved={showSaved}
          showError={showError}
        />
      )}

      {subTab === "quienes-somos" && (
        <SubTabQuienesSomos
          formConfig={formConfig}
          setFormConfig={setFormConfig}
          isBusy={isBusy}
          setIsBusy={setIsBusy}
          setProgress={setProgress}
          onSaveSection={handleSaveConfigSection}
          showSaved={showSaved}
          showError={showError}
        />
      )}

      {subTab === "galeria" && (
        <SubTabGaleria
          gallery={gallery}
          isBusy={isBusy}
          setIsBusy={setIsBusy}
          queuePercent={queuePercent}
          setProgress={setProgress}
          onSaveGallery={onSaveGallery}
          showSaved={showSaved}
          showError={showError}
        />
      )}

      {subTab === "servicios" && (
        <SubTabServicios
          services={services}
          isBusy={isBusy}
          setIsBusy={setIsBusy}
          onSaveServices={onSaveServices}
          showSaved={showSaved}
          showError={showError}
        />
      )}

      {subTab === "reservas" && (
        <SubTabReservas
          formConfig={formConfig}
          setFormConfig={setFormConfig}
          isBusy={isBusy}
          onSave={() => void handleSaveConfigSection("Horarios y Pagos")}
        />
      )}

      {subTab === "contacto" && (
        <SubTabContacto
          formConfig={formConfig}
          setFormConfig={setFormConfig}
          isBusy={isBusy}
          onSave={() => void handleSaveConfigSection("Ubicación y Redes")}
        />
      )}
    </div>
  );
}