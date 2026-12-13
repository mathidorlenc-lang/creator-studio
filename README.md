<img src="content/logo.svg" width="56" alt="">

# Creator Studio

## [Accéder gratuitement à Creator Studio](https://mathidorlenc-lang.github.io/creator-studio/)

**[Télécharger l'application Windows](https://github.com/mathidorlenc-lang/creator-studio/releases/download/v0.8.1/Creator-Studio-Portable.zip)** · **[Télécharger les trois skills](https://github.com/mathidorlenc-lang/creator-studio/releases/download/v0.8.1/Creator-Studio-Skills.zip)**

Sans installation ni compte GitHub sur le Web. Le ZIP Windows x64 est portable et non signé. Respectez les avertissements de Windows.

### [Open Creator Studio for free](https://mathidorlenc-lang.github.io/creator-studio/)

**[Download the Windows app](https://github.com/mathidorlenc-lang/creator-studio/releases/download/v0.8.1/Creator-Studio-Portable.zip)** · **[Download all three skills](https://github.com/mathidorlenc-lang/creator-studio/releases/download/v0.8.1/Creator-Studio-Skills.zip)**

No installation or GitHub account required on the web. The portable Windows x64 ZIP is unsigned. Respect Windows security warnings.

[English](README.en.md) · [Guide des ressources](CONTENT_GUIDE.md) · [Rapport de validation](docs/VALIDATION.md) · [Audit de sécurité](docs/SECURITY-AUDIT.md)

Créez vos propres histoires en animation 3D. Sur le Web, copiez le Master Prompt sans installation ou explorez les trois skills de scénario, d’image et d’animation. Les deux exemples Prism Glass montrent une fiche de personnage et une scène de famille avec leurs prompts en anglais.

[Master Prompt français](content/director/master-fr.md) · [English Master Prompt](content/director/master-en.md) · [Personnage](content/director/jack.txt) · [Scène](content/director/family.txt)

Le test en conditions réelles de l’assistant Windows 0.8.1 reste prévu. Les [licences définitives](content/RIGHTS.md) remplacent les mentions provisoires du ZIP portable.

**0.8.1 · Crystal Blue** · [Code MIT](LICENSE) · [Skills, prompts et formation CC BY 4.0, visuels réservés](content/RIGHTS.md)

La méthode part de ChatGPT pour écrire, découper et produire les images sur son site. Grok anime et CapCut assemble. ElevenLabs intervient seulement pour les voix à refaire ou la narration. Gemini peut remplacer ChatGPT pour les images, Claude pour les textes. Google Flow peut valoriser des crédits existants et Seedance 2.5 convient aux essais de mouvements complexes selon le budget.

[Diagnostic Windows](docs/WINDOWS-06.md) · [Intégrité des skills](docs/SKILLS-08.md)

![Accueil de Creator Studio](docs/accueil.png)

## Participer

Dans Skills, téléchargez les trois dossiers dans un ZIP ou copiez ensemble les instructions et les références. Les téléchargements individuels restent disponibles.

Depuis le pied de page, vous pouvez attribuer une étoile au dépôt, suggérer une amélioration, signaler un problème en français ou en anglais et partager le site. Aucun suivi d’utilisation. [Guide de contribution](CONTRIBUTING.md) · [Historique](CHANGELOG.md).

## Version web

Les projets, le scénario, les personnages, les ressources et l’assistant externe fonctionnent sans compte. Préparez une demande, copiez le contexte, ouvrez votre assistant et poursuivez sur son site. Le retour de la réponse dans le studio est facultatif. ChatGPT, Claude, Gemini et les autres assistants fonctionnent par échange manuel. Aucun transfert automatique vers ces services depuis le site. Les générations restent à la charge de l’utilisateur selon les conditions de chaque service.

Les données sont enregistrées dans le navigateur. Exportez régulièrement vos projets en JSON avant tout changement de navigateur ou d’appareil. Il n’y a pas de synchronisation automatique. [Aperçu et déploiement statique](docs/WEB.md).

## Lancement sous Windows x64

[Téléchargez la version portable](https://github.com/mathidorlenc-lang/creator-studio/releases/download/v0.8.1/Creator-Studio-Portable.zip). Extrayez **tout** le ZIP, puis ouvrez portable/electron.exe si Windows l’autorise. Conservez les fichiers voisins.

Lors de l’audit 0.8.1, le contrôle d’application Windows a bloqué l’installateur sur le poste de test. La version portable extraite a fonctionné. Ces distributions sont non signées. Windows peut avertir que l’éditeur est inconnu ou bloquer le démarrage. Respectez ce blocage et ne désactivez aucune protection. Vérifiez la provenance et comparez la sortie de `Get-FileHash -Algorithm SHA256 .\Creator-Studio-Portable.zip` au fichier SHA256SUMS.txt publié par le mainteneur. Un hachage ne certifie pas l’identité de l’éditeur.

## Premier essai gratuit

Créez un projet. Ajoutez un personnage et une scène, puis associez-les. Dans Prompts d’images, rédigez un texte et enregistrez une version. Importez une référence et sélectionnez-la sous Résultats importés si elle représente le résultat du prompt. Préparez ensuite les indications de mouvement. Exportez régulièrement le projet depuis la roue dentée du projet.

- **Assistant** — sur Windows, ouvrez une conversation avec un compte éligible, choisissez un projet et une fiche. Vérifiez l’aperçu du contexte. En mode externe, copiez-le vers votre propre assistant, ajoutez les fichiers séparément et conservez des notes locales. Les messages ne sont pas synchronisés avec ChatGPT.
- **Skills** — TikTok Story Director, TikTok Image Prompt Creator et TikTok Animation Director sont consultables, copiables, combinables et téléchargeables avec leurs annexes.
- **Formation gratuite** — six chapitres, du scénario à la publication. « Aller plus loin » déplie un atelier par chapitre. Chaque chapitre ouvre l’assistant avec le contexte déjà choisi. Le guide Bien débuter donne un aperçu et regroupe les questions fréquentes.
- **Styles et prompts** — consultez les deux exemples Prism Glass, copiez un prompt historique ou adaptez-le avec l’assistant. Les prompts personnels restent dans vos projets.

![Guide rapide](docs/guide.png)

L’assistant pédagogique sélectionne localement des ressources selon la leçon et la question. Vérifiez le contexte avant de le partager. Il peut inclure des éléments du projet et de la conversation. La sélection par mots-clés peut manquer des nuances.

## Connexion facultative

Dès la première visite sous Windows ou dans Paramètres → Se connecter avec ChatGPT. L’intégration demande l’autorisation d’utiliser le forfait personnel pour les requêtes compatibles. Aucun secret partagé ni repli vers une API facturée au créateur. Un essai réel a été réalisé lors d’une phase antérieure. Le site Web fonctionne par copie manuelle uniquement. La liste dépend des droits du compte. Le mode externe reste disponible. Consultez [les détails techniques](docs/TECHNIQUE.md) et [les conditions officielles](https://developers.openai.com/siwc/token-sharing-open-source).

## Développement

Sous Windows x64, installer Node.js 24 avec npm et NSIS 3 pour l’installateur. Si NSIS est installé ailleurs, définir la variable MAKENSIS avec le chemin absolu de makensis.exe. Les premiers téléchargements de dépendances nécessitent Internet.

```powershell
npm ci
npm run build
npm test
npm run smoke
npm run build:web
npm run preview:web
```

Pour tester le site avec Chrome, laissez le serveur ouvert et lancez `npm run test:web` puis `node tests/community.mjs` dans un second terminal. Sur Linux ou macOS, la construction du ZIP requiert la commande `zip`. Sous Windows, elle utilise `tar.exe`.

Pour lancer Electron, utiliser npm start. Fermer le logiciel avant de lancer `npm run dist`. Seul le ZIP portable est diffusé pour Windows. Joindre également [les mentions tierces](THIRD_PARTY_NOTICES.txt). Le test graphique remplace le contenu du presse-papiers. Pour tester une distribution déjà extraite, définir STUDIO_PACKAGE avec le chemin absolu de son electron.exe avant npm run smoke.

## Contribuer

[Guide des contenus](CONTENT_GUIDE.md) · [Architecture et données](docs/TECHNIQUE.md) · [Contrôles avant diffusion](docs/PUBLICATION.md) · [Contribution](CONTRIBUTING.md) · [Sécurité](SECURITY.md) · [Versions](CHANGELOG.md)

Pour signaler un problème reproductible, indiquez la version, le système, les étapes et le comportement attendu dans une issue du dépôt. Retirez les données privées. Pour un problème de sécurité, suivez SECURITY.md.
