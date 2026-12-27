"use client";

/**
 * Zone d'ajout d'une photo du trade (utilisée deux fois : avant et après) : une grande zone en pointillés, bien visible,
 * où l'on clique pour choisir une image OU où l'on glisse-dépose un fichier.
 *
 * Le composant ne garde pas le fichier lui-même : il le remet au formulaire (`onFileChange`),
 * qui l'enverra au serveur. Les contrôles ici (taille, type) sont un confort : le serveur
 * revérifie tout, y compris le contenu réel du fichier (voir lib/screenshot.ts).
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CameraIcon } from "@/components/ui/icons";
import { checkScreenshotFile, MAX_PICKED_BYTES, SCREENSHOT_ACCEPT } from "@/lib/screenshot";

type Props = {
  title: string;
  /** Une phrase qui explique quelle photo mettre ici. */
  hint: string;
  file: File | null;
  onFileChange: (file: File | null) => void;
  /** URL de l'image déjà enregistrée (modification d'un trade). */
  existingUrl: string | null;
  removeExisting: boolean;
  onRemoveExistingChange: (remove: boolean) => void;
};

const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} Mo` : `${Math.max(1, Math.round(bytes / 1024))} Ko`;

/** Petit bouton d'action sous l'aperçu (un <label> pour "Changer", car il ouvre le sélecteur de fichier). */
const actionClass =
  "inline-flex cursor-pointer items-center rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 transition hover:bg-neutral-50";

export function ScreenshotField({
  title,
  hint,
  file,
  onFileChange,
  existingUrl,
  removeExisting,
  onRemoveExistingChange,
}: Props) {
  const inputId = useId(); // un identifiant unique par zone, sinon les deux ouvriraient le même champ
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const [dragging, setDragging] = useState(false);

  // Aperçu de l'image choisie (l'adresse temporaire est libérée quand on la remplace).
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  /** Valide le fichier puis le transmet au formulaire. */
  function accept(picked: File | undefined) {
    if (!picked) return;
    const problem = checkScreenshotFile(picked, MAX_PICKED_BYTES);
    if (problem) {
      setError(problem);
      return;
    }
    setError(undefined);
    onRemoveExistingChange(false);
    onFileChange(picked);
  }

  function clearFile() {
    setError(undefined);
    onFileChange(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  const shownExisting = existingUrl && !removeExisting && !file ? existingUrl : null;
  const imageSrc = preview ?? shownExisting;

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-semibold text-neutral-900">{title}</p>
        <p className="mt-0.5 text-xs text-neutral-500">{hint}</p>
      </div>

      {/* Le champ fichier est masqué : on clique sur la zone (un <label>) pour l'ouvrir. */}
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={SCREENSHOT_ACCEPT}
        className="sr-only"
        onChange={(e) => {
          accept(e.target.files?.[0]);
          e.target.value = ""; // permet de rechoisir le même fichier
        }}
      />

      {imageSrc ? (
        <div className="space-y-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-3">
          {/* <img> plutôt que next/image : l'image est locale (aperçu) ou ajoutée pendant que le site tourne. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt={file ? `${title} (aperçu)` : `${title} (image actuelle)`}
            className="max-h-72 w-full rounded-xl bg-white object-contain"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="min-w-0 truncate text-xs text-neutral-500">
              {file ? `${file.name} · ${formatSize(file.size)}` : "Image enregistrée"}
            </p>
            <div className="flex gap-2">
              <label htmlFor={inputId} className={actionClass}>
                Changer
              </label>
              <button
                type="button"
                className={`${actionClass} text-red-600`}
                onClick={() => (file ? clearFile() : onRemoveExistingChange(true))}
              >
                Retirer
              </button>
            </div>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            accept(e.dataTransfer.files?.[0]);
          }}
          className={`flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition focus-within:ring-2 focus-within:ring-neutral-400 ${
            dragging ? "border-black bg-neutral-100" : "border-neutral-300 bg-neutral-50 hover:border-black hover:bg-white"
          }`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black text-white">
            <CameraIcon className="h-7 w-7" strokeWidth={1.6} />
          </span>
          <span>
            <span className="block text-base font-semibold text-neutral-900">Ajouter une photo</span>
            <span className="mt-1 block text-sm text-neutral-500">Cliquez pour choisir une image, ou glissez-la ici</span>
          </span>
          <span className="inline-flex items-center rounded-full bg-black px-5 py-2 text-sm font-semibold text-white">
            Choisir une image
          </span>
          <span className="text-xs text-neutral-400">PNG, JPEG ou WebP · 20 Mo maximum</span>
        </label>
      )}

      {removeExisting && !file && existingUrl && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
          L&apos;image actuelle sera supprimée à l&apos;enregistrement.{" "}
          <button type="button" className="font-semibold underline" onClick={() => onRemoveExistingChange(false)}>
            Annuler
          </button>
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
