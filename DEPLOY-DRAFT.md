# Déploiement de l'aperçu brouillon

**Aucun déploiement n'a été effectué.** `npx wrangler whoami` répond :

```
You are not authenticated. Please run `wrangler login`.
```

Il n'y a donc aucune identité Cloudflare neutre à vérifier. Se connecter avec
le compte personnel de l'opérateur est interdit : son nom, son courriel ou son
domaine personnel ne doivent apparaître ni dans le projet, ni dans le
déploiement.

## Les trois commandes, avec un compte neutre seulement

À exécuter depuis la racine du dépôt, après `npx wrangler login` avec un compte
Cloudflare créé pour l'alias neutre (aucun nom personnel, aucun domaine
personnel dans l'adresse) :

```bash
PUBLIC_DRAFT=true PUBLIC_SITE_URL="https://reperes-apercu.pages.dev" npm run build
npx wrangler pages deploy dist --project-name reperes-apercu
npx wrangler pages project delete reperes-apercu
```

La troisième commande est celle de la suppression, à garder pour la fin
(voir plus bas). Pour vérifier l'identité avant les deux premières :

```bash
npx wrangler whoami
```

Si le courriel affiché contient un nom, un prénom ou un domaine personnel :
**arrêter**. Ne pas déployer avec ce compte.

## Adresse publique attendue

```
https://reperes-apercu.pages.dev
```

Le nom de projet `reperes-apercu` ne contient aucun nom personnel. Si Cloudflare
attribue une adresse différente, la noter ici et régénérer le build avec cette
adresse avant de déployer.

## Ce que le build brouillon contient

- Bandeau « Brouillon — contenu non vérifié. Ne pas publier. »
- Pied de page daté : « Aperçu interne — ne pas diffuser — AAAA-MM-JJ ».
- `X-Robots-Tag: noindex, nofollow` sur toutes les réponses.
- `robots.txt` : `User-agent: *` / `Disallow: /`.
- URL canoniques et QR pointant vers l'adresse ci-dessus.

Ces éléments sont absents d'un build sans `PUBLIC_DRAFT=true`. Ne jamais
déployer ce build comme site public.

## Avertissement : QR et PDF

Un build brouillon régénère `public/qr.svg` avec l'adresse temporaire. Le QR
déployé et les PDF générés depuis ce build l'encodent ; ils doivent être
régénérés avec l'adresse finale avant toute impression ou publication :

```bash
PUBLIC_SITE_URL="https://votre-domaine.example" npm run build
npm run preview -- --port 4322
npm run pdf
```

## Supprimer l'aperçu après 30 jours

Depuis la racine du dépôt, avec le même compte neutre :

```bash
npx wrangler pages project delete reperes-apercu
```

Ou dans le tableau de bord Cloudflare : **Workers & Pages → reperes-apercu →
Settings → Delete project**. Supprimer aussi le compte neutre si l'aperçu ne
sert plus. Un projet Pages supprimé libère son adresse `pages.dev`.

Dernière relecture interne : à consigner ici.

Date de suppression prévue : ____________________
