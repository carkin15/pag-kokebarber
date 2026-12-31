import { useEffect, useState } from "react";
import { IconName, ServiceItem } from "../../../types/project";
import { SERVICE_ICON_OPTIONS } from "./editorUtils";

export function SubTabServicios({
  services,
  isBusy,
  setIsBusy,
  onSaveServices,
  showSaved,
  showError,
}: {
  services: ServiceItem[];
  isBusy: boolean;
  setIsBusy: (busy: boolean) => void;
  onSaveServices: (list: ServiceItem[]) => void | Promise<unknown>;
  showSaved: (msg: string) => void;
  showError: (msg: string) => void;
}) {
  const [list, setList] = useState<ServiceItem[]>(services);
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    setList(services);
  }, [services]);

  function handleAddService() {
    setList((prev) => [
      ...prev,
      {
        id: `s-${Date.now()}`,
        title: "Nuevo Servicio",
        duration: "45 min",
        description: "Descripción del corte o servicio.",
        tag: "Nuevo",
        icon: "scissors",
        price: 12000,
      },
    ]);
  }

  function updateService(id: string, patch: Partial<ServiceItem>) {
    setList((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  function handlePriceChange(id: string, raw: string) {
    const cleanDigits = raw.replace(/\D/g, "");
    setPriceDrafts((prev) => ({ ...prev, [id]: cleanDigits }));
    updateService(id, { price: cleanDigits === "" ? 0 : Number(cleanDigits) });
  }

  function handlePriceBlur(id: string) {
    setPriceDrafts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function deleteService(id: string) {
    setList((prev) => prev.filter((s) => s.id !== id));
    setPriceDrafts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function moveService(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const copy = [...list];
    const temp = copy[index];
    copy[index] = copy[target];
    copy[target] = temp;
    setList(copy);
  }

  async function handleSave() {
    setIsBusy(true);
    try {
      const normalized = list.map((s) => ({
        ...s,
        price: Math.max(0, Number.isFinite(s.price) ? s.price : 0),
      }));
      await onSaveServices(normalized);
      setPriceDrafts({});
      showSaved(`✓ ${normalized.length} servicios y precios actualizados.`);
    } catch (err) {
      showError(
        `Error al guardar servicios: ${err instanceof Error ? err.message : "Error"}.`
      );
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="p-6 rounded-3xl bg-[#141414] border border-white/10 grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-[#f5f5f5]">
            Carta de Servicios y Precios ({list.length})
          </h2>
          <p className="text-xs text-[#a3a3a3]">
            Edita los cortes, combos, duración y valor en pesos chilenos (CLP).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleAddService}
            className="px-4 py-2 rounded-xl bg-[#191919] border border-[#d4af37]/50 text-[#d4af37] text-xs font-bold cursor-pointer"
          >
            + Añadir Servicio
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void handleSave()}
            className="button button-small"
          >
            Guardar Servicios
          </button>
        </div>
      </div>

      <div className="grid gap-3 text-xs">
        {list.map((srv, index) => {
          const displayedPrice =
            Object.prototype.hasOwnProperty.call(priceDrafts, srv.id)
              ? priceDrafts[srv.id]
              : srv.price === 0
              ? ""
              : String(srv.price);

          return (
            <div
              key={srv.id}
              className="p-4 rounded-2xl border border-white/10 bg-[#191919] grid md:grid-cols-[auto_1fr_auto] gap-3 items-center"
            >
              <div className="flex md:flex-col items-center gap-1.5">
                <span className="w-8 h-8 rounded-xl bg-[#b91c1c] text-white font-bold grid place-items-center text-xs">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="flex md:flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => moveService(index, -1)}
                    className="px-2 py-0.5 rounded bg-white/10 font-bold cursor-pointer"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => moveService(index, 1)}
                    className="px-2 py-0.5 rounded bg-white/10 font-bold cursor-pointer"
                  >
                    ↓
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-5 gap-2">
                <input
                  value={srv.title}
                  onChange={(e) => updateService(srv.id, { title: e.target.value })}
                  className="border border-white/15 bg-[#0a0a0a] rounded-lg px-2.5 py-2 text-[#f5f5f5] font-bold"
                  placeholder="Nombre del servicio"
                />
                <input
                  value={srv.duration}
                  onChange={(e) => updateService(srv.id, { duration: e.target.value })}
                  className="border border-white/15 bg-[#0a0a0a] rounded-lg px-2.5 py-2 text-[#c9b38c]"
                  placeholder="Duración (ej. 45 min)"
                />
                <input
                  value={srv.tag}
                  onChange={(e) => updateService(srv.id, { tag: e.target.value })}
                  className="border border-white/15 bg-[#0a0a0a] rounded-lg px-2.5 py-2 text-[#d4af37]"
                  placeholder="Etiqueta (ej. Más pedido)"
                />
                <div className="relative flex items-center">
                  <span className="absolute left-2.5 text-[#d4af37] font-bold">$</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={displayedPrice}
                    onChange={(e) => handlePriceChange(srv.id, e.target.value)}
                    onBlur={() => handlePriceBlur(srv.id)}
                    className="w-full border border-white/15 bg-[#0a0a0a] rounded-lg pl-6 pr-2.5 py-2 font-bold text-[#f5f5f5]"
                    placeholder="0"
                  />
                </div>
                <select
                  value={srv.icon}
                  onChange={(e) =>
                    updateService(srv.id, { icon: e.target.value as IconName })
                  }
                  className="border border-white/15 bg-[#0a0a0a] rounded-lg px-2.5 py-2 text-[#f5f5f5]"
                >
                  {SERVICE_ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <input
                  value={srv.description}
                  onChange={(e) => updateService(srv.id, { description: e.target.value })}
                  className="border border-white/15 bg-[#0a0a0a] rounded-lg px-2.5 py-2 text-[#a3a3a3] sm:col-span-5"
                  placeholder="Descripción breve del servicio"
                />
              </div>

              <button
                type="button"
                onClick={() => deleteService(srv.id)}
                className="px-3 py-1.5 rounded-xl bg-[#b91c1c]/20 hover:bg-[#b91c1c] text-red-300 hover:text-white font-bold transition cursor-pointer"
              >
                Borrar
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}