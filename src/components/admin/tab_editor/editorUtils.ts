import { AnimalKind, IconName } from "../../../types/project";

export const ICON_OPTIONS: { value: IconName; label: string }[] = [
  { value: "heart", label: "Corazón" },
  { value: "book", label: "Libro / Cuento" },
  { value: "puppet", label: "Títeres" },
  { value: "palette", label: "Arte / Pintura" },
  { value: "lotus", label: "Yoga / Calma" },
  { value: "game", label: "Juego" },
  { value: "apple", label: "Colación" },
  { value: "flag", label: "Bandera / Cierre" },
  { value: "shield", label: "Escudo / Prevención" },
  { value: "spark", label: "Estrella / Amabilidad" },
  { value: "check", label: "Check / Respeto" },
  { value: "users", label: "Grupo / Solidaridad" },
];

export const ANIMAL_KIND_OPTIONS: { value: AnimalKind; label: string }[] = [
  { value: "picaflor", label: "Picaflor" },
  { value: "zorzal", label: "Zorzal" },
  { value: "mirlo", label: "Mirlo" },
  { value: "tenca", label: "Tenca" },
  { value: "condor", label: "Cóndor" },
  { value: "halcon", label: "Halcón" },
  { value: "puma", label: "Puma" },
  { value: "zorro", label: "Zorro" },
  { value: "vizcacha", label: "Vizcacha" },
  { value: "cururo", label: "Cururo" },
  { value: "degu", label: "Degú" },
  { value: "culebra", label: "Culebra" },
  { value: "libelula", label: "Libélula" },
  { value: "mariposa", label: "Mariposa" },
  { value: "gallo", label: "Gallo" },
];

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error(`No se pudo leer ${file.name}`));
      }
    };
    reader.onerror = () => reject(new Error(`Error al leer ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export function compressImageFile(file: File, maxSize = 600, quality = 0.82): Promise<string> {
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