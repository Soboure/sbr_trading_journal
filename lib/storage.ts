/**
 * Stockage des captures d'écran — SERVEUR uniquement.
 *
 * Le reste de l'application n'utilise QUE l'objet `screenshotStorage` (interface
 * `ScreenshotStorage`). Deux implémentations, choisies automatiquement :
 *  - Supabase Storage si SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont définies (production) ;
 *  - dossier local public/uploads sinon (développement).
 * Aucune page ni action n'a à savoir laquelle est utilisée.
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

/**
 * Implémentation cloud : Supabase Storage, via son API HTTP (pas de dépendance à installer).
 * Le bucket doit être PUBLIC (les captures s'affichent avec une simple URL).
 * La clé "service role" donne tous les droits : elle ne doit exister QUE côté serveur
 * (jamais de préfixe NEXT_PUBLIC_, jamais dans le navigateur).
 */
/** Message d'erreur renvoyé par Supabase (ex. "Bucket not found", "Invalid Compact JWS"), pour les journaux. */
async function errorDetail(res: Response): Promise<string> {
  try {
    return (await res.text()).slice(0, 300);
  } catch {
    return "";
  }
}

function createSupabaseStorage(baseUrl: string, serviceKey: string, bucket: string): ScreenshotStorage {
  const root = baseUrl.replace(/\/+$/, "");
  const headers = { Authorization: `Bearer ${serviceKey}`, apikey: serviceKey };
  const publicPrefix = `${root}/storage/v1/object/public/${bucket}/`;
  const mime: Record<ScreenshotExt, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

  return {
    async save({ userId, buffer, ext }) {
      const objectPath = `${userId}/${randomBytes(16).toString("hex")}.${ext}`;
      const res = await fetch(`${root}/storage/v1/object/${bucket}/${objectPath}`, {
        method: "POST",
        headers: { ...headers, "Content-Type": mime[ext], "Cache-Control": "max-age=31536000" },
        body: new Uint8Array(buffer),
      });
      if (!res.ok) throw new Error(`Supabase Storage: envoi refusé (${res.status}) ${await errorDetail(res)}`);
      return publicPrefix + objectPath;
    },

    async remove(url) {
      // Sécurité : on ne supprime que ce qui vient de NOTRE bucket (et jamais de "..").
      if (!url.startsWith(publicPrefix)) return;
      const objectPath = decodeURIComponent(url.slice(publicPrefix.length));
      if (objectPath.includes("..")) return;
      const res = await fetch(`${root}/storage/v1/object/${bucket}/${objectPath}`, {
        method: "DELETE",
        headers,
      });
      if (!res.ok && res.status !== 404) {
        throw new Error(`Supabase Storage: suppression refusée (${res.status}) ${await errorDetail(res)}`);
      }
    },
  };
}

function createStorage(): ScreenshotStorage {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) return createSupabaseStorage(url, key, process.env.SUPABASE_BUCKET || "screenshots");
  return createLocalStorage();
}

export const screenshotStorage: ScreenshotStorage = createStorage();
