# Distribution

Depuis une copie propre sur Windows x64, utilisez Node 24, npm, Chrome, tar.exe et PowerShell 7. Voir [les contrôles locaux](../CONTRIBUTING.md). Les tests graphiques utilisent le presse-papiers.

1. Alignez la version du paquet, le verrou npm, les README, le [texte de la version](RELEASE.md) et les [liens publics](WEB.md). Vérifiez la liste explicite dans scripts/source-files.txt et les droits des ajouts. Vérifiez la confidentialité des fichiers et des métadonnées Git.
2. Exécutez `npm ci`, `npm audit --audit-level=high`, `npm test`, `npm run stage`, puis `npm run verify:web`. La préparation locale lance TypeScript, compile les deux clients et écrit quatre ZIP avec SHA256SUMS.txt dans release/public/v suivi de la version. Le ZIP Web se sert via HTTP.
3. Vérifiez les empreintes avec Get-FileHash, les licences et les archives des skills. Extrayez le portable dans un dossier vide. Affectez le chemin absolu de portable/electron.exe à STUDIO_PACKAGE puis lancez `npm run smoke`, `node tests/desktop-phase3.mjs` et `node scripts/check-package.mjs "$env:STUDIO_PACKAGE"`. L’installateur expérimental est hors distribution.
4. Après validation, utilisez une branche du dépôt existant et vérifiez le résultat de la CI. Créez la version avec un tag sur le commit validé. Joignez uniquement les quatre ZIP et leur manifeste. Les archives automatiques de GitHub ont leurs propres empreintes. Dans les notes, utilisez des liens absolus pour les README.
5. Contrôlez les téléchargements anonymes avant de lancer manuellement Publish Pages depuis main. Vérifiez le site, ses boutons et les formulaires de contribution. Le workflow de contrôle ne publie rien. En cas de problème, restaurez une version validée avec un commit correctif et un nouveau déploiement, sans déplacer de tag.
