# Comment modifier les ressources sans être développeur

Ce dossier contient trois fichiers YAML. Ils sont faits pour être modifiés
directement dans l'éditeur web de GitHub, sans installer quoi que ce soit.

- `ressources.yaml` : la liste des ressources (hébergement, droits, violence,
  santé, immigration, alimentation).
- `groupe.yaml` : les dates, le lieu et l'accessibilité du groupe de soutien.
- `ateliers.yaml` : le déroulement de l'atelier de 90 minutes.

Le sous-dossier `exemples/` contient `ressources.exemple.yaml`. C'est de la
documentation seulement : ce fichier n'est jamais chargé par le site et n'est
pas lu par la porte de sortie. Ne le modifiez pas pour changer le site.

## Étapes

1. Sur GitHub, ouvrez le fichier.
2. Cliquez sur le crayon (**Edit**).
3. Modifiez seulement le texte entre guillemets. Gardez les guillemets, les
   deux-points et l'indentation.
4. Tant qu'une information n'est pas confirmée, laissez exactement
   `[[À VÉRIFIER]]`. Le site affiche ce marqueur et ne crée pas de faux lien
   téléphonique.
5. Cliquez sur **Commit changes**. Le site se reconstruit au prochain
   déploiement.

## Ressources : les champs

```yaml
- id: exemple-hebergement     # ne pas changer
  nom: "Nom du service"
  nom_en: "Service name"      # facultatif
  categorie: hebergement      # urgence, hebergement, droits, violence,
                              # sante, immigration, alimentation
  description_courte: "Une phrase simple."
  description_courte_en: "One plain sentence."   # facultatif
  tel: "[[À VÉRIFIER]]"       # remplacer par le vrai numéro vérifié
  lien: "https://..."         # facultatif : omettre = aucun lien affiché
  horaires:
    jours: [1, 2, 3, 4, 5]    # 1 = lundi, 7 = dimanche
    de: "13:30"               # ou [[À VÉRIFIER]]
    a: "16:30"
  langues: ["fr", "en"]       # facultatif : omettre = aucune ligne de langues
  cout: "gratuit"             # facultatif : omettre = aucune ligne de coût
  source_cout: "https://..."  # seulement si une page officielle énonce le coût
  quartier: "Nom du quartier"
  verifie_le: "2026-12-14"    # AAAA-MM-JJ : date de la vérification
  verifie_par: "source-officielle"   # ou "appel"
  source: "https://..."       # obligatoire avec "source-officielle"
  notes: "Information utile."
```

### Toujours ouvert

Pour un service offert 24 heures sur 24, n'inventez pas une plage `de`/`a` qui
traverse minuit. Écrivez seulement :

```yaml
  horaires:
    h24: true
```

La fiche affiche « Tous les jours » et « 24 h », et le tri « ouvert
maintenant » le considère toujours ouvert.

### Coût

N'écrivez « gratuit » que si une page officielle l'énonce, et ajoutez alors
`source_cout` avec cette adresse. Sinon, omettez `cout` : la fiche n'affiche
aucune ligne de coût. Ne jamais inventer un coût pour remplir la fiche.

### Langues

`langues` peut être omis : la fiche n'affiche alors aucune ligne de langues.
C'est le cas du 911, dont les langues ne sont pas publiées.

### Numéro vérifié par téléphone ou par site officiel

`verifie_par` décrit comment le numéro a été confirmé :

- `"appel"` : une personne a téléphoné. La fiche affiche
  « Vérifié par appel le {date} ».
- `"source-officielle"` : le numéro a été lu sur un site officiel. La fiche
  affiche « Numéro officiel — source consultée le {date} ».

Avec `source-officielle`, `source` doit contenir l'adresse **https://** lue.
N'écrivez jamais `appel` si personne n'a appelé.

Ne jamais inventer un numéro, une adresse, un horaire ou un chiffre. `911`
reste le seul numéro codé en dur dans l'interface ; les autres numéros vivent
dans `ressources.yaml` avec leur source.

## Pour ajouter une langue à une ressource

Dans `langues`, ajoutez le code :

```yaml
langues: ["fr", "en", "es"]
```

Codes courants : `fr`, `en`, `es`, `ar`, `zh`, `vi`, `ht`.

## Groupe de soutien

```yaml
dates:
  - date: "2027-01-15"
    de: "18:00"
    a: "20:00"
```

Le bouton « Ajouter à mon calendrier » reste désactivé tant que la date est
`[[À VÉRIFIER]]`. C'est volontaire : aucun faux événement n'est créé.

## Après la modification

- Relisez les textes français et anglais.
- Vérifiez le numéro à la source, puis mettez `verifie_le` à la date du jour.
- Dites si la vérification s'est faite par appel ou sur un site officiel
  (`verifie_par`).
- Demandez à une personne qui développe de lancer `npm run check` et
  `npm run build`.

Guide complet, avec la marche à suivre pour les PDF :
[`../../GUIDE-ADMIN.md`](../../GUIDE-ADMIN.md).
