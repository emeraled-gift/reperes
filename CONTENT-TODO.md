# Contenu à vérifier

Aucune information de ce dépôt n'invente un numéro, une adresse, un horaire ou
une statistique. Tout ce qui n'est pas confirmé porte le marqueur exact
`[[À VÉRIFIER]]`. Ce fichier est la liste de travail avant une mise en ligne.

Le seul numéro codé en dur est **911**.

## Règles

- Vérifier chaque information à la source (appel, site officiel, document du
  centre), puis remplacer le marqueur.
- Ne jamais publier une ressource dont le téléphone ou les horaires restent
  `[[À VÉRIFIER]]` sans le signaler clairement.
- Mettre `verifie_le` à la date de la vérification (`AAAA-MM-JJ`).
- Après les changements : rechercher `[[À VÉRIFIER]]`, régénérer les PDF, lancer
  `npm run check` puis `npm run build`.

## Ressources (`src/content/ressources.yaml`)

Les quatre entrées actuelles sont des exemples. Les remplacer par de vraies
ressources, avec des `id` stables.

### `exemple-urgence` — catégorie `urgence`
- [ ] `nom` / `nom_en`
- [ ] `description_courte` / `description_courte_en`
- [ ] `tel` (aucun lien `tel:` n'est créé tant que le marqueur est présent)
- [ ] `lien` (https seulement) ou laisser `[[À VÉRIFIER]]`
- [ ] `horaires.de` et `horaires.a`
- [ ] `horaires.jours` (1 = lundi … 7 = dimanche)
- [ ] `langues`
- [ ] `cout`
- [ ] `quartier` / `quartier_en`
- [ ] `verifie_le`
- [ ] `notes` / `notes_en`

### `exemple-hebergement` — catégorie `hebergement`
- [ ] `nom` / `nom_en`
- [ ] `description_courte` / `description_courte_en`
- [ ] `tel`
- [ ] `lien`
- [ ] `horaires.de` et `horaires.a`
- [ ] `horaires.jours`
- [ ] `langues`
- [ ] `cout`
- [ ] `quartier` / `quartier_en`
- [ ] `verifie_le`
- [ ] `notes` / `notes_en`

### `exemple-droits` — catégorie `droits`
- [ ] `nom` / `nom_en`
- [ ] `description_courte` / `description_courte_en`
- [ ] `tel`
- [ ] `lien`
- [ ] `horaires.de` et `horaires.a`
- [ ] `horaires.jours`
- [ ] `langues`
- [ ] `cout`
- [ ] `quartier` / `quartier_en`
- [ ] `verifie_le`
- [ ] `notes` / `notes_en`

### `exemple-violence` — catégorie `violence`
- [ ] `nom` / `nom_en`
- [ ] `description_courte` / `description_courte_en`
- [ ] `tel`
- [ ] `lien`
- [ ] `horaires.de` et `horaires.a`
- [ ] `horaires.jours`
- [ ] `langues`
- [ ] `cout`
- [ ] `quartier` / `quartier_en`
- [ ] `verifie_le`
- [ ] `notes` / `notes_en`

### Catégories encore vides
Les filtres `sante`, `immigration` et `alimentation` s'affichent mais n'ont
aucune ressource. Ajouter au moins une ressource vérifiée par catégorie, ou
assumer le message « Aucune ressource dans cette catégorie ».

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
- [ ] Les trois numéros des cartes autres que 911 :
      hébergement, violence, santé. Ils restent `[[À VÉRIFIER]]` dans
      `src/pages/print/cartes.astro` et sur les cartes.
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
