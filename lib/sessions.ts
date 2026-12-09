/**
 * Sessions de marché Forex : état (ouverte / fermée) et temps restant.
 *
 * Chaque session est définie par ses heures LOCALES dans sa ville. Ainsi l'heure d'été / d'hiver
 * est gérée automatiquement (via les fuseaux IANA) : Londres passe à 07:00-16:00 UTC en été, etc.
 * Ce sont des horaires indicatifs d'ouverture des places financières.
 *
 * Fonctions pures : elles prennent l'heure en paramètre (`nowMs`), ce qui les rend testables.
 */
import type { Session } from "@/lib/trade-options";

type SessionHours = { zone: string; openHour: number; closeHour: number };

export const SESSION_HOURS: Record<Session, SessionHours> = {
  SYDNEY: { zone: "Australia/Sydney", openHour: 8, closeHour: 17 },
  TOKYO: { zone: "Asia/Tokyo", openHour: 9, closeHour: 18 },
  LONDON: { zone: "Europe/London", openHour: 8, closeHour: 17 },
  NEW_YORK: { zone: "America/New_York", openHour: 8, closeHour: 17 },
};

/* ── Outils fuseaux horaires ── */

type ZoneParts = { year: number; month: number; day: number; hour: number; minute: number; second: number };

/** Date et heure "murales" d'un instant dans un fuseau donné. */
function zoneParts(ms: number, zone: string): ZoneParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(new Date(ms));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
    second: get("second"),
  };
}

/** Décalage (en ms) du fuseau par rapport à UTC à cet instant. */
function zoneOffsetMs(ms: number, zone: string): number {
  const p = zoneParts(ms, zone);
  const wallAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return wallAsUtc - Math.floor(ms / 1000) * 1000;
}

/** "Le jour J à HH:MM dans ce fuseau" → instant réel en ms. (Deux passes : gère le changement d'heure.) */
function zonedTimeToMs(year: number, month: number, day: number, hour: number, minute: number, zone: string): number {
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  const first = guess - zoneOffsetMs(guess, zone);
  return guess - zoneOffsetMs(first, zone);
}

/* ── Fermeture du week-end ── */

const NEW_YORK = "America/New_York";

/** Le marché Forex est fermé du vendredi 17:00 au dimanche 17:00 (heure de New York). */
export function getMarketClosure(nowMs: number): { closed: boolean; reopensAt: number | null } {
  const p = zoneParts(nowMs, NEW_YORK);
  const weekday = new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(); // 0 = dimanche … 6 = samedi
  const minutes = p.hour * 60 + p.minute;

  const closed =
    weekday === 6 || (weekday === 5 && minutes >= 17 * 60) || (weekday === 0 && minutes < 17 * 60);
  if (!closed) return { closed: false, reopensAt: null };

  const daysUntilSunday = (7 - weekday) % 7; // vendredi → 2, samedi → 1, dimanche → 0
  return { closed: true, reopensAt: zonedTimeToMs(p.year, p.month, p.day + daysUntilSunday, 17, 0, NEW_YORK) };
}

/* ── Sessions ── */

type Window = { open: number; close: number };

/** Les créneaux d'ouverture d'une session autour de `nowMs` (hier → dans 9 jours), jours ouvrés seulement. */
function sessionWindows(session: Session, nowMs: number): Window[] {
  const { zone, openHour, closeHour } = SESSION_HOURS[session];
  const today = zoneParts(nowMs, zone);
  const windows: Window[] = [];

  for (let offset = -1; offset <= 9; offset++) {
    const date = new Date(Date.UTC(today.year, today.month - 1, today.day + offset));
    const weekday = date.getUTCDay();
    if (weekday === 0 || weekday === 6) continue; // pas de session le week-end (heure locale)

    const y = date.getUTCFullYear();
    const m = date.getUTCMonth() + 1;
    const d = date.getUTCDate();
    let open = zonedTimeToMs(y, m, d, openHour, 0, zone);
    const close = zonedTimeToMs(y, m, d, closeHour, 0, zone);

    // Lundi matin à Sydney : le marché n'a pas encore rouvert (dimanche 17:00 à New York).
    const closure = getMarketClosure(open);
    if (closure.closed && closure.reopensAt !== null) {
      if (closure.reopensAt >= close) continue;
      open = closure.reopensAt;
    }
    windows.push({ open, close });
  }
  return windows;
}

export type SessionStatus = {
  isOpen: boolean;
  /** Ouverture du créneau en cours (si ouverte) ou du prochain créneau (si fermée), en ms. */
  opensAt: number;
  closesAt: number;
  /** Temps restant avant la fermeture (si ouverte) ou l'ouverture (si fermée), en ms. */
  remainingMs: number;
  /** Avancement du créneau en cours, de 0 à 1 (0 si fermée). */
  progress: number;
};

export function getSessionStatus(session: Session, nowMs: number): SessionStatus {
  const windows = sessionWindows(session, nowMs);

  const current = windows.find((w) => w.open <= nowMs && nowMs < w.close);
  if (current) {
    return {
      isOpen: true,
      opensAt: current.open,
      closesAt: current.close,
      remainingMs: current.close - nowMs,
      progress: (nowMs - current.open) / (current.close - current.open),
    };
  }

  const next = windows.find((w) => w.open > nowMs)!;
  return { isOpen: false, opensAt: next.open, closesAt: next.close, remainingMs: next.open - nowMs, progress: 0 };
}

/** 15 123 000 ms → "04:12:03" */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}
