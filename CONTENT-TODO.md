# Contenu à vérifier

Aucune information de ce dépôt n'invente un numéro, une adresse, un horaire ou
une statistique. Tout ce qui n'est pas confirmé porte le marqueur exact
`[[À VÉRIFIER]]`. Ce fichier est la liste de travail avant une mise en ligne.

Dernière mise à jour : **2026-12-14**.

`911` reste le seul numéro codé en dur dans l'interface. Les cinq numéros de
ressources vivent dans `src/content/ressources.yaml`, chacun avec sa source.

## Ce qui a été vérifié le 2026-12-14

**Aucun appel n'a été effectué ce jour-là.** Les cinq numéros ont été lus sur
des pages officielles. C'est pourquoi chaque fiche porte
`verifie_par: "source-officielle"` et non `"appel"`.

| Fiche | Numéro | Ce que la source confirme | Source consultée |
| --- | --- | --- | --- |
| `urgence-911` | 911 | Le 911 est le numéro d'urgence ; coût non énoncé | `quebec.ca/securite-situations-urgence/urgence-9-1-1` |
| `211-grand-montreal` | 211 | Numéro, 24 h/24, gratuit, interprète 200+ langues | `211qc.ca/a-propos/` |
| `sos-violence-conjugale` | 1 800 363-9010 | Numéro, texto 438 601-1211, 24/7, gratuit, liste de langues | `sosviolenceconjugale.ca/fr` ; `quebec.ca/famille-et-soutien-aux-personnes/violences/violence-conjugale/aide-ressources` |
| `info-sante-811` | 811 | Numéro, options 1 et 2, 24 h, gratuit, territoires exclus | `quebec.ca/sante/trouver-une-ressource/info-sante-811` |
| `suicide-988` | 988 | Numéro, appel ou texto, 24/7/365, anglais et français ; coût non énoncé | `988.ca` ; `canada.ca/en/public-health/news/2023/11/9-8-8-suicide-crisis-helpline.html` |

Détail par fiche :

### `urgence-911`
- [x] `tel` : 911
- [x] `horaires.h24` : vrai (24 h sur 24)
- [x] `cout` omis : aucune page officielle ne l'énonce.
- [x] `verifie_le` / `verifie_par` / `source`
- [x] Les langues du 911 ne sont pas publiées ; la fiche n'affiche pas ce champ.
- [x] `quartier` : « Québec » est le cadre de la page ; le 911 est local.

### `211-grand-montreal`
- [x] `tel` : 211
- [x] `horaires.h24` : vrai
- [x] `cout` : gratuit (« C'est gratuit, multilingue, confidentiel et
      accessible 24 heures sur 24, 7 jours sur 7. »), avec
      `source_cout: 211qc.ca/a-propos/`
- [x] `langues` : français et anglais ; interprète en plus de 200 langues
      (dans `notes`)
- [x] `lien` et `source`
- [x] `verifie_le` / `verifie_par`
- Note : le site se présente comme « 211 — Grand Montréal Gatineau ». La fiche
      garde le nom court « 211 Grand Montréal ».

### `sos-violence-conjugale`
- [x] `tel` : 1 800 363-9010
- [x] `notes` : texto 438 601-1211
- [x] `horaires.h24` : vrai (24/7)
- [x] `langues` : français, anglais, espagnol, arabe, chinois, vietnamien,
      créole haïtien (parmi la liste affichée)
- [x] `cout` : gratuit (« Aide bilingue, gratuite, anonyme et confidentielle »),
      avec `source_cout: quebec.ca/…/violence-conjugale/aide-ressources`
- [x] `lien` et `source`
- [x] `verifie_le` / `verifie_par`

### `info-sante-811`
- [x] `tel` : 811
- [x] `description_courte` : option 1 Info-Santé, option 2 Info-Social
- [x] `horaires.h24` : vrai (« 24 heures par jour, 365 jours par année »)
- [x] `cout` : gratuit (« service de consultation téléphonique gratuit et
      confidentiel »), avec `source_cout: quebec.ca/…/info-sante-811`
- [x] `langues` : français, anglais
- [x] `notes` : toutes les régions sauf Terres-Cries-de-la-Baie-James et
      Nunavik
- [x] `lien` et `source`
- [x] `verifie_le` / `verifie_par`

