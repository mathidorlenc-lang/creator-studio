# Creator Studio 0.8.1 · Validation du 13 décembre 2026

Voir [l’audit avant publication](SECURITY-AUDIT.md), [les versions](../CHANGELOG.md) et [l’intégrité des originaux](SKILLS-08.md).

## Résultats sous Windows x64, Node 24.24.0

| Contrôle | Résultat |
| --- | --- |
| npm test | 33 tests réussis, dont OAuth simulé, rotation, révocation, permissions, rendu Markdown et imports |
| npm run build, build:web, dist | Trois compilations réussies |
| npm run smoke | Deux scénarios réussis puis rejoués dans la version portable extraite |
| tests/browser.mjs | Parcours, sauvegarde, copie, export, changements de langue et téléchargements réussis. Aucun écart signalé par axe sur dix vues, sans certification d’accessibilité |
| tests/course.mjs et links.mjs | Six chapitres et ateliers FR/EN à 320 px. Trois navigations externes interceptées, sans tester les services distants |
| tests/director.mjs | À 1 440, 390 et 320 px, Master Prompt FR/EN, navigation, copie des exemples et proportions natives des deux visuels vérifiées |
| tests/community.mjs | À 1 440, 1 280, 390 et 320 px, liens simulés, partage simulé, annulation et copie réelle contrôlés. Copie groupée de 50 203 caractères après normalisation des fins de ligne |
| tests/static.mjs | Chargement sous /creator-studio/ avec serveur de test, 14 ressources et téléchargement du ZIP contrôlés |
| tests/desktop-phase3.mjs | Transfert Web vers Windows, migration, conservation des originaux, redémarrage, référence manquante et taille réduite |
| scripts/check-package.mjs | Démarrage du portable, isolation du rendu, ZIP individuel et groupé |
| tests/downloads.mjs | Deux téléchargements HTTP locaux conformes aux empreintes publiables |

Le propriétaire a validé le téléphone physique et l’assistant réel avant cette révision. Les contrôles de cette révision sont émulés pour le mobile et simulés pour le fournisseur IA. Aucun appel de génération. L’installateur 0.8.1 a été bloqué par Windows. Les essais sur profils de test n’ont pas utilisé les projets personnels.
