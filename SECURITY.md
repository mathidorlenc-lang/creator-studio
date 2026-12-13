# Security / Sécurité

## Private reporting

If enabled, use **Security → Report a vulnerability** on the official repository. If unavailable, request a private contact from the maintainer without disclosing details publicly. Do not file a public issue or pull request for a vulnerability.

Include the version, platform, impact and minimal reproduction using synthetic data. Never send tokens, passwords, OAuth callback URLs, session files, private conversations, project exports or personal information. Only the current preview is under active development. No response deadline is guaranteed.

Local project data, clipboard contents and exported files can contain private information. Use a private device and a dedicated hosting origin. Web mode uses manual exchanges. The optional Windows assistant sends selected context to the service on request. Only the Electron main process handles authentication tokens. Sign out before leaving the machine. If remote revocation is unconfirmed, disconnect the app from ChatGPT settings. Use separate Windows profiles on shared devices.

## Signalement privé

Seule la préversion courante est en développement actif.

Signalez une faille en privé via l’onglet Security du dépôt, option Report a vulnerability, une fois le signalement privé activé. Si indisponible, demandez au mainteneur un canal privé sans détailler la faille en public. Indiquez version, système et reproduction minimale avec données fictives. Ne transmettez aucun jeton, URL de retour, fichier de session, export ou capture de compte.

Les projets, images, conversations et exports sont lisibles sur le disque. Choisissez un dossier privé. Ne partagez jamais le profil Electron. La déconnexion tente la révocation distante avant la suppression locale. En cas d’incertitude, déconnectez également l’application dans les paramètres ChatGPT. Utilisez des comptes Windows distincts sur les machines partagées. Vérifiez également les accès et limites dans ChatGPT. L’effacement ne supprime pas les copies exportées, le presse-papiers ou les sauvegardes du système.

La version web n’accède à aucun jeton de compte. Les données IndexedDB sont en clair. N’utilisez pas un poste partagé pour des projets privés. Sur GitHub Pages, les sites d’une même origine partagent les droits du navigateur. Privilégier un domaine dédié si d’autres sites non maîtrisés sont servis sur la même origine. Le navigateur communique avec l’hébergeur pour charger la page et ses ressources. Les projets ne lui sont pas transmis. Les services tiers reçoivent uniquement ce que vous y saisissez, ou les données choisies pour l’assistant intégré Windows.
