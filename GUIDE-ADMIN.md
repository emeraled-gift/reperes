# Guide de l'administration

Ce guide s'adresse à une personne qui n'est pas développeuse. Toutes les
modifications se font dans le navigateur, sur GitHub. Après un enregistrement,
le site se reconstruit au prochain déploiement.

## Règle de base

Ne jamais inventer un numéro de téléphone, une adresse, un horaire ou un
chiffre. Tant qu'une information n'est pas confirmée, laissez exactement :

```
[[À VÉRIFIER]]
```

Le site affiche ce marqueur et ne crée pas de lien téléphonique avec un
placeholder. Le seul numéro codé en dur dans l'interface est **911** ; les
numéros des fiches viennent de `ressources.yaml`, avec leur source.

## 1. Modifier ou ajouter une ressource

Fichier : `src/content/ressources.yaml`

1. Ouvrez le fichier sur GitHub.
2. Cliquez sur le crayon (**Edit**).
3. Chaque ressource commence par `- id:`. Ne changez pas l'`id`.
4. Modifiez uniquement le texte entre guillemets.
5. Pour ajouter une ressource, copiez un bloc complet et donnez-lui un nouvel
   `id` (lettres minuscules, chiffres, tirets).
6. En bas, cliquez sur **Commit changes**.

Champs importants :

| Champ | Quoi écrire |
| --- | --- |
| `nom` | Le nom exact du service |
| `description_courte` | Une phrase simple, sans sigle |
| `tel` | Le numéro tel qu'il doit être composé |
| `lien` | Facultatif : une adresse `https://...` ou rien |
| `horaires.de` / `horaires.a` | Heure sur 24 h, ex. `13:30` |
| `horaires.jours` | 1 = lundi … 7 = dimanche |
| `horaires.h24` | `true` pour un service toujours ouvert (remplace `jours`/`de`/`a`) |
| `cout` | Facultatif : `gratuit` seulement si une page officielle l'énonce ; sinon omettre |
| `source_cout` | Adresse `https://` qui énonce le coût, quand `cout` est présent |
| `verifie_le` | Date `AAAA-MM-JJ` de la vérification |
| `verifie_par` | `appel` (quelqu'un a téléphoné) ou `source-officielle` |
| `source` | Adresse `https://` lue, si `verifie_par` vaut `source-officielle` |
| `langues` | Facultatif : `fr`, `en`, `es`, etc. ; omettre = aucune ligne |

Catégories permises : `urgence`, `hebergement`, `droits`, `violence`, `sante`,
`immigration`, `alimentation`.

Les champs en `_en` sont facultatifs. Sans eux, la page anglaise affiche le
français.

## 2. Ajouter une langue à une ressource

Toujours dans `ressources.yaml`, trouvez `langues` et ajoutez le code :

```yaml
langues: ["fr", "en", "es"]
```

Codes courants : `fr`, `en`, `es`, `ar`, `zh`, `vi`, `ht`. Le site affiche le
nom de la langue.

## 3. Changer les dates du groupe de soutien

Fichier : `src/content/groupe.yaml`

1. Ouvrez le fichier, cliquez sur le crayon.
2. Sous `dates:`, chaque rencontre est un bloc :

```yaml
  - date: "2027-01-15"
    de: "18:00"
    a: "20:00"
```

3. La date s'écrit `AAAA-MM-JJ`, les heures sur 24 h.
4. Copiez un bloc pour ajouter une rencontre.
5. Tant que la date n'est pas confirmée, laissez `[[À VÉRIFIER]]`. Le bouton
   « Ajouter à mon calendrier » reste alors désactivé : aucun faux événement
   n'est créé.

Le fichier `.ics` est fabriqué sur l'appareil de la personne. Aucune donnée
n'est envoyée.

## 4. Remplacer un PDF

Dossier : `public/pdf/`

Les fichiers attendus par les boutons de la boîte à outils :

- `cartes-poche.pdf`
- `grille-referencement.pdf`
- `modeles-consentement.pdf`
- `deroulement-atelier.pdf`

Sur GitHub, ouvrez le dossier, cliquez sur **Add file → Upload files**,
déposez le nouveau PDF, puis **Commit changes**. Gardez exactement le même nom
de fichier pour que les liens continuent de fonctionner.

Si vous modifiez le contenu de l'atelier, de la grille ou des modèles, les PDF
doivent être régénérés par une personne qui développe :

```bash
npm run preview -- --port 4322
npm run pdf
```

Les pages imprimables restent aussi accessibles sans PDF :
`/print/cartes/`, `/print/grille/`, `/print/consentement/`, `/print/atelier/`.

## 5. Installer sur l'écran d'accueil (option)

L'interface ne propose jamais d'installer Repères. C'est volontaire : une icône
sur l'écran d'accueil est visible par toute personne qui prend le téléphone.

Une intervenante qui le souhaite peut l'ajouter elle-même :

- iPhone / Safari : Partager, puis « Sur l'écran d'accueil ».
- Android / Chrome : menu, puis « Ajouter à l'écran d'accueil ».

Le site reste installable ; c'est simplement l'invitation qui est absente.

## 6. Vérifier avant de publier

1. Cherchez `[[À VÉRIFIER]]` dans le dépôt : il ne doit plus en rester dans les
   fiches que vous publiez.
2. Vérifiez chaque numéro à la source (appel ou site officiel).
3. Mettez `verifie_le` à la date du jour et `verifie_par` selon la méthode
   réellement utilisée. N'écrivez jamais `appel` si personne n'a appelé.
4. Demandez à une personne de relire les textes en français et en anglais.
5. Faites lancer `npm run check` et `npm run build` par une personne qui
   développe.
6. Suivez [RELEASE.md](RELEASE.md) et la commande `npm run check:release` avant
   toute publication.

## 7. En cas de doute

- Ne publiez pas une information non confirmée.
- Ne promettez pas une place, un délai ou un résultat juridique.
- Le seul numéro d'urgence codé en dur est le 911.
- En cas de danger immédiat, la personne doit appeler le 911.
