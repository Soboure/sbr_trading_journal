/**
 * Allège une image dans le NAVIGATEUR avant l'envoi.
 *
 * Vercel refuse les requêtes de plus de 4,5 Mo, et un trade peut contenir DEUX photos :
 * chacune doit donc rester sous ~1,9 Mo. Une image déjà légère est envoyée telle quelle.
 */
const TARGET_BYTES = 1.9 * 1024 * 1024;

/** Essais successifs : côté le plus long (en pixels) et qualité JPEG. */
const ATTEMPTS = [
  { side: 2560, quality: 0.9 },
  { side: 2048, quality: 0.85 },
  { side: 1600, quality: 0.75 },
];

/** Renvoie une image assez légère, ou lève une erreur si le navigateur n'arrive pas à la lire. */
export async function compressImage(file: File): Promise<File> {
  if (file.size <= TARGET_BYTES) return file;

  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();

    for (const { side, quality } of ATTEMPTS) {
      const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);

      const ctx = canvas.getContext("2d");
      if (!ctx) break;
      ctx.fillStyle = "#fff"; // le JPEG n'a pas de transparence
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
      if (blob && blob.size <= TARGET_BYTES) return new File([blob], "photo.jpg", { type: "image/jpeg" });
    }
    throw new Error("Image trop lourde");
  } finally {
    URL.revokeObjectURL(url);
  }
}
