# Comment modifier les ressources sans être développeur

Ce dossier contient trois fichiers YAML. Ils sont faits pour être modifiés
directement dans l'éditeur web de GitHub, sans installer quoi que ce soit.

- `ressources.yaml` : la liste des ressources (hébergement, droits, violence,
  santé, immigration, alimentation).
- `groupe.yaml` : les dates, le lieu et l'accessibilité du groupe de soutien.
- `ateliers.yaml` : le déroulement de l'atelier de 90 minutes.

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
  lien: "https://..."         # ou [[À VÉRIFIER]]
  horaires:
    jours: [1, 2, 3, 4, 5]    # 1 = lundi, 7 = dimanche
    de: "13:30"               # ou [[À VÉRIFIER]]
    a: "16:30"
  langues: ["fr", "en"]
  cout: "gratuit"             # ou "payant", ou [[À VÉRIFIER]]
  quartier: "Nom du quartier"
  verifie_le: "2026-12-13"    # AAAA-MM-JJ
  notes: "Information utile."
```

Ne jamais inventer un numéro, une adresse, un horaire ou un chiffre. Le seul
numéro autorisé est **911**.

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
- Vérifiez le numéro en appelant le service.
- Mettez `verifie_le` à la date du jour.
- Demandez à une personne qui développe de lancer `npm run check` et
  `npm run build`.

Guide complet, avec la marche à suivre pour les PDF :
[`../../GUIDE-ADMIN.md`](../../GUIDE-ADMIN.md).
