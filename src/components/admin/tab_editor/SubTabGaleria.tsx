import { ChangeEvent, useEffect, useState } from "react";
import { GalleryItem } from "../../../types/project";
import { compressImageFile } from "./editorUtils";

export function SubTabGaleria({
  gallery,
  isBusy,
  setIsBusy,
  queuePercent,
  setProgress,
  onSaveGallery,
  showSaved,
  showError,
}: {
  gallery: GalleryItem[];
  isBusy: boolean;
  setIsBusy: (busy: boolean) => void;
  queuePercent: number;
  setProgress: (percent: number, detail: string) => void;
  onSaveGallery: (
    list: GalleryItem[],
    onProgress?: (percent: number, detail: string) => void
  ) => void | Promise<unknown>;
  showSaved: (msg: string) => void;
  showError: (msg: string) => void;
}) {
  const [items, setItems] = useState<GalleryItem[]>(gallery);

  useEffect(() => {
    setItems(gallery);
  }, [gallery]);

  function handleAddCorte() {
    const newItem: GalleryItem = {
      id: `g-${Date.now()}`,
      title: "Nuevo Corte",
      category: "Fade",
      badge: "Destacado",
      description: "Degradado limpio con terminación a navaja.",
      active: true,
      order: items.length + 1,
    };
    setItems((prev) => [...prev, newItem]);
  }

  function updateItem(id: string, patch: Partial<GalleryItem>) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  }

  async function persistList(nextList: GalleryItem[], successMsg: string) {
    setIsBusy(true);
    setProgress(40, "Guardando cambios en galería...");
    try {
      await onSaveGallery(nextList, (pct, detail) => setProgress(pct, detail));
      setItems(nextList);
      showSaved(successMsg);
    } catch (err) {
      showError(
        `Error al guardar galería: ${err instanceof Error ? err.message : "Error"}.`
      );
    } finally {
      setTimeout(() => setProgress(0, ""), 600);
      setIsBusy(false);
    }
  }

  async function handleRemovePhoto(id: string) {
    const updatedList = items.map((it) =>
      it.id === id ? { ...it, imageUrl: undefined } : it
    );
    await persistList(updatedList, "✓ Foto quitada de la tarjeta y guardada.");
  }

  async function handleDeleteItem(id: string) {
    const updatedList = items
      .filter((it) => it.id !== id)
      .map((it, idx) => ({ ...it, order: idx + 1 }));
    await persistList(updatedList, "✓ Tarjeta eliminada y galería actualizada.");
  }

  function moveItem(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const temp = copy[index];
    copy[index] = copy[target];
    copy[target] = temp;
    setItems(copy.map((it, idx) => ({ ...it, order: idx + 1 })));
  }

  async function handleSinglePhotoUpload(id: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showError(`"${file.name}" no es una imagen válida.`);
      return;
    }

    setIsBusy(true);
    setProgress(45, `Procesando foto: ${file.name}...`);
    try {
      const dataUrl = await compressImageFile(file, 800, 0.85);
      const updatedList = items.map((it) =>
        it.id === id ? { ...it, imageUrl: dataUrl } : it
      );
      await onSaveGallery(updatedList, (pct, detail) => setProgress(pct, detail));
      setItems(updatedList);
      showSaved("✓ Foto subida y publicada en el carrusel.");
    } catch (err) {
      showError(
        `Error al subir foto: ${err instanceof Error ? err.message : "Error"}.`
      );
    } finally {
      setTimeout(() => setProgress(0, ""), 600);
      setIsBusy(false);
    }
  }

  async function handleBatchUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = "";
    if (files.length === 0) return;

    setIsBusy(true);
    setProgress(5, `Subiendo ${files.length} foto(s) al carrusel...`);
    const draft = [...items];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith("image/")) continue;
      const pct = Math.round(((i + 1) / files.length) * 50);
      setProgress(pct, `Optimizando foto ${i + 1} de ${files.length}...`);

      const dataUrl = await compressImageFile(file, 800, 0.85);
      draft.push({
        id: `g-${Date.now()}-${i}`,
        title: `Corte #${draft.length + 1}`,
        category: "Barbería",
        badge: "Nuevo",
        description: "Trabajo realizado en Koke Barber.",
        imageUrl: dataUrl,
        active: true,
        order: draft.length + 1,
      });
    }

    try {
      await onSaveGallery(draft, (pct, detail) => setProgress(pct, detail));
      setItems(draft);
      showSaved(`✓ ${files.length} foto(s) agregadas al carrusel.`);
    } catch (err) {
      showError(
        `Detenido al ${queuePercent}%: ${err instanceof Error ? err.message : "Error"}.`
      );
    } finally {
      setTimeout(() => setProgress(0, ""), 700);
      setIsBusy(false);
    }
  }

  async function handleSaveAll() {
    await persistList(items, "✓ Galería de cortes actualizada en la web.");
  }

  return (
    <div className="p-6 rounded-3xl bg-[#141414] border border-white/10 grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-[#f5f5f5]">
            Galería de Cortes ({items.filter((i) => i.active).length} visibles en carrusel)
          </h2>
          <p className="text-xs text-[#a3a3a3]">
            En computador se muestran 3 cortes por vista y en celular 1, deslizando de izquierda a
            derecha.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="px-4 py-2.5 rounded-xl bg-[#191919] border border-[#d4af37]/50 text-[#d4af37] hover:bg-[#d4af37] hover:text-[#0a0a0a] text-xs font-bold transition cursor-pointer">
            + Subir varias fotos
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={isBusy}
              onChange={(e) => void handleBatchUpload(e)}
              className="hidden"
            />
          </label>
          <button
            type="button"
            disabled={isBusy}
            onClick={handleAddCorte}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition cursor-pointer"
          >
            + Nueva tarjeta
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void handleSaveAll()}
            className="button button-small"
          >
            Publicar Galería
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="p-8 rounded-2xl border border-dashed border-white/20 text-center text-xs text-[#a3a3a3]">
          No hay cortes en la galería. Usa <strong>+ Subir varias fotos</strong> para cargar tus
          trabajos.
        </div>
      ) : (
        <div className="grid gap-4">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-[#191919] border border-white/10 grid md:grid-cols-[120px_1fr_auto] gap-4 items-center"
            >
              {/* MINIATURA + SUBIR / QUITAR FOTO */}
              <div className="grid gap-1.5 justify-items-center">
                <div className="w-28 h-28 rounded-xl overflow-hidden bg-[#0a0a0a] border border-white/15 grid place-items-center">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[11px] text-[#a3a3a3]">Sin foto</span>
                  )}
                </div>
                <label className="px-2.5 py-1 rounded-lg bg-[#b91c1c] text-white text-[11px] font-bold cursor-pointer">
                  {item.imageUrl ? "Cambiar foto" : "Subir foto"}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isBusy}
                    onChange={(e) => void handleSinglePhotoUpload(item.id, e)}
                    className="hidden"
                  />
                </label>
                {item.imageUrl && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleRemovePhoto(item.id)}
                    className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-red-300 text-[10px] font-bold cursor-pointer"
                  >
                    Quitar foto
                  </button>
                )}
              </div>

              {/* DATOS DEL CORTE */}
              <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
                <input
                  value={item.title}
                  onChange={(e) => updateItem(item.id, { title: e.target.value })}
                  placeholder="Nombre del corte (ej. Mid Fade)"
                  className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2 text-[#f5f5f5] font-bold"
                />
                <input
                  value={item.category}
                  onChange={(e) => updateItem(item.id, { category: e.target.value })}
                  placeholder="Categoría (ej. Degradado / Barba)"
                  className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2 text-[#c9b38c]"
                />
                <input
                  value={item.badge}
                  onChange={(e) => updateItem(item.id, { badge: e.target.value })}
                  placeholder="Etiqueta (ej. Top Corte)"
                  className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2 text-[#d4af37]"
                />
                <input
                  value={item.description}
                  onChange={(e) => updateItem(item.id, { description: e.target.value })}
                  placeholder="Descripción breve del estilo"
                  className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2 text-[#f5f5f5] sm:col-span-3"
                />
              </div>

              {/* CONTROLES ORDEN / VISIBLE / BORRAR */}
              <div className="flex md:flex-col items-center gap-1.5 justify-end">
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    className="w-8 h-8 rounded-lg bg-white/10 text-xs font-bold cursor-pointer disabled:opacity-30"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    className="w-8 h-8 rounded-lg bg-white/10 text-xs font-bold cursor-pointer disabled:opacity-30"
                  >
                    ↓
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => updateItem(item.id, { active: !item.active })}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                    item.active
                      ? "bg-emerald-800 text-white"
                      : "bg-white/10 text-[#a3a3a3]"
                  }`}
                >
                  {item.active ? "Visible" : "Oculto"}
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleDeleteItem(item.id)}
                  className="px-3 py-1 rounded-lg text-[11px] font-bold text-red-400 hover:bg-[#b91c1c]/20 cursor-pointer"
                >
                  Borrar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}