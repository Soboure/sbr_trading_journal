import type { AccountType } from "@/lib/trade-options";

/** Un compte tel que l'affiche l'interface (données simples, sérialisables). */
export type AccountItem = {
  id: string;
  name: string;
  broker: string;
  type: AccountType;
  currency: string;
  initialBalance: number;
  /** Nombre de trades rattachés (affiché dans l'avertissement de suppression). */
  tradesCount: number;
};
