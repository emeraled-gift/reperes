# Mise en ligne de Repères

Cette page est la dernière étape avant de publier. Tant qu'un élément n'est pas
confirmé, le site contient le marqueur `[[À VÉRIFIER]]` et la porte de sortie
`npm run check:release` reste fermée.

## 1. Vérifier les ressources

Pour chaque fiche de `src/content/ressources.yaml` :

- appeler le numéro indiqué ;
- confirmer les horaires, les langues, le coût et le quartier ;
- remplacer chaque `[[À VÉRIFIER]]` par l'information confirmée ;
- mettre `verifie_le` à la date de l'appel (`AAAA-MM-JJ`).

Ne jamais inventer un numéro, une adresse, un horaire ou un chiffre. Le seul
numéro autorisé est **911**.

## 2. Vérifier le groupe de soutien

Dans `src/content/groupe.yaml` :

- confirmer la ou les dates et les heures ;
- confirmer le lieu, l'accessibilité, le coût et le contact ;
- ouvrir `/groupe/` et tester « Ajouter à mon calendrier » avec une vraie date.

## 3. Vérifier les documents imprimables

- Confirmer les trois numéros des cartes autres que le 911.
- Confirmer l'adresse du site imprimée au verso.
- Définir `PUBLIC_SITE_URL` (sans barre oblique finale).
- Régénérer le QR et les PDF :

```bash
PUBLIC_SITE_URL="https://votre-domaine.example" npm run build
npm run preview -- --port 4322
npm run pdf
```

## 4. Responsable des renseignements personnels (Loi 25)

Le centre doit nommer la personne responsable de la protection des
renseignements personnels et l'inscrire dans son registre.

Nom : ________________________________________________

Fonction : ___________________________________________

Moyen de contact : ___________________________________

Vérifier que `PRIVACY.md` et la page `/a-propos/` reflètent bien cette
responsabilité et les coordonnées du centre.

## 5. Relecture humaine

- Une personne francophone native relit tout le français.
- Une personne anglophone native relit tout l'anglais.
- Une personne du milieu vérifie le ton, les formulations et les limites
  (« pas un diagnostic », « pas une thérapie », « on ne promet pas de place »).

## 6. Vérifications techniques

```bash
npm run check
npm run build
npm run serve:test          # http://127.0.0.1:4333
npm run test:e2e
npm run check:a11y
npm run check:overflow
npm run test:offline
```

Les cinq pages auditées doivent rester à 100 en performance, accessibilité et
bonnes pratiques. Le SEO sous CSP est à 91 à cause de l'outil Lighthouse ; le
même build sans CSP obtient 100.

## 7. Porte de sortie

```bash
PUBLIC_SITE_URL="https://votre-domaine.example" npm run check:release
```

Cette commande échoue :

- s'il reste un `[[À VÉRIFIER]]` dans `src/content/` (fichiers de données),
  `src/i18n/` ou les trois numéros des cartes imprimables ;
- si `PUBLIC_SITE_URL` est vide ou vaut encore `https://reperes.example`.

Elle affiche le fichier, la ligne et le champ de chaque problème. Ne pas
déployer tant qu'elle échoue.

## 8. Déployer

```bash
PUBLIC_SITE_URL="https://votre-domaine.example" npm run build
npx wrangler pages deploy dist --project-name reperes
```

Ou, dans Cloudflare Pages : commande `npm run build`, dossier `dist`,
`NODE_VERSION=22.23.4`, variable `PUBLIC_SITE_URL`.

Le fichier `dist/_headers` doit être déployé avec le site : il contient la CSP
et l'exception étroite du service worker. Ne pas relâcher `connect-src 'none'`.

## 9. Après la mise en ligne

- Ouvrir le site sur un téléphone réel et vérifier la sortie rapide.
- Vérifier l'installation manuelle depuis le menu du navigateur (elle n'est
  jamais proposée dans l'interface).
- Vérifier qu'aucune ressource, aucun groupe et aucun contact n'affiche encore
  de marqueur.
- Archiver la date de vérification des ressources dans le registre du centre.

## Mode brouillon (interne seulement)

Pour une relecture interne, on peut construire un brouillon avec un bandeau :

```bash
PUBLIC_DRAFT=true npm run build
```

Le bandeau « Brouillon » est absent des builds sans cette variable. Ne jamais
déployer un build `PUBLIC_DRAFT=true`.
