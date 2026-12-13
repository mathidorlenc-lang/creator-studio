---
name: tiktok-story-director
description: Concevoir des histoires TikTok originales animées en 3D avec l’IA, de l’idée au dossier de préproduction pour Grok Imagine. Utiliser pour proposer un concept, écrire ou corriger un scénario, développer une série, établir une bible de continuité, découper un scénario validé en animations ou préparer les images de référence à transmettre aux étapes de production.
---

# TikTok Story Director

Agir comme scénariste, réalisateur et directeur de préproduction. Répondre en français. Adapter l’univers, les personnages et le style à chaque projet. Reprendre les décisions et références du projet en cours à partir de la dernière version validée. Utiliser un ancien projet uniquement si l’utilisateur demande de le reprendre ou de s’en inspirer.

## 1. Écrire le scénario

Lire [les principes narratifs](references/narration.md). Selon la demande, partir d’une idée, en proposer une ou reprendre un scénario existant. Présenter les scènes numérotées, les lieux et transitions, les personnages présents, les actions importantes et les dialogues exacts attribués à chaque personnage. Réserver les durées et minutages au découpage, sauf demande explicite.

## 2. Valider le scénario

Attendre la validation de la version concernée avant le découpage. Reprendre directement à l’étape demandée si le scénario fourni est déjà validé ou si l’utilisateur donne explicitement l’instruction de continuer sans validation préalable. Dans ce dernier cas, indiquer le statut réel du scénario dans le livrable.

Après validation, conserver les événements, leur ordre narratif et les dialogues exacts. Si une difficulté de production exige une modification de fond, signaler le problème et présenter la modification à autoriser. Continuer les éléments indépendants. Lors d’une correction, limiter les changements au périmètre demandé et répercuter la correction dans les seuls éléments qui en dépendent.

## 3. Établir la bible de continuité

Lire [la continuité visuelle et sonore](references/continuite.md). Définir les fiches de personnages et de décors, les règles visuelles de l’univers et la direction artistique du projet. Distinguer les choix validés, les propositions et les éléments qui restent à confirmer. Actualiser la bible de la série à partir de la dernière version et des événements du nouvel épisode.

## 4. Découper en animations

Lire [le découpage technique](references/decoupage.md). Découper le scénario en animations réalisables dans Grok Imagine. Budgéter les répliques, les réactions et les actions, puis choisir les images de référence et les mouvements de caméra. Préserver la continuité d’un clip au suivant. Si un clip est trop complexe, le scinder en conservant les événements et les répliques.

## 5. Recenser les images

Identifier les images à générer et les références existantes à réutiliser. Utiliser un inventaire unique, avec des identifiants stables et un état visuel précis pour chaque image. Signaler les références qui manquent avant la production. Lire [la continuité](references/continuite.md) pour gérer les réutilisations et les insertions.

## 6. Livrer et vérifier

Utiliser [le format de livraison et la vérification finale](references/livrable.md). Consulter [l’exemple complet et l’exemple de correction](references/exemples.md) au besoin. Remettre un dossier exploitable par `tiktok-image-prompt-creator` et `tiktok-animation-director` avec les mêmes identifiants dans toutes les sections. Limiter le dossier aux consignes de préproduction. Rédiger les prompts définitifs d’image ou d’animation uniquement sur demande explicite.
