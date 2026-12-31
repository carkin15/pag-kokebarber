import { ChangeEvent, PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { GalleryItem } from "../../../types/project";
import { compressImageFile } from "./editorUtils";

type VisibilityFilter = "todos" | "visibles" | "ocultos";

const PREVIEW_W = 280;
const PREVIEW_H = Math.round(PREVIEW_W * (4.2 / 4)); // 294px (proporción exacta 4 / 4.2)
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

  // Estado del modal de encuadre/recorte
  const [cropTargetId, setCropTargetId] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [loadedCropImg, setLoadedCropImg] = useState<HTMLImageElement | null>(null);
  const [cropZoom, setCropZoom] = useState(1);
  const [cropOffsetX, setCropOffsetX] = useState(0);
  const [cropOffsetY, setCropOffsetY] = useState(0);
  const [isDraggingCrop, setIsDraggingCrop] = useState(false);

  const cropDragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(
    null
  );
  const cropCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setItems(gallery);
    setSelectedId((prev) =>
      prev && gallery.some((item) => item.id === prev) ? prev : (gallery[0]?.id ?? null)
    );
  }, [gallery]);

  function renderCropToCanvas(
    canvas: HTMLCanvasElement | null,
    img: HTMLImageElement,
    width: number,
    height: number,
    zoom: number,
    offsetX: number,
    offsetY: number
  ) {
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#111111";
    ctx.fillRect(0, 0, width, height);

    const baseScale = Math.max(width / img.width, height / img.height);
    const finalScale = baseScale * zoom;
    const drawW = img.width * finalScale;
    const drawH = img.height * finalScale;

    const factor = width / PREVIEW_W;
    const dx = (width - drawW) / 2 + offsetX * factor;
    const dy = (height - drawH) / 2 + offsetY * factor;

    ctx.drawImage(img, dx, dy, drawW, drawH);
  }

  useEffect(() => {
    if (!cropSrc) {
      setLoadedCropImg(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setLoadedCropImg(img);
      setCropZoom(1);
      setCropOffsetX(0);
      setCropOffsetY(0);
    };
    img.onerror = () => {
      showError("No se pudo abrir la imagen para encuadrar.");
      setCropSrc(null);
      setCropTargetId(null);
    };
    img.src = cropSrc;
  }, [cropSrc, showError]);

  useEffect(() => {
    if (!loadedCropImg) return;
    renderCropToCanvas(
      cropCanvasRef.current,
      loadedCropImg,
      PREVIEW_W,
      PREVIEW_H,
      cropZoom,
      cropOffsetX,
      cropOffsetY
    );
  }, [loadedCropImg, cropZoom, cropOffsetX, cropOffsetY]);

  function openCropModal(targetId: string, src: string) {
    setCropTargetId(targetId);
    setCropSrc(src);
  }

  function closeCropModal() {
    setCropTargetId(null);
    setCropSrc(null);
    setLoadedCropImg(null);
    setIsDraggingCrop(false);
  }

  function handleCropPointerDown(e: PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingCrop(true);
    cropDragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: cropOffsetX,
      oy: cropOffsetY,
    };
  }

  function handleCropPointerMove(e: PointerEvent<HTMLCanvasElement>) {
    if (!isDraggingCrop || !cropDragStartRef.current) return;
    const dx = e.clientX - cropDragStartRef.current.x;
    const dy = e.clientY - cropDragStartRef.current.y;
    setCropOffsetX(cropDragStartRef.current.ox + dx);
    setCropOffsetY(cropDragStartRef.current.oy + dy);
  }

  function handleCropPointerUp() {
    setIsDraggingCrop(false);
    cropDragStartRef.current = null;
  }

  async function handleApplyCrop() {
    if (!loadedCropImg || !cropTargetId) return;
    setIsBusy(true);
    setProgress(50, "Aplicando encuadre y guardando foto...");
    try {
      const exportCanvas = document.createElement("canvas");
      renderCropToCanvas(
        exportCanvas,
        loadedCropImg,
        EXPORT_W,
        EXPORT_H,
        cropZoom,
        cropOffsetX,
        cropOffsetY
      );
      const dataUrl = exportCanvas.toDataURL("image/webp", 0.88);
      const updatedList = items.map((it) =>
        it.id === cropTargetId ? { ...it, imageUrl: dataUrl } : it
      );
      await onSaveGallery(updatedList, (pct, detail) => setProgress(pct, detail));
      setItems(updatedList);
      closeCropModal();
      showSaved("✓ Foto encuadrada y publicada en el carrusel.");
    } catch (err) {
      showError(
        `Error al guardar foto encuadrada: ${err instanceof Error ? err.message : "Error"}.`
      );
    } finally {
      setTimeout(() => setProgress(0, ""), 600);
      setIsBusy(false);
    }
  }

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

  async function handleSaveAll() {
    await persistList(items, "✓ Galería de cortes actualizada en la web.");
  }

  return (
    <div className="p-6 rounded-3xl bg-[#141414] border border-white/10 grid gap-5">
      {/* CABECERA */}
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
            onClick={() => void handleSaveAll()}
            className="button button-small"
          >
            Publicar Galería
          </button>
        </div>
      </div>

      {/* BARRA DE BÚSQUEDA + FILTROS */}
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
          {/* CUADRÍCULA COMPACTA DE MINIATURAS */}
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[540px] overflow-y-auto pr-1">
            {filteredItems.length === 0 ? (
              <div className="sm:col-span-2 md:col-span-3 p-6 rounded-2xl border border-dashed border-white/15 text-center text-xs text-[#a3a3a3]">
                No se encontraron cortes con ese filtro.
              </div>
            ) : (
              filteredItems.map((item) => {
                const isSelected = item.id === selectedId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`group rounded-2xl overflow-hidden border text-left transition cursor-pointer bg-[#191919] ${
                      isSelected
                        ? "border-[#d4af37] ring-2 ring-[#d4af37]/30"
                        : "border-white/10 hover:border-white/30"
                    }`}
                  >
                    <div className="relative aspect-[4/4.2] w-full bg-[#0a0a0a] grid place-items-center overflow-hidden">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <span className="text-[11px] text-[#737373]">Sin foto</span>
                      )}
                      <span
                        title={item.active ? "Visible" : "Oculto"}
                        className={`absolute top-2 right-2 w-2.5 h-2.5 rounded-full border border-black/50 ${
                          item.active ? "bg-emerald-400" : "bg-neutral-500"
                        }`}
                      />
                      <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-black/70 text-[10px] font-bold text-[#d4af37]">
                        #{String(item.order).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="p-2.5 grid gap-0.5">
                      <strong className="text-xs text-[#f5f5f5] truncate">
                        {item.title}
                      </strong>
                      <span className="text-[10px] text-[#a3a3a3] truncate">
                        {item.category}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* EDITOR ÚNICO DEL CORTE SELECCIONADO */}
          <div className="p-5 rounded-2xl bg-[#191919] border border-[#d4af37]/30 grid gap-4 lg:sticky lg:top-24">
            {!selectedItem ? (
              <div className="py-12 text-center text-xs text-[#a3a3a3]">
                Selecciona una tarjeta a la izquierda para editarla.
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4af37]">
                      Editando corte #{String(selectedItem.order).padStart(2, "0")}
                    </span>
                    <h3 className="text-base font-bold text-[#f5f5f5] truncate">
                      {selectedItem.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={selectedIndex <= 0}
                      onClick={() => moveItem(selectedIndex, -1)}
                      title="Mover antes"
                      className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer disabled:opacity-30"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={selectedIndex === -1 || selectedIndex >= items.length - 1}
                      onClick={() => moveItem(selectedIndex, 1)}
                      title="Mover después"
                      className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer disabled:opacity-30"
                    >
                      ↓
                    </button>
                  </div>
                </div>

                {/* FOTO + ENCUADRAR */}
                <div className="flex items-center gap-4">
                  <div className="w-24 aspect-[4/4.2] rounded-xl overflow-hidden bg-[#0a0a0a] border border-white/15 grid place-items-center shrink-0">
                    {selectedItem.imageUrl ? (
                      <img
                        src={selectedItem.imageUrl}
                        alt={selectedItem.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[11px] text-[#a3a3a3]">Sin foto</span>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 text-xs">
                    <label className="px-3.5 py-2 rounded-xl bg-[#b91c1c] hover:bg-[#991b1b] text-white font-bold cursor-pointer text-center">
                      {selectedItem.imageUrl ? "Cambiar foto" : "Subir foto"}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={isBusy}
                        onChange={(e) => handleSinglePhotoSelect(selectedItem.id, e)}
                        className="hidden"
                      />
                    </label>
                    {selectedItem.imageUrl && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            openCropModal(selectedItem.id, selectedItem.imageUrl!)
                          }
                          className="px-3.5 py-1.5 rounded-xl bg-[#d4af37]/20 hover:bg-[#d4af37]/30 border border-[#d4af37]/50 text-[#d4af37] font-bold cursor-pointer"
                        >
                          Encuadrar foto
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleRemovePhoto(selectedItem.id)}
                          className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-red-300 font-bold cursor-pointer"
                        >
                          Quitar foto
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* CAMPOS */}
                <div className="grid gap-3 text-xs">
                  <label className="grid gap-1 font-bold text-[#c9b38c]">
                    Nombre del corte
                    <input
                      value={selectedItem.title}
                      onChange={(e) =>
                        updateItem(selectedItem.id, { title: e.target.value })
                      }
                      placeholder="Ej. Mid Fade Texturizado"
                      className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2 text-[#f5f5f5] font-normal"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="grid gap-1 font-bold text-[#c9b38c]">
                      Categoría
                      <input
                        value={selectedItem.category}
                        onChange={(e) =>
                          updateItem(selectedItem.id, { category: e.target.value })
                        }
                        placeholder="Ej. Degradado"
                        className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2 text-[#f5f5f5] font-normal"
                      />
                    </label>
                    <label className="grid gap-1 font-bold text-[#c9b38c]">
                      Etiqueta
                      <input
                        value={selectedItem.badge}
                        onChange={(e) =>
                          updateItem(selectedItem.id, { badge: e.target.value })
                        }
                        placeholder="Ej. Top Corte"
                        className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2 text-[#d4af37] font-normal"
                      />
                    </label>
                  </div>
                  <label className="grid gap-1 font-bold text-[#c9b38c]">
                    Descripción
                    <textarea
                      rows={3}
                      value={selectedItem.description}
                      onChange={(e) =>
                        updateItem(selectedItem.id, { description: e.target.value })
                      }
                      placeholder="Descripción breve del estilo"
                      className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2 text-[#f5f5f5] font-normal"
                    />
                  </label>
                </div>

                {/* ACCIONES */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() =>
                      updateItem(selectedItem.id, { active: !selectedItem.active })
                    }
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      selectedItem.active
                        ? "bg-emerald-800 text-white"
                        : "bg-white/10 text-[#a3a3a3]"
                    }`}
                  >
                    {selectedItem.active ? "✓ Visible en web" : "Oculto en web"}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDeleteItem(selectedItem.id)}
                    className="px-3.5 py-2 rounded-xl bg-[#b91c1c]/20 hover:bg-[#b91c1c] text-red-300 hover:text-white text-xs font-bold cursor-pointer transition"
                  >
                    Borrar tarjeta
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* MODAL ENCUADRE DE FOTO (PROPORCIÓN EXACTA 4 / 4.2) */}
      {cropSrc && loadedCropImg && (
        <div
          onClick={() => !isBusy && closeCropModal()}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#141414] border border-[#d4af37]/50 shadow-2xl p-6 grid gap-4 text-[#f5f5f5]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold">Encuadrar foto del corte</h3>
                <p className="text-xs text-[#a3a3a3] mt-0.5">
                  Arrastra para centrar al cliente y usa el zoom si lo necesitas.
                </p>
              </div>
              <button
                type="button"
                disabled={isBusy}
                onClick={closeCropModal}
                className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-bold cursor-pointer"
              >
                Cerrar ✕
              </button>
            </div>

            <div className="relative mx-auto rounded-2xl overflow-hidden border border-[#d4af37]/60 bg-[#111111] select-none touch-none">
              <canvas
                ref={cropCanvasRef}
                onPointerDown={handleCropPointerDown}
                onPointerMove={handleCropPointerMove}
                onPointerUp={handleCropPointerUp}
                onPointerCancel={handleCropPointerUp}
                style={{ width: `${PREVIEW_W}px`, height: `${PREVIEW_H}px` }}
                className={`block ${isDraggingCrop ? "cursor-grabbing" : "cursor-grab"}`}
              />
            </div>

            <label className="grid gap-1.5 text-xs font-bold text-[#c9b38c]">
              Zoom: {cropZoom.toFixed(2)}x
              <input
                type="range"
                min={1}
                max={3}
                step={0.02}
                value={cropZoom}
                onChange={(e) => setCropZoom(Number(e.target.value))}
                className="accent-[#d4af37] cursor-pointer"
              />
            </label>

            <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setCropZoom(1);
                  setCropOffsetX(0);
                  setCropOffsetY(0);
                }}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
              >
                Centrar
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={closeCropModal}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleApplyCrop()}
                  className="button button-small"
                >
                  {isBusy ? "Guardando..." : "Aplicar y Guardar"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}