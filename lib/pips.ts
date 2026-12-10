/**
 * Calcul des pips (distance de prix exprimée dans l'unité du marché).
 *
 * ⚠️ La taille d'un pip dépend de l'instrument ET du broker. On applique les conventions les plus
 * courantes, ce qui donne une ESTIMATION : le formulaire laisse toujours la valeur modifiable.
 *   - paires en yen (USDJPY, GBPJPY…) : 1 pip = 0,01
 *   - or (XAUUSD)                     : 1 pip = 0,1
 *   - argent (XAGUSD)                 : 1 pip = 0,01
 *   - indices, crypto, indices synthétiques (NAS100, US30, BTCUSD, Volatility…) : 1 pip = 1 point
 *   - autres paires Forex (EURUSD, GBPUSD…) : 1 pip = 0,0001
 *
 * Fonctions pures, sans dépendance : utilisables dans le navigateur comme sur le serveur.
 */
import type { CloseType, Direction } from "@/lib/trade-options";

const INDEX_OR_CRYPTO =
  /(BTC|ETH|LTC|XRP|SOL|NAS|US30|US100|US500|SPX|DJI|NDX|USTEC|DAX|GER\d|DE30|DE40|UK100|FTSE|JP225|NIKKEI|HK50|VOLATILITY|BOOM|CRASH|STEP|JUMP)/;

/** Taille d'un pip pour une paire (en unités de prix). `entryPrice` sert à deviner si le nom est inconnu. */
export function getPipSize(pair: string, entryPrice?: number): number {
  const name = pair.toUpperCase().replace(/[\s/_.-]/g, "");

  if (name.includes("JPY")) return 0.01;
  if (/^(XAU|GOLD)/.test(name)) return 0.1;
  if (/^(XAG|SILVER)/.test(name)) return 0.01;
  if (INDEX_OR_CRYPTO.test(name)) return 1;

  // Nom inconnu : l'ordre de grandeur du prix donne un indice.
  if (entryPrice !== undefined && Number.isFinite(entryPrice)) {
    if (entryPrice >= 500) return 1;
    if (entryPrice >= 20) return 0.01;
  }
  return 0.0001;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Pips entre l'entrée et un prix cible, POSITIFS si le prix est favorable à la direction du trade. */
export function pipsBetween(direction: Direction, entry: number, target: number, pipSize: number): number {
  const distance = direction === "BUY" ? target - entry : entry - target;
  return round1(distance / pipSize);
}

const isPrice = (n: number | undefined): n is number => n !== undefined && Number.isFinite(n) && n > 0;

export type PipInputs = {
  pair: string;
  direction: Direction;
  entryPrice: number | undefined;
  stopLoss: number | undefined;
  takeProfit: number | undefined;
  closeType: CloseType | undefined;
};

/**
 * Le "Résultat (pips)" proposé automatiquement, selon la façon dont le trade s'est terminé :
 *   - TP (ou pas encore choisi) → distance jusqu'au Take Profit (positive)
 *   - SL                         → distance jusqu'au Stop Loss (négative)
 *   - BE                         → 0
 *   - PARTIAL                    → aucune suggestion (le résultat dépend de la sortie réelle)
 * null = il manque une information, on ne propose rien.
 */
export function suggestResultPips(i: PipInputs): number | null {
  if (!isPrice(i.entryPrice)) return null;
  const pip = getPipSize(i.pair, i.entryPrice);

  switch (i.closeType) {
    case "BE":
      return 0;
    case "SL":
      return isPrice(i.stopLoss) ? pipsBetween(i.direction, i.entryPrice, i.stopLoss, pip) : null;
    case "PARTIAL":
      return null;
    default:
      return isPrice(i.takeProfit) ? pipsBetween(i.direction, i.entryPrice, i.takeProfit, pip) : null;
  }
}

/** Distances prévues jusqu'au TP et au SL (affichées en direct sous les prix, avant même la clôture). */
export function describePipDistances(i: PipInputs): { pipSize: number; tpPips: number | null; slPips: number | null } | null {
  if (!isPrice(i.entryPrice)) return null;
  const pipSize = getPipSize(i.pair, i.entryPrice);

  const tpPips = isPrice(i.takeProfit) ? pipsBetween(i.direction, i.entryPrice, i.takeProfit, pipSize) : null;
  const slPips = isPrice(i.stopLoss) ? pipsBetween(i.direction, i.entryPrice, i.stopLoss, pipSize) : null;
  if (tpPips === null && slPips === null) return null;
  return { pipSize, tpPips, slPips };
}
