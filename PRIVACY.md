# Confidentialité / Privacy

## Français

**Repères — Côte-des-Neiges–Notre-Dame-de-Grâce, Montréal**
Dernière mise à jour : 2026-12-13.

### En une phrase

Aucune donnée ne quitte votre appareil. Aucun compte. Aucun traceur. Aucun
cookie. Aucune publicité.

### Est-ce qu'il y a un serveur ?

Non. Repères est un site statique. Il n'y a pas de serveur applicatif, pas de
base de données, pas de formulaire envoyé, pas de courriel, pas de compte et pas
d'outil de mesure d'audience.

Le site est hébergé par un fournisseur statique (par exemple Cloudflare Pages).
Comme tout site web, ce fournisseur peut conserver des journaux techniques
standard (adresse IP, date, URL demandée) pour la sécurité et la disponibilité.
L'application elle-même n'envoie aucune donnée à un service d'analyse, de
publicité ou de suivi.

### Ce qui est stocké sur votre appareil

Trois clés dans le stockage local (`localStorage`) et une clé dans le stockage
de session (`sessionStorage`) de votre navigateur :

| Clé | Contenu | Pourquoi | Quand elle disparaît |
| --- | --- | --- | --- |
| `reperes.safety.v1` | Les identifiants des cases cochées, la préférence d'expiration, la date d'enregistrement et la date d'expiration | Retrouver votre plan de sécurité | Quand vous l'effacez, ou automatiquement après 7 jours si l'option est activée |
| `reperes.resources.v1` | Les identifiants des ressources que vous avez gardées, et la date | Retrouver les ressources choisies | Quand vous les retirez, ou quand vous effacez toutes les données |
| `reperes.install.v1` | `shown`, `dismissed` ou `installed` | Ne pas répéter l'invitation à installer | Quand vous effacez toutes les données |
| `reperes.exited` (sessionStorage) | La date et l'heure de la sortie rapide | Empêcher le retour vers l'application | À la fermeture de l'onglet, ou quand vous utilisez « Revenir à l'accueil » sur la page À propos |

Aucune de ces clés ne contient votre nom, votre courriel, votre adresse, votre
position, vos réponses au repérage ou le contenu de vos conversations.

Le service worker met en cache les fichiers de l'application (pages, polices,
icônes, PDF) pour permettre le fonctionnement hors ligne. Ce cache ne contient
aucune donnée personnelle. Il se vide avec les données du site.

### Le repérage

Les réponses aux huit questions restent dans la mémoire de la page. Elles ne
sont pas envoyées et ne sont pas enregistrées. Elles disparaissent quand vous
fermez l'onglet. Seul un geste explicite — « Garder ces ressources sur mon
appareil » — enregistre les identifiants des ressources proposées, jamais les
réponses.

### Ce que l'application ne fait pas

- Pas de témoins (cookies).
- Pas de compte.
- Pas de géolocalisation.
- Pas de caméra, micro ou lecture du presse-papiers.
- Pas de notification navigateur.
- Pas de requête réseau vers un domaine tiers.
- Pas de police, script, icône ou carte servi par un CDN.

La politique de sécurité du site impose `connect-src 'none'` sur les pages et
`script-src 'self'`. Les seules ressources chargées viennent du site lui-même.
La seule exception est le service worker (`/sw.js`), qui doit lire son propre
précache pour fonctionner hors ligne ; cette exception ne s'applique qu'au
worker.

### Limite de la sortie rapide

La sortie rapide remplace l'entrée courante, inscrit un marqueur de session et
un garde renvoie immédiatement vers `/sortie/` lorsque le navigateur restaure la
page, y compris depuis le cache arrière (bfcache). Elle ne peut pas effacer les
entrées que le navigateur a déjà inscrites dans son historique, ni l'historique
d'un autre onglet. Pour effacer ces traces, utilisez l'historique du navigateur.

### Comment tout effacer

- Page **À propos** : bouton « Effacer mes données » (confirmation).
- Page **Plan de sécurité** : bouton « Effacer maintenant » (confirmation).
- Ou dans les réglages du navigateur : effacer les données du site.

L'effacement est immédiat et ne peut pas être annulé. Effacer les données du
site supprime aussi le service worker et son cache.

### Vos droits

Comme aucune donnée n'est détenue par le projet, il n'y a pas de demande
d'accès à transmettre. Vous gardez le contrôle direct sur les trois clés locales
et pouvez les supprimer à tout moment.

### Nous joindre

Les coordonnées du centre seront ajoutées ici avant la mise en ligne.
`[[À VÉRIFIER]]`

---

## English

**Repères — Côte-des-Neiges–Notre-Dame-de-Grâce, Montréal**
Last updated: 2026-12-13.

### In one sentence

No data leaves your device. No account. No tracker. No cookie. No advertising.

### Is there a server?

No. Repères is a static site. There is no application server, no database, no
submitted form, no email, no account and no audience measurement tool.

The site is hosted by a static provider (for example Cloudflare Pages). Like any
website, that provider may keep standard technical logs (IP address, date,
requested URL) for security and availability. The application itself sends no
data to an analytics, advertising or tracking service.

### What is stored on your device

Three keys in local storage (`localStorage`) and one key in session storage
(`sessionStorage`):

| Key | Content | Why | When it disappears |
| --- | --- | --- | --- |
| `reperes.safety.v1` | Identifiers of checked items, expiry preference, save date and expiry date | To find your safety plan | When you erase it, or automatically after 7 days if the option is on |
| `reperes.resources.v1` | Identifiers of the resources you kept, and the date | To find the resources you chose | When you remove them, or erase all data |
| `reperes.install.v1` | `shown`, `dismissed` or `installed` | To avoid repeating the install invitation | When you erase all data |
| `reperes.exited` (sessionStorage) | Date and time of the quick exit | Prevent returning to the application | When the tab closes, or when you use “Back to home” on the About page |

None of these keys contains your name, email, address, location, check-in
answers or conversations.

The service worker caches application files (pages, fonts, icons, PDFs) so the
site works offline. That cache contains no personal data. It is cleared with the
site's data.

### The check-in

The answers to the eight questions stay in the page's memory. They are not sent
and not stored. They disappear when you close the tab. Only an explicit action —
“Keep these resources on my device” — stores the identifiers of the suggested
resources, never the answers.

### What the application does not do

- No cookies.
- No account.
- No geolocation.
- No camera, microphone or clipboard reading.
- No browser notifications.
- No network request to a third-party domain.
- No font, script, icon or map served by a CDN.

The site's security policy enforces `connect-src 'none'` on pages and
`script-src 'self'`. The only loaded resources come from the site itself. The
single exception is the service worker (`/sw.js`), which must read its own
precache to work offline; that exception applies only to the worker.

### Quick-exit limit

The quick exit replaces the current entry, writes a session marker and a guard
immediately returns to `/sortie/` when the browser restores the page, including
from the back-forward cache (bfcache). It cannot erase entries the browser has
already written to its history, nor another tab's history. To remove those
traces, use the browser's history controls.

### How to erase everything

- **About** page: “Erase my data” button (confirmation).
- **Safety plan** page: “Erase now” button (confirmation).
- Or in browser settings: clear the site's data.

Erasure is immediate and cannot be undone. Clearing the site's data also removes
the service worker and its cache.

### Your rights

Since the project holds no data, there is no access request to send. You keep
direct control over the three local keys and can delete them at any time.

### Contact

The centre's contact details will be added here before launch. `[[À VÉRIFIER]]`
