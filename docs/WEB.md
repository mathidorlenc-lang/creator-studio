# Site web

[Accès public](https://mathidorlenc-lang.github.io/creator-studio/) · [Contribuer](../CONTRIBUTING.md)

Le site statique fonctionne sous un sous-répertoire. Node 24, npm et Chrome permettent de reproduire les contrôles avec `npm ci`, `npm run build:web` et `npm run verify:web`. Pour une visite manuelle, utilisez `npm run preview:web` puis http://127.0.0.1:4183/. Le port doit être libre.

Définissez le dépôt et le site HTTPS dans [brand.json](../content/brand.json). Laissez les remplacements de téléchargement vides pour calculer les URL à partir de la version de package.json. Avec releaseReady à false, les liens Windows publics sont masqués. Les formulaires GitHub nécessitent un compte pour envoyer une contribution.

Le mode externe prépare une demande à copier. Les projets sont enregistrés dans IndexedDB sur l’origine du site. Exportez-les avant un changement de navigateur, d’adresse ou un nettoyage des données. Consultez les [limites de stockage](TECHNIQUE.md) et la [procédure Pages](PUBLICATION.md).
