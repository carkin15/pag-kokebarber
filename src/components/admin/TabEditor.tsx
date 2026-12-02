import { useState } from "react";
import {
  ActivityItem,
  CharacterItem,
  SiteConfig,
  ValueItem,
} from "../../types/project";
import { SubTabInicio } from "./tab_editor/SubTabInicio";
import { SubTabLogo } from "./tab_editor/SubTabLogo";
import { SubTabQueHacemos } from "./tab_editor/SubTabQueHacemos";
import { SubTabPersonajes } from "./tab_editor/SubTabPersonajes";
import { SubTabActividadesValores } from "./tab_editor/SubTabActividadesValores";
import { SubTabReservas } from "./tab_editor/SubTabReservas";
import { SubTabContacto } from "./tab_editor/SubTabContacto";

type EditorSubTab =
  | "inicio"
  | "logo"
  | "que-hacemos"
  | "personajes"
  | "actividades"
  | "reservas"
  | "contacto";

export function TabEditor({
  config,
  characters,
  activities,
  values,
  onSaveConfig,
  onSaveCharacters,
  onSaveActivities,
  onSaveValues,
}: {
  config: SiteConfig;
  characters: CharacterItem[];
  activities: ActivityItem[];
  values: ValueItem[];
  onSaveConfig: (cfg: SiteConfig) => void | Promise<unknown>;
  onSaveCharacters: (
    list: CharacterItem[],
    onProgress?: (percent: number, detail: string) => void
  ) => void | Promise<unknown>;
  onSaveActivities: (list: ActivityItem[]) => void | Promise<unknown>;
  onSaveValues: (list: ValueItem[]) => void | Promise<unknown>;
}) {
  const [subTab, setSubTab] = useState<EditorSubTab>("inicio");
  const [formConfig, setFormConfig] = useState<SiteConfig>(config);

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
      showSaved(`✓ Sección "${label}" guardada y publicada.`);
    } catch (err) {
      showError(
        `No se pudo guardar "${label}": ${err instanceof Error ? err.message : "Error de conexión"}.`
      );
    } finally {
      setIsBusy(false);
    }
  }

  const subTabs: { id: EditorSubTab; label: string }[] = [
    { id: "inicio", label: "Inicio" },
    { id: "logo", label: "Logo" },
    { id: "que-hacemos", label: "¿Qué hacemos?" },
    { id: "personajes", label: "Personajes" },
    { id: "actividades", label: "Actividades y Valores" },
    { id: "reservas", label: "Reservas y Pagos" },
    { id: "contacto", label: "Contacto" },
  ];

  return (
    <div className="grid gap-6">
      {savedToast && (
        <div className="fixed bottom-5 right-5 z-50 px-5 py-3 rounded-2xl bg-[#2d3748] text-white text-xs font-bold shadow-xl">
          {savedToast}
        </div>
      )}

      {queueProgress && (
        <div className="p-4 rounded-2xl bg-[#2d3748] text-white shadow-lg grid gap-2">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span>{queueProgress}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#98d8aa] text-[#2d3748] text-sm">
              {queuePercent}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-[#98d8aa] transition-all duration-300 rounded-full"
              style={{ width: `${queuePercent}%` }}
            />
          </div>
        </div>
      )}

      {errorAlert && (
        <div className="p-4 rounded-2xl bg-[#ff7a6e]/15 border border-[#ff7a6e] text-[#2d3748] text-xs font-bold flex items-start justify-between gap-3">
          <div>
            <p className="font-extrabold text-[#b83227]">Aviso al subir o guardar:</p>
            <p className="mt-0.5 font-normal">{errorAlert}</p>
          </div>
          <button
            type="button"
            onClick={() => setErrorAlert("")}
            className="px-2.5 py-1 rounded-lg bg-white/80 hover:bg-white text-xs font-extrabold cursor-pointer shrink-0"
          >
            Cerrar
          </button>
        </div>
      )}

      <div className="p-2 rounded-2xl bg-white border border-slate-200 flex flex-wrap gap-1.5">
        {subTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              subTab === t.id
                ? "bg-[#2d3748] text-white"
                : "bg-slate-50 text-[#2d3748] hover:bg-[#bee3f8]"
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
          onSave={() => void handleSaveConfigSection("Inicio")}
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

      {subTab === "que-hacemos" && (
        <SubTabQueHacemos
          formConfig={formConfig}
          setFormConfig={setFormConfig}
          isBusy={isBusy}
          onSave={() => void handleSaveConfigSection("¿Qué hacemos?")}
        />
      )}

      {subTab === "personajes" && (
        <SubTabPersonajes
          characters={characters}
          isBusy={isBusy}
          setIsBusy={setIsBusy}
          queuePercent={queuePercent}
          setProgress={setProgress}
          onSaveCharacters={onSaveCharacters}
          showSaved={showSaved}
          showError={showError}
        />
      )}

      {subTab === "actividades" && (
        <SubTabActividadesValores
          activities={activities}
          values={values}
          isBusy={isBusy}
          setIsBusy={setIsBusy}
          onSaveActivities={onSaveActivities}
          onSaveValues={onSaveValues}
          showSaved={showSaved}
          showError={showError}
        />
      )}

      {subTab === "reservas" && (
        <SubTabReservas
          formConfig={formConfig}
          setFormConfig={setFormConfig}
          isBusy={isBusy}
          onSave={() => void handleSaveConfigSection("Reservas y Pagos")}
        />
      )}

      {subTab === "contacto" && (
        <SubTabContacto
          formConfig={formConfig}
          setFormConfig={setFormConfig}
          isBusy={isBusy}
          onSave={() => void handleSaveConfigSection("Contacto")}
        />
      )}
    </div>
  );
}