import { GalleryItem } from "../../../../types/project";

interface GalleryGridProps {
  items: GalleryItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function GalleryGrid({ items, selectedId, onSelect }: GalleryGridProps) {
  return (
    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[540px] overflow-y-auto pr-1">
      {items.length === 0 ? (
        <div className="sm:col-span-2 md:col-span-3 p-6 rounded-2xl border border-dashed border-white/15 text-center text-xs text-[#a3a3a3]">
          No se encontraron cortes con ese filtro.
        </div>
      ) : (
        items.map((item) => {
          const isSelected = item.id === selectedId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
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
  );
}