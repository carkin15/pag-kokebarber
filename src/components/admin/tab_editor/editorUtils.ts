import { IconName } from "../../../types/project";

export const SERVICE_ICON_OPTIONS: { value: IconName; label: string }[] = [
  { value: "scissors", label: "Tijeras (Corte)" },
  { value: "razor", label: "Navaja (Barba)" },
  { value: "crown", label: "Corona (Combo / VIP)" },
  { value: "spark", label: "Estrella (Cejas / Detalle)" },
  { value: "star", label: "Destacado" },
  { value: "check", label: "Clásico" },
  { value: "shield", label: "Tratamiento Capilar" },
];

export function compressImageFile(
  file: File,
  maxSize = 800,
  quality = 0.84
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error(`No se pudo leer ${file.name}`));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/webp", quality));
      };
      img.onerror = () => reject(new Error(`Imagen dañada: ${file.name}`));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error(`Error al leer ${file.name}`));
    reader.readAsDataURL(file);
  });
}