# Aurebesh Translator

Convertit visuellement un texte dans l'alphabet Aurebesh de Star Wars, puis permet
de générer et télécharger une image PNG. Le texte reste dans le navigateur : le
site ne nécessite ni serveur applicatif ni base de données.

## Prérequis

- **Node.js 24.22.1 LTS**, version fixée dans `.nvmrc` et `.node-version`.
- **npm 11** ou supérieur. Le gestionnaire utilisé est désormais npm, avec
  `package-lock.json` pour des installations reproductibles.
- Un navigateur moderne (Chrome, Firefox, Edge ou Safari récent).

Avec [nvm](https://github.com/nvm-sh/nvm) déjà installé :

```bash
nvm install
nvm use
npm ci
npm run dev
```

Ouvrir l'adresse affichée par Vite (par défaut `http://localhost:5173`). Les
commandes npm sont identiques sous Linux, macOS et Windows. `npm start` est un
alias du serveur **de développement**, pas un serveur de production.

## Commandes

| Commande | Description |
| --- | --- |
| `npm run dev` | Développement avec rechargement à chaud |
| `npm run build` | Génère le site de production dans `dist/` |
| `npm run prod` | Alias conservé de `npm run build` |
| `npm run preview` | Aperçu local du build, pas un serveur de production |
| `npm run lint` | Vérification du code |
| `npm test` | Tests unitaires et composants, exécutés une fois |
| `npm run test:watch` | Tests en mode interactif |
| `npm run coverage` | Tests avec rapport de couverture |
| `npm run test-api` | Tests du prototype historique de génération de noms |
| `npm run check` | Lint, tests et build de production |
| `npm run test:e2e` | Tests navigateur sur le build de production |

Avant les tests navigateur, installer les navigateurs de test :

```bash
npx playwright install chromium firefox
npm run test:e2e
```

Sur un Linux minimal, utiliser `npx playwright install --with-deps chromium firefox`
(l'installation des bibliothèques système peut demander les droits administrateur).
Les tests couvrent Chrome et Firefox sur ordinateur, ainsi qu'un écran mobile
Chrome : saisie, polices, PNG non vide, téléchargement, texte long et navigation.

## Docker Compose

Installer Docker avec le plugin **Docker Compose** (`docker compose`). Node et npm
ne sont pas nécessaires sur la machine hôte pour ces commandes.

### Développement

```bash
docker compose -f compose.dev.yml up --build
```

Ouvrir **http://localhost:5173**. Le code est monté dans le conteneur : les
modifications sont prises en compte par le rechargement à chaud de Vite.
Les dépendances sont isolées dans le volume Docker `dev_node_modules` et
réinstallées avec `npm ci` à chaque démarrage. Après une modification de
`package.json`/`package-lock.json`, redémarrer le service pour les synchroniser :

```bash
docker compose -f compose.dev.yml restart web
```

Pour exécuter les vérifications dans le conteneur démarré :

```bash
docker compose -f compose.dev.yml exec web npm run check
```

Pour arrêter le service (sans effacer le volume des dépendances) :

```bash
docker compose -f compose.dev.yml down
```

Le port hôte peut être modifié avec la variable `DEV_PORT` (par défaut `5173`).
Le serveur de développement est exposé uniquement sur l'interface locale.

### Production

```bash
docker compose -f compose.prod.yml up -d --build
docker compose -f compose.prod.yml ps
```

Ouvrir **http://localhost:8080**. L'image est construite en plusieurs étapes :
Node compile le site, puis **Nginx sans privilèges root** sert uniquement le
contenu de `dist/`. Il n'y a ni serveur Vite, ni Node, ni code source applicatif
dans l'image finale. Le conteneur fonctionne avec un système de fichiers en
lecture seule et un répertoire temporaire en mémoire. Le point `/healthz`
alimente le contrôle de santé Docker.

```bash
docker compose -f compose.prod.yml logs -f web
docker compose -f compose.prod.yml down
```

Pour publier une nouvelle version, relancer `up -d --build` après mise à jour des
sources. Utiliser `build --pull` puis `up -d` pour actualiser aussi les images de
base. Le port est configurable avec `PROD_PORT` (par défaut `8080`).

Par défaut, le service de production est lui aussi lié à `127.0.0.1`. Pour une
mise en ligne, placer un reverse proxy HTTPS devant `127.0.0.1:8080`. Si le proxy
se trouve dans un autre conteneur ou sur une autre machine, adapter le réseau ou
définir `PROD_BIND_ADDRESS` sur une interface accessible (`0.0.0.0` expose le port
sur toutes les interfaces : prévoir un pare-feu). Le conteneur ne configure pas
de certificat TLS lui-même.

Les variables de ports et d'adresse peuvent être définies dans l'environnement
ou dans un fichier `.env` local, ignoré par Git et exclu des images :

```dotenv
DEV_PORT=5173
PROD_PORT=8080
PROD_BIND_ADDRESS=127.0.0.1
```

Les projets Compose ont des noms distincts : les environnements de développement
et de production peuvent fonctionner simultanément sur leurs ports respectifs.

## Mise en ligne

```bash
npm ci
npm run check
npm run preview
```

**Seul le contenu de `dist/` est à publier**, avec HTTPS, sur un hébergement
statique (GitHub Pages, Netlify, Cloudflare Pages, un serveur Nginx/Apache, etc.).
Ne pas publier les sources, `node_modules/` ou l'ancien répertoire `docs/`.
Node n'est nécessaire que pour construire le site, pas pour le servir ensuite.

Pour un hébergeur avec construction automatique :

- Version de Node : `24.22.1`.
- Installation : `npm ci`.
- Construction : `npm run build`.
- Répertoire de publication : `dist`.
- Aucune variable d'environnement ni connexion MongoDB requise.

Les ressources utilisent des chemins relatifs et les routes sont en fragments
(`/#/about`). Le site fonctionne aussi dans un sous-répertoire, sans règle de
réécriture serveur, et un rechargement de la page About ne produit pas de 404.

### GitHub Pages

1. Dans le dépôt GitHub, ouvrir **Settings → Pages → Source : GitHub Actions**.
2. Pousser les changements dans le dépôt.
3. Dans **Actions**, lancer manuellement **Deploy to GitHub Pages (manual)**
   sur la branche voulue.

Le workflow construit et vérifie l'application avant de publier `dist/`.
**Aucun déploiement automatique n'est déclenché par un simple push.** Le workflow
`Checks` vérifie les pull requests et les pushes sur `main`/`master`.

## Modernisation

- Node 6 → Node 24 LTS ; React 15 → React 19 ; React Router 3 → React Router 8.
- Webpack 1/Babel 6 → Vite 8 ; suppression de `node-sass`, Less et anciens loaders.
- Bootstrap 3 → thème Bootswatch Darkly basé sur Bootstrap 5, sans JavaScript jQuery.
- Polices servies localement : l'import Google Fonts du thème est désactivé.
- html2canvas 1 : API asynchrone, attente de la police Aurebesh et export du texte
  complet, sans dépendre de la hauteur d'un textarea.
- Suppression des dépendances et composants de démonstration du starter inutilisés
  (Redux/DevTools, React Motion, polyfills obsolètes, etc.). L'état du traducteur
  est local à React. Le thème sombre et les polices d'origine sont conservés.
- Mocha/Enzyme → Vitest/Testing Library, avec tests Playwright sur le vrai build.
- Le vieux bundle compilé dans `docs/` est retiré pour éviter sa remise en ligne.

Il s'agit d'une conversion d'alphabet par police de caractères, pas d'une
traduction linguistique. Les caractères disponibles dépendent de la police fournie.

## Prototype historique `api/`

Ce dossier contient un ancien générateur de noms Star Wars, **non utilisé par le
site et non inclus dans son build**. Il est conservé et adapté à Mongoose 9/ESM.
Les fonctions sont désormais asynchrones et retournent leur résultat. Les tests
simulent MongoDB ; ils ne nécessitent pas de base de données.

Pour utiliser ce prototype séparément, prévoir MongoDB et éventuellement la variable
`MONGODB_URI` (par défaut `mongodb://127.0.0.1:27017/aurebesh`). Importer
`reloadDatabase()` depuis `api/src/loadNames.js` pour charger explicitement les
données, puis `loadNames(category, gender)` ou le générateur exporté par défaut
depuis `api/src/generator.js`. Le paramètre `category` est réservé : le jeu de
données ne comporte pas de catégories. Fermer la connexion avec
`await mongoose.disconnect()` à la fin d'un script.

L'import d'un module ne se connecte plus à la base et ne la modifie jamais.
Le chargement des données fait des mises à jour/insertions sans suppression de
collection. Mongoose est une dépendance de développement réservée à ce prototype.

## Avant publication

- Vérifier le rendu et télécharger un PNG sur les navigateurs ciblés, notamment
  Safari si ce navigateur fait partie du périmètre (non couvert par les tests fournis).
- Vérifier les droits de redistribution et d'utilisation web des polices
  historiques, ainsi que les mentions appropriées liées à Star Wars.
- Adapter les liens auteur et les mentions légales à l'hébergement choisi.

## Crédits et licence

Auteur du traducteur : Stephen Kinger. Application initialement basée sur
[le starter de MacKentoch](https://github.com/MacKentoch/react-redux-bootstrap-webpack-starter).
Code sous licence MIT, voir `LICENSE`. Les données historiques ont leur propre
licence dans `api/datas/LICENSE`. Les polices et marques restent soumises à leurs
droits respectifs.
