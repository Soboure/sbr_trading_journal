/**
 * Stockage des captures d'écran — SERVEUR uniquement.
 *
 * Le reste de l'application n'utilise QUE l'objet `screenshotStorage` (interface
 * `ScreenshotStorage`). Pour passer au cloud (S3, Cloudflare R2, Vercel Blob…) il
 * suffira d'écrire un autre objet avec les mêmes deux méthodes et de changer la
 * dernière ligne de ce fichier : aucune page ni action n'aura à changer.
 */
import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { ScreenshotExt } from "@/lib/screenshot";

export interface ScreenshotStorage {
  /** Enregistre une image et renvoie l'URL publique à stocker en base. */
  save(args: { userId: string; buffer: Buffer; ext: ScreenshotExt }): Promise<string>;
  /** Supprime une image à partir de son URL (sans erreur si elle n'existe plus). */
  remove(url: string): Promise<void>;
}

/** Implémentation locale : fichiers dans public/uploads/<userId>/ (développement). */
function createLocalStorage(): ScreenshotStorage {
  const uploadRoot = path.join(process.cwd(), "public", "uploads");

  return {
    async save({ userId, buffer, ext }) {
      const dir = path.join(uploadRoot, userId);
      await mkdir(dir, { recursive: true });
      // Nom aléatoire (128 bits) : on ne garde jamais le nom envoyé par l'utilisateur.
      const filename = `${randomBytes(16).toString("hex")}.${ext}`;
      await writeFile(path.join(dir, filename), buffer);
      return `/uploads/${userId}/${filename}`;
    },

    async remove(url) {
      // Sécurité : on ne supprime que DANS public/uploads (bloque les "../..").
      const target = path.resolve(process.cwd(), "public", `.${url}`);
      if (!target.startsWith(uploadRoot + path.sep)) return;
      try {
        await unlink(target);
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
      }
    },
  };
}

export const screenshotStorage: ScreenshotStorage = createLocalStorage();
