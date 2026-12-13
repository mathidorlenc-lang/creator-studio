# Historique 0.6 · Confiance et distribution Windows · 13 décembre 2026

Le propriétaire a depuis signalé une installation réussie par téléchargement local. Les observations suivantes concernent les essais de la version 0.6.

**Décision de prépublication**. Utiliser le site pour l’accès sans installation. La version portable a fonctionné sur le poste de test. L’installation NSIS y est bloquée. Aucun paquet ne doit être présenté comme signé ou prêt à une diffusion générale. Les métadonnées de Creator Studio indiquent Creator Studio contributors. L’identité de cet éditeur n’est certifiée par aucun certificat dans ces builds.

## Diagnostic reproductible

Windows x64, Smart App Control actif (On), protection en temps réel et antivirus Defender actifs. Le journal Microsoft-Windows-CodeIntegrity/Operational contient trois événements de refus 3077 pour Creator Studio Setup 0.5.0.exe à 15 h 48 min 13 s, 15 h 48 min 37 s et 15 h 49 le 13 décembre. La stratégie est **VerifiedAndReputableDesktop**, associée au mode d’application de [Smart App Control](https://learn.microsoft.com/en-us/windows/apps/develop/smart-app-control/test-your-app-with-smart-app-control). Le test d’installation 0.6.0 dans un répertoire neuf de travail a échoué avant exécution. Même stratégie, événement 3077 à 16 h 20 min 51 s, accompagné de 3033 et 3118. Le paquet final recompilé après correction du libellé de source a été bloqué à 16 h 27 min 05 s, même stratégie et même événement 3077. Aucune modification du registre d’installation ou de la protection pour ce test.

Aucun signal correspondant dans les événements Defender consultés ou les détections retournées par Get-MpThreatDetection. Pas de preuve d’un faux positif antivirus. Aucun refus AppLocker identifié sur ces deux Setup. Le canal SmartScreen/Debug était désactivé. Les copies locales 0.4 et 0.5 ne portaient pas de flux Zone.Identifier. L’expérience d’un téléchargement public reste inconnue. [SmartScreen](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation) évalue notamment la réputation du fichier et de l’éditeur. Un changement de version change le hachage. Une signature ne garantit pas la disparition de toutes les alertes. Ici le refus observé est attribuable à la stratégie de contrôle applicatif. La décision interne de réputation du service reste inconnue.

| Version | Résultat Authenticode du Setup | SHA-256 |
|---|---|---|
| 0.4.0 | NotSigned | a984a27d184176fcdab631b76ec50a2ca01e91996590926499e0148552e03e55 |
| 0.5.0 | NotSigned | ba60c4a4cb4f54926ee1d66c11447305c8a8336b8ca383c6c4ec9edb96149de3 |
| 0.6.0 | NotSigned | a8b229cc3f5a328e3680518475d02c718d1948b3158ee370e5dc6e0ace1c08ba |

Les deux anciens NSIS Unicode Deflate s’extraient sans erreur avec 7-Zip, 150 puis 152 entrées. Même electron.exe non signé, SHA-256 ec4ab5bd768c11b5aa5768faabe122ccd007ebb17718c8280cff4b5c608bbe7e. Différences observées en 0.5 dans app.asar, les chapitres, les traductions, les deux fichiers de visite et le désinstalleur. Aucune perte de signature entre ces versions. L’absence de refus 0.4 dans l’échantillon ne permet pas de prédire son acceptation ailleurs. Le Setup et le ZIP 0.5 concordent avec leur manifeste.

Le moteur Electron intact ne porte pas de signature Authenticode sur cette machine. Dans les portables 0.5 et 0.6, d3dcompiler_47.dll porte une signature Microsoft valide. dxcompiler, electron_wer, ffmpeg, vk_swiftshader et vulkan-1 sont non signés. La configuration electron-builder désactive signExecutable. Le répertoire win-unpacked est intermédiaire. scripts/portable.mjs reprend le moteur livré par npm et les ressources compilées. scripts/installer.mjs construit un NSIS par utilisateur, sans élévation, désormais avec version, nom et éditeur déclaratif. Les chemins personnalisés de validation ne créent pas de raccourcis ni d’entrée de désinstallation globale. Aucune signature ajoutée. Ces métadonnées ne créent pas de confiance.

## Vérifier une livraison

Télécharger les fichiers et le manifeste de la même version depuis une source authentifiée. Dans le dossier de téléchargement, exécuter en PowerShell :

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath '.\Creator-Studio-Portable.zip'
Get-FileHash -Algorithm SHA256 -LiteralPath '.\Creator Studio Setup 0.6.0.exe'
Get-Content .\SHA256SUMS.txt
Get-AuthenticodeSignature -LiteralPath '.\Creator Studio Setup 0.6.0.exe'
Get-AuthenticodeSignature -LiteralPath '.\portable\electron.exe'
```

Comparer les 64 caractères de chaque empreinte. En cas d’écart ou de blocage, arrêter et contacter le mainteneur. Un manifeste récupéré avec un paquet compromis peut aussi être modifié. Respecter les décisions de Windows. La vérification locale 0.6 confirme les deux empreintes et le CRC NSIS. Les 148 fichiers applicatifs extraits de NSIS sont identiques au contenu portable. Seul le ZIP a été lancé avec succès. Restent à valider sur un environnement adapté l’installation, les raccourcis, la mise à jour et la désinstallation sans perte du profil.

## SignPath Foundation · piste GitHub à terme

[Présentation](https://signpath.org/) et [conditions](https://signpath.org/terms). Service gratuit sous conditions, attribution discrétionnaire. Le code MIT ne suffit pas. Revoir les droits des médias, des archives, des dépendances et des composants distribués. Les [réserves actuelles](../content/RIGHTS.md) empêchent d’attester que tous les composants répondent aux exigences de licence OSI, d’absence de double licence commerciale et de code propriétaire. Ne pas changer les licences sans les titulaires.

1. Après accord, documenter le projet, le publier sous la forme à signer, maintenir le dépôt et démontrer réputation vérifiable, activité, contrôle des sources et de la compilation. L’historique public manque aujourd’hui.
2. Définir auteurs, relecteurs et approbateurs, imposer MFA et revue des contributions, protéger les versions. Préparer une rubrique **Code signing policy** sur l’accueil et la page de téléchargement avec rôles, liens, confidentialité et, seulement après accord, attribution officielle. Décrire le partage demandé avec OpenAI, les services tiers et les données locales.
3. Demander à la Fondation si le paquet Electron avec app.asar, le NSIS et son désinstalleur sont recevables. Ne pas signer le moteur ou des DLL tiers au nom du projet. Les conditions permettent de les inclure dans les paquets. Une signature du seul conteneur ne règle pas nécessairement la confiance des fichiers extraits. Fixer les règles de nom et de version et tester chaque exécutable.
4. Après acceptation, configurer le dépôt comme [source de compilation de confiance GitHub Actions](https://docs.signpath.io/trusted-build-systems/github). Utiliser un flux de version protégé avec artefact v4+, passer son identifiant à signpath/github-action-submit-signing-request v3 épinglé à une révision vérifiée, organisation, projet, politique et secret restreint à cet environnement. Interdire les secrets sur les PR. Attendre approbation, contrôler signataire et horodatage, refaire les archives et empreintes sur les sorties finales. Aucun flux de signature actif.

## Microsoft Store · piste prioritaire

[Options Microsoft](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options). Après certification, le Store signe gratuitement le MSIX. Pour un MSI ou EXE déposé tel quel, la signature reste à la charge de l’éditeur. Le Store ne signe pas rétroactivement les ZIP GitHub. Un certificat auto-signé n’est pas une solution de distribution publique.

- Confirmer l’identité et le pays du responsable dans Partner Center. Les nouveaux parcours [individuel](https://learn.microsoft.com/en-us/windows/apps/publish/whats-new-individual-developer) et [entreprise](https://learn.microsoft.com/en-us/windows/apps/publish/whats-new-company-developer) annoncent l’exonération des frais d’inscription. Vérifier la disponibilité régionale et le parcours réel avant tout engagement. Utiliser le statut adapté, justificatif d’identité ou registre de société et habilitation du représentant. Aucune inscription effectuée.
- Vérifier la disponibilité du nom dans le catalogue de distribution choisi. Construire un MSIX x64 avec identité, Publisher et version fournis par Partner Center, manifeste, logos et exécutable de bureau. Justifier [runFullTrust et les capacités restreintes](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/app-capability-declarations) selon le manifeste retenu. Tester stockage redirigé, migration volontaire des projets, chiffrement du profil, ouverture de navigateur, boucle OAuth, fichiers et mises à jour. Ne jamais copier les jetons à la main.
- Prévoir fiche bilingue, confidentialité, droits, support, classification d’âge, consignes de test et certification. Valider sur une machine propre avant diffusion. Aucun MSIX publié ni certificat obtenu. Les services de signature commerciaux restent hors périmètre.
