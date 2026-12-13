# Architecture et limites de la préversion

## Plateformes partagées

Le point d’entrée React, les traductions, le système graphique dans src/system.css, les schémas Zod et la composition des instructions sont communs. Electron expose le pont limité de preload.ts. Dans le navigateur, browser.ts implémente stockage, presse-papiers, transfert et ouverture de liens. La compilation web ne charge ni auth.ts ni le SDK OpenAI. Elle lit catalog.json sur le même site et charge les médias éditoriaux à la demande. Les trois skills sont lus depuis les mêmes fichiers au démarrage desktop et à la compilation web. Aucun serveur de compte.

Le navigateur utilise une transaction IndexedDB par sauvegarde et un numéro de révision qui empêche deux onglets d’écraser silencieusement les modifications. Fermer les onglets obsolètes après export. Les images y restent en URI de données. Le quota dépend du navigateur. Si IndexedDB est inaccessible, le mode temporaire signale qu’il faut exporter avant de quitter. Une page déjà chargée fonctionne sans connexion pour les données locales. La réouverture hors ligne du site et la disponibilité des médias non chargés ne sont pas garanties.

## Processus

Vite compile React et les traductions. esbuild regroupe le processus principal et le preload. Electron charge uniquement le fichier local compilé. Le rendu isolé et sandboxé ne reçoit que les méthodes de src/preload.ts. La CSP interdit le réseau direct et le HTML brut des articles n’est pas évalué. Le processus principal vérifie le cadre appelant et valide les structures avec Zod. Les liens HTTPS autorisés ouvrent le navigateur système. Les images de Markdown sont locales. Aucun outil d’exécution ou de création de médias n’est fourni au modèle.

Le moteur officiel reste intact dans le paquet portable. Le script scripts/portable.mjs prépare app.asar avec @electron/asar et un manifeste minimal. Il copie le contenu éditorial séparément. NSIS compile le programme d’installation depuis les fichiers portables. Ne distribuer que les trois fichiers indiqués dans le README.

## Données locales

Le profil Electron, normalement %APPDATA%/Creator Studio, contient studio.json (données en clair) et session.bin (safeStorage Windows). Les écritures passent par un fichier temporaire synchronisé puis renommé. L’interface regroupe les modifications sur 150 ms. Un échec est signalé, avec nouvelle tentative. Attendre la confirmation avant de quitter. Une base illisible n’est pas remplacée automatiquement. La fonction migrate de src/storage.ts valide uniquement v1. Introduire les transformations avant validation lors d’un changement de format.

Sur Windows, le premier chargement de l’ancien format crée studio.json.v1.bak dans le profil avant migration. Les originaux sont dédupliqués par SHA-256 dans media-v2 et accompagnés de miniatures JPEG. studio.json contient les identifiants des fichiers et un marqueur storage égal à 2. La limite globale de 120 Mo est retirée. Les originaux sont lus pour la prévisualisation, l’export et les pièces jointes choisies. Un fichier manquant est signalé, sans remplacer silencieusement l’original par la miniature. La suppression des données comprend la sauvegarde v1. Les fichiers orphelins après un arrêt brutal peuvent subsister jusqu’à cet effacement.

Les imports unitaires restent limités à 8 Mo par image et 480 Mo par fichier projet JSON. Les lots de références sont limités à 50 fichiers et 64 Mo. L’import limite les dimensions à 16 384 pixels sur chaque axe et 40 mégapixels. Les exports contiennent les originaux en base64, sont construits en mémoire et peuvent être lourds. Fractionner les grandes productions par épisode. Pour revenir manuellement à la version précédente, fermer le studio, sauvegarder le profil complet puis restaurer la copie v1 sous le nom studio.json dans une copie du profil. Les sessions restent séparées.

### Export d’un projet

Document JSON UTF-8. Le schéma exécutable est bundle dans src/schema.ts. L’import crée une copie avec de nouveaux identifiants. Les dates de modification sont actualisées. Le projet redevient actif. L’application n’importe aucune archive ZIP. Les champs étrangers sont écartés. N’importer que des fichiers fiables et examiner les instructions avant tout envoi.

