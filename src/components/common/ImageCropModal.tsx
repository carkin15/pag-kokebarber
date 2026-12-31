import { PointerEvent, useEffect, useRef, useState } from "react";

interface ImageCropModalProps {
  src: string;
  title: string;
  subtitle?: string;
  previewWidth: number;
  previewHeight: number;
  exportWidth: number;
  exportHeight: number;
  mimeType?: "image/webp" | "image/png" | "image/jpeg";
  quality?: number;
  circular?: boolean;
  isBusy?: boolean;
  onCancel: () => void;
  onError: (msg: string) => void;
  onApply: (dataUrl: string) => void | Promise<void>;
}

export function ImageCropModal({
  src,
  title,
  subtitle = "Arrastra para centrar la imagen y usa el zoom si lo necesitas.",
  previewWidth,
  previewHeight,
  exportWidth,
  exportHeight,
  mimeType = "image/webp",
  quality = 0.88,
  circular = false,
  isBusy = false,
  onCancel,
  onError,
  onApply,
}: ImageCropModalProps) {
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(
    null
  );

  function renderToCanvas(
    canvas: HTMLCanvasElement | null,
    img: HTMLImageElement,
    width: number,
    height: number
  ) {
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (mimeType === "image/png") {
      ctx.clearRect(0, 0, width, height);
    } else {
      ctx.fillStyle = "#111111";
      ctx.fillRect(0, 0, width, height);
    }

    const baseScale = Math.max(width / img.width, height / img.height);
    const finalScale = baseScale * zoom;
    const drawW = img.width * finalScale;
    const drawH = img.height * finalScale;

    const factor = width / previewWidth;
    const dx = (width - drawW) / 2 + offsetX * factor;
    const dy = (height - drawH) / 2 + offsetY * factor;

    ctx.drawImage(img, dx, dy, drawW, drawH);
  }

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setLoadedImg(img);
      setZoom(1);
      setOffsetX(0);
      setOffsetY(0);
    };
    img.onerror = () => {
      onError("No se pudo abrir la imagen para encuadrar.");
      onCancel();
    };
    img.src = src;
  }, [src, onError, onCancel]);

  useEffect(() => {
    if (!loadedImg) return;
    renderToCanvas(canvasRef.current, loadedImg, previewWidth, previewHeight);
  }, [loadedImg, zoom, offsetX, offsetY, previewWidth, previewHeight, mimeType]);

  function handlePointerDown(e: PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offsetX,
      oy: offsetY,
    };
  }

  function handlePointerMove(e: PointerEvent<HTMLCanvasElement>) {
    if (!isDragging || !dragStartRef.current) return;
    setOffsetX(dragStartRef.current.ox + (e.clientX - dragStartRef.current.x));
    setOffsetY(dragStartRef.current.oy + (e.clientY - dragStartRef.current.y));
  }

  function handlePointerUp() {
    setIsDragging(false);
    dragStartRef.current = null;
  }

  function handleConfirm() {
    if (!loadedImg) return;
    const exportCanvas = document.createElement("canvas");
    renderToCanvas(exportCanvas, loadedImg, exportWidth, exportHeight);
    const dataUrl = exportCanvas.toDataURL(mimeType, quality);
    void onApply(dataUrl);
  }

  if (!loadedImg) return null;

  return (
    <div
      onClick={() => !isBusy && onCancel()}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-[#141414] border border-[#d4af37]/50 shadow-2xl p-6 grid gap-4 text-[#f5f5f5]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold">{title}</h3>
            <p className="text-xs text-[#a3a3a3] mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-bold cursor-pointer"
          >
            Cerrar ✕
          </button>
        </div>

        <div
          className={`relative mx-auto overflow-hidden border border-[#d4af37]/60 bg-[#111111] select-none touch-none ${
            circular ? "rounded-full" : "rounded-2xl"
          }`}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: `${previewWidth}px`, height: `${previewHeight}px` }}
            className={`block ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
          />
        </div>

        <label className="grid gap-1.5 text-xs font-bold text-[#c9b38c]">
          Zoom: {zoom.toFixed(2)}x
          <input
            type="range"
            min={1}
            max={3}
            step={0.02}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="accent-[#d4af37] cursor-pointer"
          />
        </label>

        <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setOffsetX(0);
              setOffsetY(0);
            }}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
          >
            Centrar
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={onCancel}
              className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={handleConfirm}
              className="button button-small"
            >
              {isBusy ? "Guardando..." : "Aplicar y Guardar"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}