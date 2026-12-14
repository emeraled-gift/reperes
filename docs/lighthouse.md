# Lighthouse — résultats réels

Audit du **2026-12-13**, Lighthouse **13.8.0**, Chrome headless 159, profil
mobile par défaut (throttling simulé, viewport mobile). Le serveur de test
applique les en-têtes réels de `dist/_headers` (CSP, `connect-src 'none'`,
exception `/sw.js`).

Commande :

```bash
npm run build
npm run serve:test      # http://127.0.0.1:4333
CHROME_PATH="/path/to/chrome" \
  npx lighthouse http://127.0.0.1:4333/ \
  --output=json --output-path=docs/lighthouse-home.json \
  --chrome-flags="--headless=new --no-sandbox --disable-gpu" \
  --only-categories=performance,accessibility,best-practices,seo
```

## Scores

Mesuré sur le build du 2026-12-13, avant la mise à jour du contenu ; la mise en page et le poids JS n'ont pas changé depuis.

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Accueil `/` | 100 | 100 | 100 | 91 | 1,2 s | 0 ms | 0 |
| Auto-repérage `/reperage/` | 100 | 100 | 100 | 91 | 1,4 s | 0 ms | 0 |
| Ressources `/ressources/` | 100 | 100 | 100 | 91 | 1,4 s | 0 ms | 0 |
| Plan de sécurité `/securite/` | 100 | 100 | 100 | 91 | 1,4 s | 0 ms | 0 |
| Boîte à outils `/outils/` | 100 | 100 | 100 | 91 | 1,2 s | 10 ms | 0 |

Les rapports JSON bruts ne sont pas versionnés : ils contiennent l'URL auditée
et des chemins locaux. Les scores ci-dessus sont la trace conservée.

### Pourquoi le SEO est à 91 sous CSP

Le seul point perdu est l'audit `robots-txt`. Lighthouse essaie de lire
`/robots.txt` depuis le contexte de la page ; or la politique impose
`connect-src 'none'`, donc cette lecture est bloquée par le navigateur :

```
Fetch of robots.txt failed: Protocol error: CSP violation
```

Le fichier `robots.txt` est valide et accessible aux crawlers, qui le lisent
hors du contexte CSP d'une page. Le même build servi sans en-têtes CSP obtient
**100** en SEO lors du même audit. La CSP n'a pas été relâchée pour faire
plaisir à l'outil : `connect-src 'none'` est une exigence du produit.

Le build contient un seul script exécutable inline : le garde de sortie de
129 octets qui doit s'exécuter avant le premier rendu. Son SHA-256 est injecté
dans `dist/_headers` par `scripts/build-headers.mjs`; `script-src 'self'` reste
sans `'unsafe-inline'`. Le serveur de test applique le vrai en-tête et aucune
violation CSP n'est observée sur les 20 routes.

## JS initial par route

Mesuré dans Chrome, après chargement des modules (ressources `performance`,
taille gzip des fichiers du build). Le service worker n'est pas compté ici ; il
ajoute son propre cache.

| Route | JS initial | Cible < 12 KB |
| --- | ---: | :---: |
| `/` et `/en/` | 4,5 KB | oui |
| `/reperage/` | 6,2 KB | oui |
| `/ressources/` | 5,0 KB | oui |
| `/groupe/` | 5,3 KB | oui |
| `/sortie/` | 0,1 KB | oui |
| `/securite/` | 5,3 KB | oui |
| `/outils/` | 4,8 KB | oui |
| `/a-propos/` | 5,0 KB | oui |

Toutes les routes sauf `/sortie/` ajoutent le garde de sortie inline de
129 octets (dans le HTML, pas dans les chunks).

Le build ne contient plus aucun chunk React, React DOM, Base UI, Motion ni
Lucide React. Les primitives sont du HTML natif : case à cocher, `<dialog>`,
`<details>` et onglets radio + CSS. Les modules restants ne font que :
persister les cases, restaurer le focus du dialogue, trier les ressources,
générer le `.ics`, révéler le résultat et gérer les liens profonds des fiches.

## PWA et hors ligne

- Service worker actif, 70 fichiers précachés (environ 1,15 MB, PDF inclus).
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
  conformes, 523 chaînes FR/EN avec les mêmes clés et placeholders.
- `npm run check:a11y` : 20 routes, 320 px, un `h1`, un `main`, langue
  `fr-CA`/`en-CA`, aucun contrôle sans nom accessible, aucun cookie, aucune
  requête tierce, aucune violation CSP.
- `npm run check:overflow` : 20/20 routes sans débordement horizontal à 320 px.
- `npm run test:e2e` : 39/39 vérifications, y compris le double `Échap`, les
  trois scénarios de sortie (retour, nouvel onglet, pageshow/bfcache),
  la purge de l'ancienne préférence d'installation,
  l'expiration à 7 jours, l'effacement sélectif, le dialogue natif, les onglets
  et leurs liens profonds.
- PDF rendus en noir et blanc : cartes (2 pages A4, 8 cartes par face), grille
  (1 page), modèles de consentement (1 page), atelier (2 pages).