- version vaut 1. project possède id UUID, name, created et updated en millisecondes Unix, archive booléen, fields (textes) et items (liste ordonnée).
- Chaque fiche contient id, name, kind (people, episodes, scenes, pictures, motion, refs), fields, links (UUID liés), versions (prompts, dernier en premier), éventuellement results (UUID) et src (URI de données PNG, JPEG ou WebP).
- chats contient les conversations liées avec id, name, project, messages (role, content, photos), draft, focus, skills (indices 0 à 2) et photos sélectionnées.
- Les favoris globaux, préférences, conversations sans projet et données de connexion ne font pas partie de l’export. Le texte saisi et les images peuvent toutefois être confidentiels.

## Sign in with ChatGPT

Implémentation indépendante du flux documenté avec jose et le SDK TypeScript openai. Aucun code du kit de démonstration sous licence non commerciale n’est redistribué.

- [Présentation](https://developers.openai.com/siwc) et [éligibilité](https://developers.openai.com/cookbook/articles/sign-in-with-chatgpt). Les comptes Plus et Pro éligibles sont cités. L’accès dépend des droits effectifs, des autorisations, des crédits et des règles du service.
- [Enregistrement](https://developers.openai.com/siwc/token-sharing-open-source/sign-in). Un profil de compte à la fois. Hôte UUID persistant, inscription dynamique, navigateur externe, rappel sur 127.0.0.1 à port éphémère, state, PKCE S256 et nonce. Vérification JWT avec les clés publiques OpenAI, audience, émetteur, expiration et identité. La [déconnexion](https://developers.openai.com/siwc/token-sharing-open-source/profiles-and-sessions) tente la révocation distante du jeton renouvelable avant la purge locale et garde la correspondance client, hôte et identité. Le compte est lié à une session Windows. Le jeton d’identité est validé puis écarté pour ne pas le passer au navigateur. La réautorisation utilise le sélecteur de compte. Oublier le compte supprime aussi l’enregistrement local, y compris l’identifiant d’hôte. Vérifier les autorisations distantes dans ChatGPT.
- Permissions demandées : openid profile email offline_access resource.invoke chatgpt.tokens.use.direct. Sans resource.invoke et chatgpt.tokens.use.direct, aucune inférence. La session enregistrée peut renouveler son jeton à proximité de l’expiration et consulter le catalogue au lancement. Si le service refuse, reconnecter le compte.
- [Modèles et inférence](https://developers.openai.com/siwc/token-sharing-open-source/models-and-inference). GET /v1/models, modèles de visibilité list, display_name et slug. Pas de liste figée. Le choix manuel est conservé s’il reste disponible. Sinon, le studio privilégie un nom de variante légère dont Luna, puis Terra, Sol et l’ordre du serveur. Aucun calcul de coût n’est effectué. Les niveaux de reasoning.effort ne sont proposés que si supported_reasoning_levels les annonce. Le niveau low est préféré lorsqu’il existe. L’envoi d’images n’est proposé que si input_modalities indique image. Si le catalogue omet ce renseignement, l’analyse reste indisponible. Jamais d’envoi au moment de l’import.
- [Limites de la préversion](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations). POST /v1/responses en flux avec store false, entrée en tableau et sans outils. Le contexte contient les instructions, les skills manuels ou détectés par mots-clés, jusqu’à 12 fiches liées ou citées, le début du scénario, 12 messages récents tronqués, la demande et au plus 4 images choisies. Les images antérieures ne sont pas renvoyées automatiquement. Vérifier l’aperçu avant envoi. Régénérer réemploie les images du tour concerné. Le stockage désactivé dans la requête n’est pas une garantie de rétention nulle du fournisseur.

## Vérification

Les tests unitaires couvrent la composition du contexte, les contenus, l’import et la séparation des secrets. Le test OAuth utilise une paire RSA éphémère, un vrai rappel local et des réponses HTTP simulées. Il vérifie notamment nonce, PKCE, absence de permission, découverte des modèles, flux, quota, erreur réseau et déconnexion. Un essai distinct sur une session réelle a validé le catalogue et une réponse de texte. Le renouvellement réel reste à confirmer. Les tests Electron utilisent un profil temporaire. Les boîtes de sélection de fichier sont remplacées par des chemins de test, la lecture et l’écriture sont réelles.