### `suicide-988`
- [x] `tel` : 988
- [x] `description_courte` : appel ou texto
- [x] `horaires.h24` : vrai (24/7/365)
- [x] `notes` : si la sécurité est en danger, composer le 9-1-1
- [x] `langues` : français, anglais
- [x] `lien` et `source`
- [x] `verifie_le` / `verifie_par`
- [x] `cout` omis : la page Canada.ca ne l'énonce pas.

## Ce qui reste à faire

### Appels à passer
Aucun appel n'est nécessaire pour les cinq fiches ci-dessus. Le 911 et le
9-8-8 n'affichent pas de coût, et les langues du 911 ne sont pas publiées.

### Quatre exemples retirés
Les quatre fiches `exemple-*` sont maintenant dans
`src/content/exemples/ressources.exemple.yaml`. C'est de la documentation :
le fichier n'est jamais chargé par le site et la porte de sortie l'ignore.

### Catégories encore vides
Les catégories `droits`, `immigration` et `alimentation` n'ont aucune
ressource. Leurs filtres ne sont plus affichés : la liste est dérivée des
catégories réellement présentes dans `ressources.yaml`. Ajouter une ressource
vérifiée fera réapparaître son filtre.

## Groupe de soutien (`src/content/groupe.yaml`)

- [ ] `titre` / `titre_en`
- [ ] Première date : `date` (`AAAA-MM-JJ`)
- [ ] Première date : `de` et `a` (heures sur 24 h)
- [ ] `lieu` / `lieu_en`
- [ ] `accessibilite` / `accessibilite_en`
- [ ] `cout`
- [ ] `contact` (comment s'inscrire ou poser une question)
- [ ] `notes` / `notes_en`
- [ ] Ajouter ou retirer des rencontres dans `dates:`
- [ ] Vérifier que le bouton « Ajouter à mon calendrier » produit un vrai
      événement (il reste désactivé tant que la date est un marqueur)

## Textes de l'interface (`src/i18n/fr.json`, `src/i18n/en.json`)

- [ ] `outils.sections.consent.template1.lines[4]` : exceptions légales au
      consentement — à faire valider par le centre (et idéalement par un
      conseiller juridique).
- [ ] `outils.sections.recherche.sourceItem` : ajouter deux sources réelles,
      datées et lisibles. Les deux entrées actuelles sont des marqueurs.
- [ ] `outils.sections.grille.empty` : ce marqueur est utilisé dans la table de
      démonstration de la boîte à outils. Une grille imprimable vierge n'a pas
      besoin de ce texte, mais la version affichée à l'écran doit être revue.
- [ ] `apropos.contactBody` : coordonnées du centre (téléphone, courriel,
      adresse, heures). Ne pas inventer.
- [ ] `print.urlLabel` : adresse du site à imprimer sur les cartes.
- [x] Les trois numéros des cartes autres que 911 : 211, 1 800 363-9010 et 811
      sont maintenant dans `src/pages/print/cartes.astro`. Il n'y a pas de
      cinquième emplacement ; le 9-8-8 n'y figure donc pas.
- [ ] Relire `ateliers.yaml` : le contenu ne contient pas de chiffres inventés,
      mais les noms d'organismes et les références doivent être ajoutés ou
      retirés selon le centre.

## Configuration et mise en ligne

- [ ] `PUBLIC_SITE_URL` : définir l'origine réelle au build (Cloudflare Pages).
      Sans elle, le QR encode `https://reperes.example` (domaine réservé) et
      l'URL visible reste un marqueur.
- [ ] Régénérer `public/qr.svg` après avoir défini `PUBLIC_SITE_URL`
      (`npm run build` le fait).
- [ ] Régénérer les quatre PDF après toute modification de contenu
      (`npm run preview -- --port 4322`, puis `npm run pdf`).
- [ ] Vérifier le nom exact du centre, son logo éventuel et ses coordonnées.
      Le dépôt ne les invente pas.
- [ ] Vérifier les mentions de confidentialité avec le centre.
- [ ] Faire relire les textes français et anglais par une personne du milieu.

## Après vérification

1. `grep -R "À VÉRIFIER" src/content src/i18n` ne doit plus renvoyer que les
   marqueurs volontairement conservés (sources, contact, etc.).
2. `npm run check`
3. `npm run build`
4. `npm run serve:test` puis `npm run test:e2e`, `npm run check:a11y`,
   `npm run test:offline`
5. `PUBLIC_SITE_URL="https://…" npm run check:release` doit passer.
6. Mettre à jour `docs/lighthouse.md` si la mise en page change.
