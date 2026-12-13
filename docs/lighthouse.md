# Lighthouse — résultats réels

Audit du **2026-12-13**, Lighthouse **13.8.0**, Chrome headless 159, profil
mobile par défaut (throttling simulé, viewport mobile). Le serveur de test
applique les en-têtes réels de `dist/_headers` (CSP, `connect-src 'none'`,
exception `/sw.js`).

Commande :

```bash
npm run build
npm run serve:test      # http://127.0.0.1:4333
CHROME_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe" \
  npx lighthouse http://127.0.0.1:4333/ \
  --output=json --output-path=docs/lighthouse-home.json \
  --chrome-flags="--headless=new --no-sandbox --disable-gpu" \
  --only-categories=performance,accessibility,best-practices,seo
```

## Scores

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Accueil `/` | 100 | 100 | 100 | 91 | 1,1 s | 0 ms | 0 |
| Auto-repérage `/reperage/` | 100 | 100 | 100 | 91 | 1,4 s | 0 ms | 0 |
| Ressources `/ressources/` | 100 | 100 | 100 | 91 | 1,4 s | 60 ms | 0 |
| Plan de sécurité `/securite/` | 100 | 100 | 100 | 91 | 1,4 s | 20 ms | 0 |
| Boîte à outils `/outils/` | 100 | 100 | 100 | 91 | 1,2 s | 0 ms | 0 |

Rapports JSON : `docs/lighthouse-*.json`.

### Pourquoi le SEO est à 91 sous CSP

Le seul point perdu est l'audit `robots-txt`. Lighthouse essaie de lire
`/robots.txt` depuis le contexte de la page ; or la politique impose
`connect-src 'none'`, donc cette lecture est bloquée par le navigateur :

```
Fetch of robots.txt failed: Protocol error: CSP violation
```

Le fichier `robots.txt` est valide et accessible aux crawlers, qui le lisent
hors du contexte CSP d'une page. Le même build servi sans en-têtes CSP obtient
**100** en SEO (`docs/lighthouse-home-no-csp.json`). La CSP n'a pas été
relâchée pour faire plaisir à l'outil : `connect-src 'none'` est une exigence
du produit.

## JS initial par route

Mesuré dans Chrome, après chargement des modules (ressources `performance`,
taille gzip des fichiers du build). Le service worker n'est pas compté ici ; il
ajoute son propre cache.

| Route | JS initial | Cible < 60 KB |
| --- | ---: | :---: |
| `/` et `/en/` | 5,2 KB | oui |
| `/reperage/` | 7,1 KB | oui |
| `/ressources/` | 5,7 KB | oui |
| `/groupe/` | 6,0 KB | oui |
| `/sortie/` | 0,1 KB | oui |
| `/securite/` | 101,1 KB | non |
| `/outils/` | 89,6 KB | non |
| `/a-propos/` | 96,9 KB | non |

Les trois routes au-dessus de 60 KB sont celles qui utilisent React + Base UI
(Checkbox, Dialog, Accordion, Tabs), imposés par la stack. La cible de 60 KB et
cette stack sont incompatibles : React 19 + React DOM pèsent à eux seuls environ
92 KB gzip. Le compromis retenu :

- le chemin critique (accueil, ressources, repérage) reste sous 8 KB ;
- le plan de sécurité est entièrement lisible et imprimable sans JavaScript ;
- les routes Base UI sont des outils pour intervenantes ou des réglages, pas le
  premier écran d'une personne en danger ;
- les audits Lighthouse restent à 100 en performance malgré le poids, grâce au
  rendu statique et à l'hydratation après chargement.

Si la cible de 60 KB devient prioritaire sur la stack, la prochaine étape est de
remplacer la Checkbox Base UI du plan de sécurité par une case native + un petit
module de stockage (environ 5 KB), puis de mesurer à nouveau. Ce choix est
documenté dans `DECISIONS.md`.

## PWA et hors ligne

- Service worker actif, 77 fichiers précachés (environ 1,63 MB, PDF inclus).
- `/`, `/securite/`, `/reperage/`, `/print/cartes/` s'ouvrent hors ligne.
- Les polices auto-hébergées sont dans le précache.
- Aucune erreur console pendant la navigation hors ligne.

Vérifications :

```bash
npm run serve:test
npm run test:offline
```

## Autres contrôles

- `npm run check` : 0 erreur TypeScript/Astro, 38 couples de contraste
  conformes, 530 chaînes FR/EN avec les mêmes clés et placeholders.
- `npm run check:a11y` : 20 routes, 320 px, un `h1`, un `main`, langue
  `fr-CA`/`en-CA`, aucun contrôle sans nom accessible, aucun cookie, aucune
  requête tierce.
- `npm run check:overflow` : 20/20 routes sans débordement horizontal à 320 px.
- `npm run test:e2e` : 28/28 vérifications, y compris le double `Échap`, le
  retour arrière, l'expiration à 7 jours, l'effacement sélectif et le dialogue.
- PDF rendus en noir et blanc : cartes (2 pages A4, 8 cartes par face), grille
  (1 page), modèles de consentement (1 page), atelier (2 pages).
