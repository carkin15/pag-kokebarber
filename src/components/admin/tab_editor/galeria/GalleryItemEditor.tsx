import { ChangeEvent } from "react";
import { GalleryItem } from "../../../../types/project";

interface GalleryItemEditorProps {
  item: GalleryItem | null;
  index: number;
  totalItems: number;
  isBusy: boolean;
  onMove: (index: number, direction: -1 | 1) => void;
  onUpdate: (id: string, patch: Partial<GalleryItem>) => void;
  onSelectPhoto: (id: string, e: ChangeEvent<HTMLInputElement>) => void;
  onOpenCrop: (id: string, src: string) => void;
  onRemovePhoto: (id: string) => void | Promise<void>;
  onDeleteItem: (id: string) => void | Promise<void>;
}

export function GalleryItemEditor({
  item,
  index,
  totalItems,
  isBusy,
  onMove,
  onUpdate,
  onSelectPhoto,
  onOpenCrop,
  onRemovePhoto,
  onDeleteItem,
}: GalleryItemEditorProps) {
  return (
    <div className="p-5 rounded-2xl bg-[#191919] border border-[#d4af37]/30 grid gap-4 lg:sticky lg:top-24">
      {!item ? (
        <div className="py-12 text-center text-xs text-[#a3a3a3]">
          Selecciona una tarjeta a la izquierda para editarla.
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#d4af37]">
                Editando corte #{String(item.order).padStart(2, "0")}
              </span>
              <h3 className="text-base font-bold text-[#f5f5f5] truncate">
                {item.title}
              </h3>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={index <= 0}
                onClick={() => onMove(index, -1)}
                title="Mover antes"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer disabled:opacity-30"
              >
                ↑
              </button>
              <button
                type="button"
                disabled={index === -1 || index >= totalItems - 1}
                onClick={() => onMove(index, 1)}
                title="Mover después"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer disabled:opacity-30"
              >
                ↓
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-24 aspect-[4/4.2] rounded-xl overflow-hidden bg-[#0a0a0a] border border-white/15 grid place-items-center shrink-0">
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
            <div className="flex flex-col gap-2 text-xs">
              <label className="px-3.5 py-2 rounded-xl bg-[#b91c1c] hover:bg-[#991b1b] text-white font-bold cursor-pointer text-center">
                {item.imageUrl ? "Cambiar foto" : "Subir foto"}
                <input
                  type="file"
                  accept="image/*"
                  disabled={isBusy}
                  onChange={(e) => onSelectPhoto(item.id, e)}
                  className="hidden"
                />
              </label>
              {item.imageUrl && (
                <>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onOpenCrop(item.id, item.imageUrl!)}
                    className="px-3.5 py-1.5 rounded-xl bg-[#d4af37]/20 hover:bg-[#d4af37]/30 border border-[#d4af37]/50 text-[#d4af37] font-bold cursor-pointer"
                  >
                    Encuadrar foto
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void onRemovePhoto(item.id)}
                    className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-red-300 font-bold cursor-pointer"
                  >
                    Quitar foto
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="grid gap-3 text-xs">
            <label className="grid gap-1 font-bold text-[#c9b38c]">
              Nombre del corte
              <input
                value={item.title}
                onChange={(e) => onUpdate(item.id, { title: e.target.value })}
                placeholder="Ej. Mid Fade Texturizado"
                className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2 text-[#f5f5f5] font-normal"
              />
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="grid gap-1 font-bold text-[#c9b38c]">
                Categoría
                <input
                  value={item.category}
                  onChange={(e) => onUpdate(item.id, { category: e.target.value })}
                  placeholder="Ej. Degradado"
                  className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2 text-[#f5f5f5] font-normal"
                />
              </label>
              <label className="grid gap-1 font-bold text-[#c9b38c]">
                Etiqueta
                <input
                  value={item.badge}
                  onChange={(e) => onUpdate(item.id, { badge: e.target.value })}
                  placeholder="Ej. Top Corte"
                  className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2 text-[#d4af37] font-normal"
                />
              </label>
            </div>
            <label className="grid gap-1 font-bold text-[#c9b38c]">
              Descripción
              <textarea
                rows={3}
                value={item.description}
                onChange={(e) => onUpdate(item.id, { description: e.target.value })}
                placeholder="Descripción breve del estilo"
                className="border border-white/15 bg-[#0a0a0a] rounded-xl px-3 py-2 text-[#f5f5f5] font-normal"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => onUpdate(item.id, { active: !item.active })}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                item.active
                  ? "bg-emerald-800 text-white"
                  : "bg-white/10 text-[#a3a3a3]"
              }`}
            >
              {item.active ? "✓ Visible en web" : "Oculto en web"}
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void onDeleteItem(item.id)}
              className="px-3.5 py-2 rounded-xl bg-[#b91c1c]/20 hover:bg-[#b91c1c] text-red-300 hover:text-white text-xs font-bold cursor-pointer transition"
            >
              Borrar tarjeta
            </button>
          </div>
        </>
      )}
    </div>
  );
}