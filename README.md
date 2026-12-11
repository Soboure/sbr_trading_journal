# SBR TRADING — journal de trading Forex

Journal de trading gratuit et multi-utilisateurs (saisie manuelle). Construit étape par étape avec Next.js (App Router), TypeScript, Tailwind, Prisma et Auth.js.

## Démarrer

```bash
npm install                 # installe aussi le client Prisma (postinstall)
cp .env.example .env        # puis remplir .env (voir ci-dessous)
npx auth secret             # génère AUTH_SECRET dans .env.local
npm run db:migrate          # crée la base SQLite (prisma/dev.db)
npm run dev                 # http://localhost:3000
```

## Variables d'environnement

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | Adresse de la base (SQLite en local) |
| `AUTH_SECRET` | Clé qui signe les sessions (`npx auth secret`) |
| `DONATION_URL` | *(facultatif)* lien de paiement SasPay pour les dons, en `https://`. Utilisé par le bouton de la page `/don`. Vide = « Les dons seront bientôt disponibles » |

## Commandes utiles

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Lance le site en développement |
| `npm run lint` | Vérifie le style du code (ESLint) |
| `npm run typecheck` | Vérifie les types TypeScript |
| `npm run db:migrate` | Applique les changements de `schema.prisma` à la base |
| `npm run db:studio` | Ouvre l'interface web pour voir la base |

## Où est quoi ?

```
app/                    Pages et routes (1 dossier = 1 URL)
  (auth)/               Pages publiques : /login, /register + Server Actions (actions.ts)
  (app)/                Zone connectée : /dashboard, /trades, /accounts, /settings/strategies
                        (layout protégé ; chaque dossier a son actions.ts = Server Actions)
  api/auth/[...nextauth]/  Routes techniques d'Auth.js
  page.tsx              Page d'accueil publique "/"
components/
  ui/                   Briques réutilisables (Button, Card, Badge, Field, EmptyState…)
  layout/               Éléments de structure (navigation du bas)
  auth/                 Formulaires de connexion / inscription
  trades/               Composants liés aux trades (carte, formulaire)
  accounts/, strategies/  Listes et formulaires de gestion (Client Components)
  guide/                Contenu de la page publique « Comment ça marche »
  landing/              Sections de la page d'accueil
lib/
  prisma.ts             Client Prisma unique
  session.ts            requireUserId() : à appeler dans chaque page / action protégée
  trade-options.ts      Listes de valeurs et libellés français (émotions, sessions…)
  queries/              Lectures Prisma réutilisables (filtrées par utilisateur)
  storage.ts            Stockage des captures (local, remplaçable par du cloud)
  trade-metrics.ts      Champs calculés (résultat, R multiple, R:R) et statistiques du dashboard
  trade-breakdowns.ts   Statistiques par catégorie : stratégie, session, paire, émotion, plan respecté
  sessions.ts           Sessions Forex : ouverte / fermée et temps restant (heure d'été gérée)
  dashboard-filters.ts  Filtres du dashboard (compte, période) lus dans l'URL
  trade-filters.ts      Filtres, onglets et pagination de /trades lus dans l'URL
  pips.ts               Taille des pips et calcul automatique du résultat en pips
  donation.ts           Lecture sécurisée du lien de don (DONATION_URL)
  validations/          Schémas Zod (validés côté navigateur ET côté serveur)
prisma/                 schema.prisma + migrations
auth.ts                 Configuration Auth.js (à la racine, comme l'exige la librairie)
```

## Règles du projet

- **Sécurité** : toute page ou Server Action commence par `requireUserId()` et filtre ses requêtes Prisma par `userId`.
- **Server Components par défaut** : on ajoute `"use client"` uniquement pour l'interactivité (formulaires, navigation active, graphiques).
- **Validation** : chaque entrée est revalidée avec Zod côté serveur.
- **Ne jamais commiter** `.env`, `.env.local` ni `prisma/dev.db`.
- `cacheComponents` (cache de Next 16) est volontairement désactivé dans `next.config.ts`.

## Avancement

1. ✅ Initialisation, Tailwind, Prisma
2. ✅ Authentification
3. ✅ Comptes et stratégies (CRUD)
4. ✅ CRUD des trades + upload de captures
5. ✅ Liste des trades : pagination, onglet Trades ouverts, filtres combinables, badges
6. ✅ Dashboard : indicateurs, courbe d'equity, sessions, filtres, P&L par stratégie / session / paire / timeframe, discipline et psychologie
7. ⏳ Page d'accueil et finitions
