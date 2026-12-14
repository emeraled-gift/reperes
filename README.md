# Repères — Itinérance cachée, CDN–NDG

Un outil web discret pour les personnes en situation de logement instable à
Côte-des-Neiges–Notre-Dame-de-Grâce, et pour les intervenantes qui les
accompagnent. Aucun compte, aucune base de données, aucun traceur. Il fonctionne
hors ligne après une première visite.

Le projet est un cadeau non sollicité, sous licence MIT. Les textes de contenu
sont en français québécois, avec une version anglaise.

> **État du contenu :** les cinq numéros d'urgence et de référence sont
> sourcés (voir [CONTENT-TODO.md](CONTENT-TODO.md)). Les coordonnées du centre,
> les dates du groupe et quelques textes gardent volontairement le marqueur
> `[[À VÉRIFIER]]`. Rien n'a été inventé.

## Pour qui

1. Une personne en logement instable, sur un téléphone, qui a besoin d'un
   numéro tout de suite, sans se justifier.
2. Une intervenante qui cherche un atelier, une grille de référencement ou des
   modèles de consentement.
3. Une personne qui veut comprendre l'itinérance cachée et savoir comment aider.

## Ce que le site contient

- **Accueil** : la phrase « La rue n'est que la pointe visible. », le motif
  *Champ de fenêtres*, trois portes d'entrée.
