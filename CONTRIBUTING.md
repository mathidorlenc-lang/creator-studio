# Contribuer à Creator Studio · Contributing

Les propositions en français et en anglais sont bienvenues. Le nom et le logo sont validés. Consultez les licences du code et des contenus. Ne diffusez aucun contenu sans autorisation. [Sécurité](SECURITY.md) · [Droits](content/RIGHTS.md) · [Architecture](docs/TECHNIQUE.md)

## Préparer le poste

Utilisez Node.js 24 et npm depuis la racine du projet. Les dépendances sont verrouillées par package-lock.json. Le premier lancement nécessite Internet pour npm et Electron. Pour Windows x64, prévoyez PowerShell 7 et tar.exe. Sous Linux ou macOS, installez la commande zip pour compiler le site. Les tests Web locaux utilisent Google Chrome.

```powershell
npm ci
npm test
npm run build:web
npm run preview:web
```

Ouvrez http://127.0.0.1:4183/ sur ce poste. Les fichiers proviennent de web-dist. Après modification, relancez la compilation Web et rechargez la page. Pour un changement de version, redémarrez aussi le serveur. Dans un deuxième terminal, exécutez les contrôles ci-dessous. Les tests graphiques utilisent le presse-papiers du système, lancez-les successivement avec des données fictives.

```powershell
npm run test:web
node tests/links.mjs
node tests/course.mjs
node tests/director.mjs
node tests/community.mjs
node tests/static.mjs
```

Pour lancer Electron en développement, exécutez `npm start`. Fermez l’application avant les tests ou la distribution. Sur Windows, vérifiez chaque changement avec les commandes suivantes.

```powershell
npm test
npm run build
npm run smoke
./scripts/check-skills.ps1
./scripts/check-skills.ps1 dist/Creator-Studio-Skills.zip
node tests/desktop-phase3.mjs
```

Le dernier scénario réutilise le projet fictif créé par `npm run test:web` et le répertoire de résultats créé par `npm run smoke`. Aucun compte réel n’est nécessaire.

## Où intervenir

- **Interface** — src/App.tsx et src/system.css. Tester clavier, focus, zoom, affichage étroit et les deux langues.
- **Contenu** — suivre [CONTENT_GUIDE.md](CONTENT_GUIDE.md). Modifier en parallèle content/knowledge/fr et en, par exemple chapters.json, sans changer les identifiants. Mettre à jour content/translations dans les deux langues. Préserver les originaux de content/skills et content/director.
- **Données** — src/schema.ts valide les imports et l’état. Le Web utilise IndexedDB via src/browser.ts. Les fichiers Electron passent par src/main.ts, src/storage.ts et src/media.ts. Couvrir les migrations et le redémarrage avec des données fictives.
- **Confidentialité** — garder les jetons dans le processus principal, le pont src/preload.ts limité et toute télémétrie exclue. Les skills sont des documents. Aucune exécution de skill ni génération de média.
- **Liens** — renseigner content/brand.json uniquement pour des destinations confirmées. Voir [WEB.md](docs/WEB.md).

## Distribution Windows

Installer NSIS 3 à son emplacement standard ou définir MAKENSIS avec le chemin absolu de makensis.exe. `npm run dist` reconstruit Electron, prépare le dossier portable et produit l’installateur, le ZIP et SHA256SUMS.txt dans release. Extraire le ZIP entier et utiliser `node scripts/check-package.mjs chemin/vers/portable/electron.exe` pour contrôler un paquet avec un profil temporaire. Ces fichiers ne sont pas signés. Respecter les protections du système.

## Proposer une modification

Cherchez un doublon dans Issues. Décrivez une anomalie avec le modèle bug ou une idée avec enhancement. Pour une faille, suivez SECURITY.md en privé. Créez une branche dédiée dans votre fork, limitez les changements au sujet, ajoutez une régression automatisée si possible et vérifiez le diff. Ouvrez une pull request en indiquant le besoin, la solution, les tests et les limites. Utilisez uniquement des captures anonymisées et autorisées. Excluez profils, exports, journaux, fichiers .env, builds et identifiants.

## English quick start

Check existing issues, fork and create a topic branch. Use Node 24, npm and Windows x64 for full verification. Install Chrome for web checks and NSIS 3 for Windows packaging. The build uses tar.exe on Windows or zip elsewhere. Run the command blocks above in order. Keep the preview server running in a separate terminal. UI tests overwrite the system clipboard. Run `npm start` for Electron and `npm run dist` for an unsigned local build.

Keep educational changes paired in content/knowledge/fr and content/knowledge/en and translate both interface dictionaries. Keep IDs stable. Never execute skill files, generate media, add tracking or expose credentials to the renderer. Submit one focused pull request with reproduction steps, tests, limitations and sanitized screenshots where helpful. Use synthetic data. Report vulnerabilities privately as described in SECURITY.md.
