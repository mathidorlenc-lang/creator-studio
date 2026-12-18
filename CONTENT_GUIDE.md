# Ressources de Creator Studio

L’interface lit les dictionnaires et les visites dans `content/translations`. Les éditions `content/knowledge/fr` et `content/knowledge/en` contiennent les instructions permanentes, la formation, le guide destiné à l’assistant, les fiches outils, la FAQ et les prompts. Conserver les identifiants entre langues et versions pour les favoris, la progression et les discussions. Lors d’une modification du guide, mettre aussi à jour studio.json. Les exemples techniques restent en anglais, les répliques françaises sont conservées.

Le fichier chapters.json définit les six chapitres publics et le guide. Les modules 1 à 10 et les exemples de prompts sont conservés dans la base documentaire interne. Le catalogue résout img2 vers content/director/jack.txt. Le second exemple utilise family.txt. Les données de progression antérieures sont conservées sans attribuer automatiquement la validation d’un chapitre. La sélection dans `src/context.ts` privilégie la ressource ouverte puis les règles lexicales et les titres, avec un maximum de six fiches. Les échanges récents et les éléments du projet choisi complètent ce contexte. Les sources sont consignées dans `content/sources.json`. Vérifier manuellement chaque adresse, le type et la date après une modification d’offre ou de documentation. Les fiches outils utilisent l’index de cette liste. Aucun rafraîchissement automatique.

## Skills

Garder dans cet ordre Story Director, Image Prompt Creator et Animation Director. Conserver les 21 fichiers originaux et leurs ZIP de distribution avec RIGHTS.md à la racine dans `content/skills`. Vérifier les chemins, extensions, tailles, contenus privés et scripts avant remplacement. Les fichiers texte sont consultés comme données. Les SVG et YAML ne sont jamais exécutés. La copie étendue inclut les références Markdown. Le téléchargement restitue le ZIP entier.

La consigne supérieure limite le studio au texte. Les demandes de création de médias deviennent des prompts à utiliser à l’extérieur. Les renvois à des fichiers supposent que les références soient disponibles ou jointes. Le skill d’animation demande des clips verticaux de 6, 10 ou 15 secondes en 720p. Ces choix de travail dépendent de l’outil et diffèrent de la cible d’export 1080 × 1920. Les exemples pédagogiques abrégés ne constituent pas des livrables certifiés par ces trois skills.

## Illustrations

Consulter [les droits](content/RIGHTS.md). Utiliser des copies WebP sans EXIF ou XMP, avec un texte alternatif dans les deux dictionnaires. Les images 1 à 4 et 7 à 10 servent à étudier les expressions, les plans et les raccords. Les deux PNG jack et family sont associés aux prompts fournis par le créateur. Les modèles et fichiers de développement ne constituent pas des ressources éditoriales.

Après modification, lancer npm test, npm run build et npm run build:web. Refaire le paquet Windows avec npm run dist.

## Chapitres et Master Prompt

Conserver body et advanced dans chaque chapitre FR et EN. La section avancée est fermée à l’ouverture. Garder les identifiants des chapitres inchangés. Les outils et les textes courts de tour-fr et tour-en suivent l’ordre ChatGPT, Grok, ElevenLabs, CapCut, Gemini, Claude, Flow, Seedance. Les quatre derniers sont des alternatives. Dans les deux modes, chaque skill sélectionné comprend toutes les références Markdown. Vérifier les fichiers avec PowerShell 7 et scripts/audit-skills.ps1 en indiquant le dossier des originaux via -Originals si nécessaire.

Les deux fichiers master-fr.md et master-en.md de content/director sont consultés, copiés et téléchargés tels quels. Ils restent distincts des instructions de l’assistant. Les empreintes de contrôle se trouvent dans tests/director.test.mts. Préserver les retours à la ligne lors d’une modification éditoriale autorisée.

## Communauté et téléchargements

Les textes de communauté et les actions groupées se modifient dans content/translations/fr.json et en.json. Les liens se règlent dans [brand.json](content/brand.json) selon [la procédure de publication](docs/WEB.md).

La compilation assemble les 21 fichiers depuis les répertoires originaux dans l’ordre de content/skills/index.json. Conserver leurs noms et leurs octets. Vérifier les deux archives sous PowerShell 7 après compilation avec `./scripts/check-skills.ps1` et `./scripts/check-skills.ps1 dist/Creator-Studio-Skills.zip`. Les copies incluent les annexes Markdown. Les icônes et les fichiers YAML restent dans le ZIP.
