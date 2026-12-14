# Publier le modèle sur GitHub

Cette page est la seule étape humaine. **Ne l'exécutez jamais avec le compte
GitHub personnel de l'opérateur, ni avec son compte Cloudflare.** Utilisez un
alias neutre et une adresse Proton créée pour cet alias. Aucun nom, prénom,
domaine personnel ou adresse personnelle ne doit apparaître dans le compte, le
dépôt ou les commits.

## 1. Créer le compte neutre

1. Créez une adresse Proton (par exemple `reperes@proton.me`).
2. Créez un compte GitHub avec un alias neutre (par exemple `reperes-contrib`),
   sans nom réel dans le profil.
3. Vérifiez l'adresse courriel du compte.

## 2. Se connecter avec ce compte

```bash
gh auth login
```

Choisir **GitHub.com**, **HTTPS**, puis l'authentification par navigateur.
Vérifier ensuite :

```bash
gh auth status
```

Le compte affiché doit être l'alias neutre, jamais le compte personnel.

## 3. Créer un dépôt vide, d'abord privé

```bash
gh repo create reperes --private --description "Repères — outil web discret"
```

Ne pas initialiser avec un README, une licence ou un `.gitignore` : le dépôt
local les contient déjà.

## 4. Pousser la branche `main`

Le dépôt local utilise déjà `main`. Remplacer `<owner>` par l'alias neutre :

```bash
git remote add origin https://github.com/<owner>/reperes.git
git push -u origin main
```

Si Git demande un mot de passe, utiliser un jeton personnel GitHub, jamais le
mot de passe du compte personnel.

## 5. Marquer le dépôt comme modèle

```bash
gh api -X PATCH /repos/<owner>/reperes -f is_template=true
```

Cette commande active le bouton **Use this template**. Elle n'est pas exécutée
par l'agent.

## 6. Vérifier sur le web, puis rendre public

Ouvrir `https://github.com/<owner>/reperes` et vérifier :

- l'auteur et le committer de chaque commit affichent « Repères
  contributors » ;
- le fichier `LICENSE` affiche exactement
  « Copyright (c) 2026 Repères contributors » ;
- aucun fichier, chemin ou message ne contient de nom personnel ;
- le bouton **Use this template** est visible.

Vérification en ligne de commande :

```bash
git log --format='%an <%ae>' | sort -u
git remote -v
```

La première commande ne doit renvoyer que
`Repères contributors <reperes@users.noreply.github.com>`.

Ensuite seulement, rendre le dépôt public :

```bash
gh repo edit --visibility public --accept-visibility-change-consequences
```

## En cas d'erreur

Si un nom personnel apparaît dans un commit, un fichier ou le profil GitHub :
arrêter, supprimer le dépôt distant, corriger localement, puis recommencer avec
un compte neutre. Ne jamais réutiliser le compte personnel pour « réparer »
l'historique.
