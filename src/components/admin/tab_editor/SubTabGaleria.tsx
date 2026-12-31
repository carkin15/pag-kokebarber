import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { GalleryItem } from "../../../types/project";
import { ImageCropModal } from "../../common/ImageCropModal";
import { compressImageFile } from "./editorUtils";
import { GalleryGrid } from "./galeria/GalleryGrid";
import { GalleryItemEditor } from "./galeria/GalleryItemEditor";

type VisibilityFilter = "todos" | "visibles" | "ocultos";

const PREVIEW_W = 280;
const PREVIEW_H = Math.round(PREVIEW_W * (4.2 / 4)); // 294px (proporción 4 / 4.2)
const EXPORT_W = 800;
const EXPORT_H = 840;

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
  const [selectedId, setSelectedId] = useState<string | null>(gallery[0]?.id ?? null);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState<VisibilityFilter>("todos");

  const [cropTargetId, setCropTargetId] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);

  useEffect(() => {
    setItems(gallery);
    setSelectedId((prev) =>
      prev && gallery.some((item) => item.id === prev) ? prev : (gallery[0]?.id ?? null)
    );
  }, [gallery]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (visibilityFilter === "visibles" && !item.active) return false;
      if (visibilityFilter === "ocultos" && item.active) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, visibilityFilter]);

  const selectedItem = items.find((it) => it.id === selectedId) ?? null;
  const selectedIndex = selectedItem
    ? items.findIndex((it) => it.id === selectedItem.id)
    : -1;

  function openCropModal(targetId: string, src: string) {
    setCropTargetId(targetId);
    setCropSrc(src);
  }

  function closeCropModal() {
    setCropTargetId(null);
    setCropSrc(null);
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

  async function handleApplyCrop(dataUrl: string) {
    if (!cropTargetId) return;
    const updatedList = items.map((it) =>
      it.id === cropTargetId ? { ...it, imageUrl: dataUrl } : it
    );
    await persistList(updatedList, "✓ Foto encuadrada y publicada en el carrusel.");
    closeCropModal();
  }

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
    setSelectedId(newItem.id);
    setSearchQuery("");
    setVisibilityFilter("todos");
  }

  function updateItem(id: string, patch: Partial<GalleryItem>) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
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
    setSelectedId((prev) => (prev === id ? (updatedList[0]?.id ?? null) : prev));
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

  function handleSinglePhotoSelect(id: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showError(`"${file.name}" no es una imagen válida.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        openCropModal(id, reader.result);
      }
    };
    reader.onerror = () => showError(`Error al leer "${file.name}".`);
    reader.readAsDataURL(file);
  }

  async function handleBatchUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = "";
    if (files.length === 0) return;

    setIsBusy(true);
    setProgress(5, `Subiendo ${files.length} foto(s) al carrusel...`);
    const draft = [...items];
    let lastAddedId: string | null = null;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith("image/")) continue;
      const pct = Math.round(((i + 1) / files.length) * 50);
      setProgress(pct, `Optimizando foto ${i + 1} de ${files.length}...`);

      const dataUrl = await compressImageFile(file, 800, 0.85);
      const newId = `g-${Date.now()}-${i}`;
      lastAddedId = newId;
      draft.push({
        id: newId,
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
      if (lastAddedId) setSelectedId(lastAddedId);
      showSaved(
        `✓ ${files.length} foto(s) agregadas. Usa "Encuadrar" en las que quieras centrar.`
      );
    } catch (err) {
      showError(
        `Detenido al ${queuePercent}%: ${err instanceof Error ? err.message : "Error"}.`
      );
    } finally {
      setTimeout(() => setProgress(0, ""), 700);
      setIsBusy(false);
    }
  }

  return (
    <div className="p-6 rounded-3xl bg-[#141414] border border-white/10 grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-[#f5f5f5]">
            Galería de Cortes ({items.filter((i) => i.active).length} visibles en carrusel)
          </h2>
          <p className="text-xs text-[#a3a3a3]">
            Elige una miniatura para editarla o centrar la foto del cliente.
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
            onClick={() =>
              void persistList(items, "✓ Galería de cortes actualizada en la web.")
            }
            className="button button-small"
          >
            Publicar Galería
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar corte por nombre, categoría o etiqueta..."
            className="w-full border border-white/15 bg-[#0a0a0a] rounded-xl pl-3.5 pr-9 py-2.5 text-xs text-[#f5f5f5] placeholder:text-[#737373]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#a3a3a3] hover:text-white cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {(["todos", "visibles", "ocultos"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setVisibilityFilter(f)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize cursor-pointer border transition ${
                visibilityFilter === f
                  ? "bg-[#b91c1c] text-white border-[#d4af37]/50"
                  : "bg-[#191919] text-[#a3a3a3] border-white/10 hover:text-white"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="p-8 rounded-2xl border border-dashed border-white/20 text-center text-xs text-[#a3a3a3]">
          No hay cortes en la galería. Usa <strong>+ Subir varias fotos</strong> o{" "}
          <strong>+ Nueva tarjeta</strong> para empezar.
        </div>
      ) : (
        <div className="grid lg:grid-cols-[1.15fr_1fr] gap-5 items-start">
          <GalleryGrid
            items={filteredItems}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
          <GalleryItemEditor
            item={selectedItem}
            index={selectedIndex}
            totalItems={items.length}
            isBusy={isBusy}
            onMove={moveItem}
            onUpdate={updateItem}
            onSelectPhoto={handleSinglePhotoSelect}
            onOpenCrop={openCropModal}
            onRemovePhoto={handleRemovePhoto}
            onDeleteItem={handleDeleteItem}
          />
        </div>
      )}

      {cropSrc && (
        <ImageCropModal
          src={cropSrc}
          title="Encuadrar foto del corte"
          subtitle="Arrastra para centrar al cliente y usa el zoom si lo necesitas."
          previewWidth={PREVIEW_W}
          previewHeight={PREVIEW_H}
          exportWidth={EXPORT_W}
          exportHeight={EXPORT_H}
          mimeType="image/webp"
          quality={0.88}
          isBusy={isBusy}
          onCancel={closeCropModal}
          onError={showError}
          onApply={handleApplyCrop}
        />
      )}
    </div>
  );
}