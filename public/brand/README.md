# Logo SBR TRADING

Le texte des SVG est vectorisé : ils s'affichent correctement partout, sans installer de police.

| Fichier | Usage |
| --- | --- |
| `logo-empile-sombre.svg` | Version empilée pour fond noir (logo principal) |
| `logo-empile-clair.svg` | Version empilée pour fond blanc |
| `logo-empile-neon.svg` | Version empilée pour fond vert néon |
| `logo-horizontal-*.svg` | Version en ligne (en-têtes, signatures), mêmes trois fonds |
| `icone.svg` | Icône seule (carré noir, bougie néon) |
| `reseaux-*-1080.png` | Visuels carrés 1080×1080 pour les réseaux sociaux |

Couleurs : noir `#0A0A0A`, blanc `#FFFFFF`, néon `#3DFF85`, gris `#737373` (sur blanc) / `#A3A3A3` (sur noir).
Polices : Inter Tight Extra-gras pour « SBR », Inter Medium pour « TRADING ».

Dans l'app, le logo est le composant `Brand` (`components/layout/brand.tsx`).
Le favicon est géré par Next.js avec `app/icon.svg`, `app/favicon.ico` et `app/apple-icon.png`.
