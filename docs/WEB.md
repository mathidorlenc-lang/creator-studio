# Aperçu web et publication

## Aperçu local

Avec Node 24 et npm, lancer npm ci, npm run build:web puis npm run preview:web. Ouvrir http://127.0.0.1:4183/ sur ce poste. Un serveur HTTP local est nécessaire pour charger le catalogue. Le dossier web-dist contient le site prêt à héberger et son index.html. Ne pas ouvrir le fichier directement depuis l’explorateur. Le serveur écoute uniquement l’adresse locale.

Le serveur local peut aussi exposer des fichiers de développement. Le site public utilise les liens de content/brand.json.

## GitHub Pages après accord de publication

1. Vérifier la licence, les droits sur les médias et les fichiers publics. Suivre PUBLICATION.md pour le dépôt et le portable Windows. Exclure les données locales, le dossier captures et les profils de test.
2. Dans Settings → Pages, sélectionner GitHub Actions. Vérifier les permissions Pages et la branche autorisée pour l’environnement github-pages.
3. Dans Actions, sélectionner Publish Pages manually puis Run workflow sur le commit validé. Ce workflow manuel compile le catalogue et ne déploie que web-dist. Aucun déploiement au push.
4. Ouvrir le lien donné par GitHub. Vérifier les ressources, le téléchargement Windows, le transfert d’un petit projet et les liens sociaux sur un vrai téléphone avant d’ajouter le lien à TikTok. Les chemins relatifs fonctionnent dans un sous-dossier. La navigation interne garde l’adresse de la racine.
5. Pour chaque mise à jour, vérifier le diff, les tests et les versions avant de relancer le workflow. Une nouvelle adresse peut isoler les anciennes données du navigateur. Exporter d’abord. Revenir au commit précédemment validé en cas de régression.

[Documentation GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Fonctionnement retenu

Copie manuelle sur le Web. L’assistant intégré est réservé à Windows avec un compte compatible. La démarche de demande d’intégration hébergée a été abandonnée.

Pour la version 0.8.1, le téléchargement Windows pointe exclusivement sur le portable. Le lien du ZIP des skills est également disponible dans le README. Les liens de production sont définis dans content/brand.json.

## Configuration publique

Modifier uniquement [content/brand.json](../content/brand.json) pour les adresses, puis reconstruire les deux cibles. Le résolveur partagé [src/public.ts](../src/public.ts) contrôle les adresses HTTPS. Garder les champs inutilisés vides. Les fichiers d’aperçu locaux restent séparés de la configuration publique.

| Champ | Utilisation |
| --- | --- |
| repository | URL complète du dépôt GitHub. À défaut, seule la construction Web peut utiliser GITHUB_REPOSITORY fourni par Actions. |
| site | Adresse publique canonique, sous-dossier inclus. Aucune chaîne de requête ni fragment. Sans adresse, le partage reste masqué. |
| issues | Base des issues du dépôt. Les liens ciblent bug.md et feature.md. Vérifier que les modèles sont sur la branche par défaut et Issues activé. |
| contribute | Adresse GitHub du guide. Par défaut, CONTRIBUTING.md à la racine de la branche par défaut. |
| discussions | Réservé à une éventuelle ouverture. Aucun bouton supplémentaire. |
| releases | Base GitHub Releases. Comme issues, déduite du dépôt si vide. |
| windows, portable, checksums | Remplacements facultatifs des trois liens calculés pour la version npm. Vérifier les trois fichiers avant activation. |
| releaseReady | Laisser false tant que les binaires correspondants ne sont pas disponibles. Revenir à false au changement de version avant la prochaine diffusion. |

Le partage utilise le panneau du navigateur lorsque disponible. Une annulation laisse le presse-papiers intact. En cas d’indisponibilité, le bouton copie le lien public et affiche une confirmation. Aucun projet ni contenu de conversation ne fait partie de l’adresse. En local, `node tests/community.mjs` simule les destinations en mémoire et ne les ouvre pas.