- **Auto-repérage** : 8 questions non diagnostiques, une par écran, résultat
  côté client (paragraphe + jusqu'à 3 ressources). Rien n'est enregistré sans
  l'action explicite « Garder ces ressources ».
- **Ressources** : liste filtrable par catégorie, tri des services ouverts selon
  l'heure de l'appareil, téléphone en lien `tel:` plein largeur.
- **Plan de sécurité** : listes de suggestions que la personne coche elle-même,
  stockage local, impression, effacement avec confirmation, expiration
  facultative après 7 jours.
- **Boîte à outils** : atelier de 90 minutes, grille de référencement, modèles
  de consentement, fiches à imprimer, synthèse de recherche sourcée.
- **Groupe de soutien** : dates, lieu, accessibilité, fichier `.ics` créé sur
  l'appareil à partir de `src/content/groupe.yaml`.
- **À propos / confidentialité** : inventaire des données en langage clair,
  effacement de toutes les données `reperes.*`.
- **Sortie rapide** : un marqueur de session, `location.replace('/sortie/')`,
  titre et favicon neutres, double `Échap` en second déclencheur. Un garde de
  129 octets, chargé avant le premier rendu, renvoie à `/sortie/` si le
  navigateur restaure la page (y compris depuis le bfcache). Le marqueur ne
  s'efface que par le lien « Revenir à l'accueil » de la page À propos.
  La page `/sortie/` est une météo neutre, sans lien de retour.
- **Cartes de poche** : deux faces A4, 8 cartes identiques par face, noir et
  blanc, QR généré au build.

## Stack

Versions exactes dans `package.json` :

- Astro 7.5.1 (sortie statique)
- Tailwind CSS 4.3.5, tokens CSS-first dans `src/styles/global.css`
- Aucun framework d'interface : `<input type="checkbox">`, `<dialog>`, `<details>` et onglets radio + CSS
- Petits modules TypeScript natifs (1–2 KB) pour le stockage, le focus et les liens profonds
- Icônes Lucide recopiées localement en SVG (`src/lib/icon-paths.ts`), rendues au build
- Animations CSS seulement, désactivées par `prefers-reduced-motion`
- vite-plugin-pwa 2.0.0 pour le module d'enregistrement ; le service worker de
  production est généré par Workbox après le build (voir `DECISIONS.md`)
- Polices Fraunces et DM Sans auto-hébergées (`public/fonts`), licence OFL

## Lancer le projet

Prérequis : Node.js 22.23.4 ou plus récent, npm 9.6.5 ou plus récent.

```bash
npm install
npm run dev
```

Le serveur de développement affiche l'URL, par défaut
[http://localhost:4321](http://localhost:4321).

## Vérifier

```bash
npm run check          # astro check + contraste WCAG + parité fr/en
npm run build          # build statique + hashes CSP + service worker
```

`npm run build` génère aussi `dist/_headers` avec les empreintes SHA-256 des
petits scripts inline d'Astro. Ne pas éditer `dist/` à la main.

Tests de comportement (le serveur de test applique les vrais en-têtes CSP) :

```bash
npm run build
npm run serve:test                    # http://127.0.0.1:4333
npm run test:e2e                      # 39 vérifications
npm run check:a11y                    # 20 routes, 320 px, langue, h1, landmarks
npm run check:release                 # porte de sortie, à lancer avant publication seulement
npm run check:overflow                # 20 routes, 320 px, débordement horizontal
npm run test:offline                  # service worker, cache, navigation hors ligne
```

Les tests `test:e2e` et `test:offline` utilisent Chrome via CDP. Sur Windows,
Chrome doit être installé au chemin par défaut ou `CHROME_PATH` doit être défini.

La porte de sortie est volontairement séparée de `npm run check` : elle échoue tant
qu'il reste un marqueur ou que `PUBLIC_SITE_URL` n'est pas défini. Voir
[RELEASE.md](RELEASE.md).

Les PDF sont générés à partir des routes d'impression :

```bash
npm run preview -- --port 4322
npm run pdf
```

## Déployer sur Cloudflare Pages (gratuit)

### Par l'interface Cloudflare

1. Pousser le dépôt sur GitHub.
2. Dans Cloudflare, **Workers & Pages → Create → Pages → Connect to Git**.
3. Choisir le dépôt. Réglages :
   - Framework preset : **Astro**
   - Build command : `npm run build`
   - Build output directory : `dist`
   - Variable : `NODE_VERSION=22.23.4`
   - Variable : `PUBLIC_SITE_URL=https://votre-domaine.example` (sans barre
     oblique finale)
4. Déployer. Le plan gratuit suffit : le site est entièrement statique, sans
   Function, sans base de données et sans service payant.

`PUBLIC_SITE_URL` sert aux URL canoniques, aux alternates `fr-CA`/`en-CA` et au
QR des cartes. Sans cette variable, le build reste valide, le QR encode
`https://reperes.example` (domaine réservé) et l'URL visible reste
`[[À VÉRIFIER]]`.

### Avec Wrangler

```bash
npm install
PUBLIC_SITE_URL="https://votre-domaine.example" npm run build
npx wrangler pages deploy dist --project-name reperes
```

### En-têtes de sécurité

`public/_headers` est copié dans `dist/_headers` et appliqué par Cloudflare
Pages. Il contient :

- `connect-src 'none'` sur toutes les pages ;
- `script-src 'self'` + les hashes des scripts inline d'Astro, calculés au build ;
- une exception étroite pour `/sw.js` : le service worker doit lire son propre
  précache. Cette exception ne s'applique qu'au worker, jamais aux pages.

Ne pas ajouter `'unsafe-inline'` à `script-src`, et ne pas retirer l'exception
`/sw.js` sans remplacer le mécanisme de précache.

## Modifier le contenu sans toucher au code

Les fichiers sont prévus pour l'éditeur web de GitHub :

- `src/content/ressources.yaml` — fiches de ressources.
- `src/content/groupe.yaml` — dates, lieu, accessibilité du groupe.
- `src/content/ateliers.yaml` — déroulement de l'atelier de 90 minutes.
- `src/i18n/fr.json` et `src/i18n/en.json` — textes de l'interface.
- `public/pdf/*.pdf` — PDF téléchargeables.

Guide pas à pas : [GUIDE-ADMIN.md](GUIDE-ADMIN.md).
Liste des valeurs à confirmer : [CONTENT-TODO.md](CONTENT-TODO.md).

Toute valeur inconnue doit rester exactement `[[À VÉRIFIER]]`. Le seul numéro
codé en dur dans l'interface est **911** ; les numéros des fiches viennent de
`src/content/ressources.yaml`, avec leur source.

## PWA et hors ligne

- `public/manifest.webmanifest` : nom, `short_name` « Repères », `lang: fr-CA`,
  affichage `standalone`, icônes 192/512 et maskable.
- Le service worker précache les routes, les polices, les PDF et les icônes.
- Une mise à jour disponible affiche un avis explicite ; rien ne se recharge
  automatiquement.
- Aucune invitation à installer n'est affichée : une icône sur l'écran
  d'accueil est visible par toute personne qui prend le téléphone. Une
  intervenante peut ajouter l'outil manuellement depuis le menu du navigateur.
- La page hors ligne est l'application elle-même, pas une page d'erreur.

## Accessibilité et vie privée

- WCAG 2.2 AA visé ; Lighthouse 100 en performance, accessibilité et bonnes
  pratiques sur les cinq pages auditées (mobile).
- `npm run check` échoue si un couple de couleurs descend sous 4,5:1 (texte) ou
  3:1 (frontière fonctionnelle).
- 17 px minimum pour le corps, cible tactile 48 px, mesure de lecture 62ch,
  focus visible 2 px + halo ambre, `prefers-reduced-motion` et
  `prefers-contrast: more` respectés.
- Aucun cookie, aucune analyse d'audience, aucune requête tierce.
  `script-src 'self'`, `connect-src 'none'`.
- Inventaire complet : [PRIVACY.md](PRIVACY.md).

## Licence

MIT — « Repères contributors ». Voir [LICENSE](LICENSE).
Les polices sont sous SIL Open Font License ; le texte de licence est dans
`public/fonts/OFL.txt`.
