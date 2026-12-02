import { useState } from "react";
import { ActivityItem, IconName, ValueItem } from "../../../types/project";
import { ICON_OPTIONS } from "./editorUtils";

export function SubTabActividadesValores({
  activities,
  values,
  isBusy,
  setIsBusy,
  onSaveActivities,
  onSaveValues,
  showSaved,
  showError,
}: {
  activities: ActivityItem[];
  values: ValueItem[];
  isBusy: boolean;
  setIsBusy: (busy: boolean) => void;
  onSaveActivities: (list: ActivityItem[]) => void | Promise<unknown>;
  onSaveValues: (list: ValueItem[]) => void | Promise<unknown>;
  showSaved: (msg: string) => void;
  showError: (msg: string) => void;
}) {
  const [activityList, setActivityList] = useState<ActivityItem[]>(activities);
  const [valueList, setValueList] = useState<ValueItem[]>(values);

  // --- Actividades ---
  function handleAddActivity() {
    const newItem: ActivityItem = {
      id: `a-${Date.now()}`,
      title: "",
      time: "10 min",
      description: "",
      focus: "Convivencia",
      icon: "spark",
      price: 3000,
    };
    setActivityList((prev) => [...prev, newItem]);
  }

  function handleDeleteActivity(id: string) {
    setActivityList((prev) => prev.filter((a) => a.id !== id));
  }

  function moveActivity(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= activityList.length) return;
    const copy = [...activityList];
    const temp = copy[index];
    copy[index] = copy[target];
    copy[target] = temp;
    setActivityList(copy);
  }

  function updateActivity(id: string, patch: Partial<ActivityItem>) {
    setActivityList((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }

  async function handleSaveActivities() {
    setIsBusy(true);
    try {
      await onSaveActivities(activityList);
      showSaved(`✓ ${activityList.length} actividades y precios guardados en orden 1 al ${activityList.length}.`);
    } catch (err) {
      showError(`Error al guardar actividades: ${err instanceof Error ? err.message : "Error"}.`);
    } finally {
      setIsBusy(false);
    }
  }

  // --- Valores ---
  function handleAddValue() {
    const newItem: ValueItem = {
      id: `v-${Date.now()}`,
      title: "",
      description: "",
      icon: "heart",
    };
    setValueList((prev) => [...prev, newItem]);
  }

  function handleDeleteValue(id: string) {
    setValueList((prev) => prev.filter((v) => v.id !== id));
  }

  function moveValue(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= valueList.length) return;
    const copy = [...valueList];
    const temp = copy[index];
    copy[index] = copy[target];
    copy[target] = temp;
    setValueList(copy);
  }

  function updateValueItem(id: string, patch: Partial<ValueItem>) {
    setValueList((prev) => prev.map((v) => (v.id === id ? { ...v, ...patch } : v)));
  }

  async function handleSaveValues() {
    setIsBusy(true);
    try {
      await onSaveValues(valueList);
      showSaved(`✓ ${valueList.length} valores guardados y ordenados.`);
    } catch (err) {
      showError(`Error al guardar valores: ${err instanceof Error ? err.message : "Error"}.`);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="grid gap-8">
      {/* Actividades */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl text-[#2d3748]">
              Actividades y Precios ({activityList.length})
            </h2>
            <p className="text-xs text-slate-500">
              Define el nombre, duración y precio (CLP) de cada actividad. Los cambios se reflejan al instante en el selector de reservas.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAddActivity}
              className="px-4 py-2 rounded-xl bg-[#bee3f8] hover:bg-[#98d8aa] text-[#2d3748] text-xs font-extrabold transition cursor-pointer"
            >
              + Añadir Actividad
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleSaveActivities()}
              className="button button-small"
            >
              Guardar Actividades
            </button>
          </div>
        </div>

        {activityList.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-50 border border-dashed text-center text-xs text-slate-500">
            No hay actividades cargadas. Haz clic en <strong>+ Añadir Actividad</strong> para crear la primera.
          </div>
        ) : (
          <div className="grid gap-3 text-xs">
            {activityList.map((act, index) => (
              <div
                key={act.id}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 grid md:grid-cols-[auto_1fr_auto] gap-3 items-center"
              >
                <div className="flex md:flex-col items-center gap-1.5">
                  <span className="w-8 h-8 rounded-xl bg-[#98d8aa] text-[#2d3748] font-extrabold grid place-items-center text-xs">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="flex md:flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => moveActivity(index, -1)}
                      className="px-2 py-0.5 rounded bg-white border font-bold cursor-pointer"
                      title="Subir"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveActivity(index, 1)}
                      className="px-2 py-0.5 rounded bg-white border font-bold cursor-pointer"
                      title="Bajar"
                    >
                      ↓
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-5 gap-2">
                  <input
                    value={act.title}
                    onChange={(e) => updateActivity(act.id, { title: e.target.value })}
                    className="border rounded-lg px-2.5 py-1.5 bg-white font-bold"
                    placeholder="Título (ej. Bienvenida)"
                  />
                  <input
                    value={act.time}
                    onChange={(e) => updateActivity(act.id, { time: e.target.value })}
                    className="border rounded-lg px-2.5 py-1.5 bg-white"
                    placeholder="Duración (ej. 10 min)"
                  />
                  <input
                    value={act.focus}
                    onChange={(e) => updateActivity(act.id, { focus: e.target.value })}
                    className="border rounded-lg px-2.5 py-1.5 bg-white"
                    placeholder="Enfoque (ej. Calma)"
                  />
                  <div className="relative flex items-center">
                    <span className="absolute left-2.5 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={act.price ?? 0}
                      onChange={(e) =>
                        updateActivity(act.id, { price: Math.max(0, Number(e.target.value)) })
                      }
                      className="w-full border rounded-lg pl-6 pr-2.5 py-1.5 bg-white font-bold text-[#2d3748]"
                      placeholder="Precio CLP"
                      title="Precio de la actividad en CLP"
                    />
                  </div>
                  <select
                    value={act.icon}
                    onChange={(e) =>
                      updateActivity(act.id, { icon: e.target.value as IconName })
                    }
                    className="border rounded-lg px-2.5 py-1.5 bg-white"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        Ícono: {opt.label}
                      </option>
                    ))}
                  </select>
                  <input
                    value={act.description}
                    onChange={(e) => updateActivity(act.id, { description: e.target.value })}
                    className="border rounded-lg px-2.5 py-1.5 bg-white sm:col-span-5"
                    placeholder="Descripción de la actividad"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteActivity(act.id)}
                  className="px-3 py-1.5 rounded-xl bg-[#ff7a6e]/15 hover:bg-[#ff7a6e] text-[#ff7a6e] hover:text-white font-bold transition cursor-pointer"
                  title="Eliminar actividad"
                >
                  Borrar
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Valores */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl text-[#2d3748]">
              Valores Trabajados ({valueList.length})
            </h2>
            <p className="text-xs text-slate-500">
              Agrega, elimina o reordena los valores; su orden se ajusta automáticamente.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAddValue}
              className="px-4 py-2 rounded-xl bg-[#bee3f8] hover:bg-[#98d8aa] text-[#2d3748] text-xs font-extrabold transition cursor-pointer"
            >
              + Añadir Valor
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleSaveValues()}
              className="button button-small"
            >
              Guardar Valores
            </button>
          </div>
        </div>

        {valueList.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-50 border border-dashed text-center text-xs text-slate-500">
            No hay valores cargados. Haz clic en <strong>+ Añadir Valor</strong> para crear uno.
          </div>
        ) : (
          <div className="grid gap-3 text-xs">
            {valueList.map((val, index) => (
              <div
                key={val.id}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 grid md:grid-cols-[auto_1fr_auto] gap-3 items-center"
              >
                <div className="flex md:flex-col items-center gap-1.5">
                  <span className="w-8 h-8 rounded-xl bg-[#bee3f8] text-[#2d3748] font-extrabold grid place-items-center text-xs">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="flex md:flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => moveValue(index, -1)}
                      className="px-2 py-0.5 rounded bg-white border font-bold cursor-pointer"
                      title="Subir"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveValue(index, 1)}
                      className="px-2 py-0.5 rounded bg-white border font-bold cursor-pointer"
                      title="Bajar"
                    >
                      ↓
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-2">
                  <input
                    value={val.title}
                    onChange={(e) => updateValueItem(val.id, { title: e.target.value })}
                    className="border rounded-lg px-2.5 py-1.5 bg-white font-bold"
                    placeholder="Nombre del valor (ej. Empatía)"
                  />
                  <select
                    value={val.icon}
                    onChange={(e) =>
                      updateValueItem(val.id, { icon: e.target.value as IconName })
                    }
                    className="border rounded-lg px-2.5 py-1.5 bg-white"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        Ícono: {opt.label}
                      </option>
                    ))}
                  </select>
                  <input
                    value={val.description}
                    onChange={(e) =>
                      updateValueItem(val.id, { description: e.target.value })
                    }
                    className="border rounded-lg px-2.5 py-1.5 bg-white sm:col-span-3"
                    placeholder="Descripción del valor"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteValue(val.id)}
                  className="px-3 py-1.5 rounded-xl bg-[#ff7a6e]/15 hover:bg-[#ff7a6e] text-[#ff7a6e] hover:text-white font-bold transition cursor-pointer"
                  title="Eliminar valor"
                >
                  Borrar
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}