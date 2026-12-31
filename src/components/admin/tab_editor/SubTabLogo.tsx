import { ChangeEvent, PointerEvent, useEffect, useRef, useState } from "react";
import { SiteConfig } from "../../../types/project";

type FitMode = "cover" | "contain";
type BgMode = "dark" | "transparent";

export function SubTabLogo({
  formConfig,
  setFormConfig,
  isBusy,
  setIsBusy,
  setProgress,
  onSaveSection,
  showSaved,
  showError,
}: {
  formConfig: SiteConfig;
  setFormConfig: (cfg: SiteConfig) => void;
  isBusy: boolean;
  setIsBusy: (busy: boolean) => void;
  setProgress: (percent: number, detail: string) => void;
  onSaveSection: (label: string, nextCfg?: SiteConfig) => Promise<void>;
  showSaved: (msg: string) => void;
  showError: (msg: string) => void;
}) {
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [fitMode, setFitMode] = useState<FitMode>("cover");
  const [bgMode, setBgMode] = useState<BgMode>("dark");
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const editorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const circlePreviewRef = useRef<HTMLCanvasElement | null>(null);
  const squarePreviewRef = useRef<HTMLCanvasElement | null>(null);

  function renderToCanvas(
    canvas: HTMLCanvasElement | null,
    img: HTMLImageElement,
    size: number,
    options: { zoom: number; offsetX: number; offsetY: number; fitMode: FitMode; bgMode: BgMode }
  ) {
    if (!canvas) return;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, size, size);
    if (options.bgMode === "dark") {
      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(0, 0, size, size);
    }

    const baseScale =
      options.fitMode === "cover"
        ? Math.max(size / img.width, size / img.height)
        : Math.min(size / img.width, size / img.height);

    const finalScale = baseScale * options.zoom;
    const drawW = img.width * finalScale;
    const drawH = img.height * finalScale;

    const factor = size / 280;
    const dx = (size - drawW) / 2 + options.offsetX * factor;
    const dy = (size - drawH) / 2 + options.offsetY * factor;

    ctx.drawImage(img, dx, dy, drawW, drawH);
  }

  useEffect(() => {
    if (!rawImageSrc) {
      setLoadedImg(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      setLoadedImg(img);
      setZoom(1);
      setOffsetX(0);
      setOffsetY(0);
    };
    img.onerror = () => {
      showError("No se pudo abrir la imagen seleccionada.");
      setRawImageSrc(null);
    };
    img.src = rawImageSrc;
  }, [rawImageSrc, showError]);

  useEffect(() => {
    if (!loadedImg) return;
    const opts = { zoom, offsetX, offsetY, fitMode, bgMode };
    renderToCanvas(editorCanvasRef.current, loadedImg, 280, opts);
    renderToCanvas(circlePreviewRef.current, loadedImg, 96, opts);
    renderToCanvas(squarePreviewRef.current, loadedImg, 96, opts);
  }, [loadedImg, zoom, offsetX, offsetY, fitMode, bgMode]);

  function handleLogoSelect(e: ChangeEvent<HTMLInputElement>) {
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
        setRawImageSrc(reader.result);
      }
    };
    reader.onerror = () => showError(`Error al leer "${file.name}".`);
    reader.readAsDataURL(file);
  }

  function handlePointerDown(e: PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, ox: offsetX, oy: offsetY };
  }

  function handlePointerMove(e: PointerEvent<HTMLCanvasElement>) {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffsetX(dragStartRef.current.ox + dx);
    setOffsetY(dragStartRef.current.oy + dy);
  }

  function handlePointerUp() {
    setIsDragging(false);
    dragStartRef.current = null;
  }

  function handleResetCrop() {
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
  }

  async function handleApplyAndSave() {
    if (!loadedImg) return;
    setIsBusy(true);
    setProgress(50, "Generando logo centrado (512×512)...");
    try {
      const exportCanvas = document.createElement("canvas");
      renderToCanvas(exportCanvas, loadedImg, 512, {
        zoom,
        offsetX,
        offsetY,
        fitMode,
        bgMode,
      });

      const mime = bgMode === "transparent" ? "image/png" : "image/webp";
      const dataUrl = exportCanvas.toDataURL(mime, 0.92);

      setProgress(85, "Guardando logo...");
      const updated = { ...formConfig, logoUrl: dataUrl };
      setFormConfig(updated);
      await onSaveSection("Logo", updated);
      setProgress(100, "Logo guardado.");
      setRawImageSrc(null);
      showSaved("✓ Logo encuadrado y actualizado en toda la web.");
    } catch (err) {
      showError(
        `No se pudo guardar el logo: ${err instanceof Error ? err.message : "Error"}.`
      );
    } finally {
      setTimeout(() => setProgress(0, ""), 600);
      setIsBusy(false);
    }
  }

  async function handleRemoveLogo() {
    const updated = { ...formConfig, logoUrl: "" };
    setFormConfig(updated);
    await onSaveSection("Logo (quitado)", updated);
  }

  return (
    <div className="p-6 rounded-3xl bg-[#141414] border border-white/10 grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-[#f5f5f5]">Logo de la Barbería</h2>
          <p className="text-xs text-[#a3a3a3]">
            Al elegir una imagen podrás encuadrarla tipo WhatsApp y ver cómo se verá en el
            círculo superior y en el cuadro de portada.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {formConfig.logoUrl && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleRemoveLogo()}
              className="px-4 py-2 rounded-xl bg-[#b91c1c]/20 text-red-300 text-xs font-bold cursor-pointer"
            >
              Quitar logo
            </button>
          )}
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void onSaveSection("Logo")}
            className="button button-small"
          >
            Guardar Logo
          </button>
        </div>
      </div>

      {/* VISTA ACTUAL (CÍRCULO + PORTADA) */}
      <div className="grid md:grid-cols-[auto_1fr] gap-6 items-center">
        <div className="flex items-center gap-4">
          <div className="grid gap-1.5 justify-items-center">
            <div className="w-20 h-20 rounded-full overflow-hidden border border-[#d4af37]/60 bg-[#0a0a0a] grid place-items-center">
              {formConfig.logoUrl ? (
                <img
                  src={formConfig.logoUrl}
                  alt={formConfig.brandName}
                  className="w-full h-full object-contain object-center"
                />
              ) : (
                <span className="text-[10px] font-bold text-[#d4af37] text-center px-1">
                  Sin logo
                </span>
              )}
            </div>
            <span className="text-[10px] text-[#a3a3a3]">Navbar (círculo)</span>
          </div>

          <div className="grid gap-1.5 justify-items-center">
            <div className="w-20 h-20 rounded-2xl overflow-hidden border border-[#d4af37]/40 bg-[#0a0a0a] grid place-items-center">
              {formConfig.logoUrl ? (
                <img
                  src={formConfig.logoUrl}
                  alt={formConfig.brandName}
                  className="w-full h-full object-contain object-center"
                />
              ) : (
                <span className="text-[10px] font-bold text-[#d4af37] text-center px-1">
                  Sin logo
                </span>
              )}
            </div>
            <span className="text-[10px] text-[#a3a3a3]">Portada (cuadro)</span>
          </div>
        </div>

        <label className="border border-dashed border-[#d4af37]/40 rounded-2xl p-5 bg-[#191919] hover:border-[#d4af37] cursor-pointer flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <p className="font-bold text-[#f5f5f5]">
              {formConfig.logoUrl ? "Cambiar y encuadrar logo" : "Subir imagen del logo"}
            </p>
            <p className="text-[#a3a3a3] mt-0.5">
              PNG, JPG o WebP. Se abrirá el editor para centrarlo antes de guardar.
            </p>
          </div>
          <span className="px-4 py-2 rounded-xl bg-[#b91c1c] text-white font-bold">
            Elegir archivo
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={handleLogoSelect}
            className="hidden"
          />
        </label>
      </div>

      {/* MODAL RECORTADOR TIPO WHATSAPP */}
      {rawImageSrc && loadedImg && (
        <div
          onClick={() => !isBusy && setRawImageSrc(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl bg-[#141414] border border-[#d4af37]/50 shadow-2xl p-6 grid gap-5 text-[#f5f5f5]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold">Encuadrar Logo</h3>
                <p className="text-xs text-[#a3a3a3] mt-0.5">
                  Arrastra la imagen para centrarla y ajusta el zoom.
                </p>
              </div>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setRawImageSrc(null)}
                className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-bold cursor-pointer"
              >
                Cerrar ✕
              </button>
            </div>

            <div className="grid md:grid-cols-[280px_1fr] gap-6 items-center">
              {/* LIENZO INTERACTIVO */}
              <div className="relative w-[280px] h-[280px] mx-auto rounded-2xl overflow-hidden border border-[#d4af37]/60 bg-[#0a0a0a] select-none touch-none">
                <canvas
                  ref={editorCanvasRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className={`w-[280px] h-[280px] block ${
                    isDragging ? "cursor-grabbing" : "cursor-grab"
                  }`}
                />
                {/* Guía circular superpuesta */}
                <div className="pointer-events-none absolute inset-0 rounded-full border-2 border-dashed border-[#d4af37]/80" />
              </div>

              {/* CONTROLES Y VISTA PREVIA DOBLE */}
              <div className="grid gap-4 text-xs">
                <div className="flex items-center justify-around p-3 rounded-2xl bg-[#191919] border border-white/10">
                  <div className="grid gap-1.5 justify-items-center">
                    <canvas
                      ref={circlePreviewRef}
                      className="w-16 h-16 rounded-full border border-[#d4af37]/70 bg-[#0a0a0a]"
                    />
                    <span className="text-[11px] text-[#a3a3a3]">Navbar</span>
                  </div>
                  <div className="grid gap-1.5 justify-items-center">
                    <canvas
                      ref={squarePreviewRef}
                      className="w-16 h-16 rounded-2xl border border-[#d4af37]/40 bg-[#0a0a0a]"
                    />
                    <span className="text-[11px] text-[#a3a3a3]">Portada</span>
                  </div>
                </div>

                <label className="grid gap-1.5 font-bold text-[#c9b38c]">
                  Zoom: {zoom.toFixed(2)}x
                  <input
                    type="range"
                    min={0.6}
                    max={3}
                    step={0.02}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="accent-[#d4af37] cursor-pointer"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFitMode("cover")}
                    className={`px-3 py-2 rounded-xl font-bold border cursor-pointer ${
                      fitMode === "cover"
                        ? "bg-[#b91c1c] text-white border-[#d4af37]"
                        : "bg-[#191919] text-[#a3a3a3] border-white/10"
                    }`}
                  >
                    Rellenar
                  </button>
                  <button
                    type="button"
                    onClick={() => setFitMode("contain")}
                    className={`px-3 py-2 rounded-xl font-bold border cursor-pointer ${
                      fitMode === "contain"
                        ? "bg-[#b91c1c] text-white border-[#d4af37]"
                        : "bg-[#191919] text-[#a3a3a3] border-white/10"
                    }`}
                  >
                    Ajustar completo
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBgMode("dark")}
                    className={`px-3 py-2 rounded-xl font-bold border cursor-pointer ${
                      bgMode === "dark"
                        ? "bg-[#d4af37] text-[#0a0a0a] border-[#d4af37]"
                        : "bg-[#191919] text-[#a3a3a3] border-white/10"
                    }`}
                  >
                    Fondo negro
                  </button>
                  <button
                    type="button"
                    onClick={() => setBgMode("transparent")}
                    className={`px-3 py-2 rounded-xl font-bold border cursor-pointer ${
                      bgMode === "transparent"
                        ? "bg-[#d4af37] text-[#0a0a0a] border-[#d4af37]"
                        : "bg-[#191919] text-[#a3a3a3] border-white/10"
                    }`}
                  >
                    Transparente (PNG)
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleResetCrop}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer"
                >
                  Centrar / Restablecer
                </button>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 pt-4">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setRawImageSrc(null)}
                className="px-4 py-2.5 rounded-xl bg-white/10 text-xs font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleApplyAndSave()}
                className="button button-small"
              >
                {isBusy ? "Guardando..." : "Aplicar y Guardar Logo"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}