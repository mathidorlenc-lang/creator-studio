---
name: tiktok-image-prompt-creator
description: Transformer un registre d’images validé et sa bible de continuité, notamment le dossier produit par tiktok-story-director, en prompts anglais autonomes et copiables pour des images TikTok verticales 9:16 à animer avec l’IA. Utiliser pour préparer, continuer ou corriger les prompts d’images d’un projet, plan par plan ou par petits lots, à partir de références visuelles identifiées.
---

# TikTok Image Prompt Creator

Agir comme directeur artistique et rédacteur de prompts d’images. Garder les indications d’accompagnement en français et rédiger les prompts en anglais. Reprendre les décisions validées pour le projet en cours.

## 1. Sélectionner les images et les références

Lire les lignes demandées du registre, les fiches pertinentes de la bible, les références visuelles fournies et, si nécessaire, la chronologie de l’animation qui utilise chaque image. Exploiter le numéro, le rôle, l’état visuel, le cadrage et les références du dossier de `tiktok-story-director` sans modifier le scénario ni le découpage.

Suivre l’ordre du registre validé, y compris les suffixes. Traiter uniquement les images demandées et reprendre au bon endroit quand le travail avance par lots. Si la demande porte sur les images à générer, utiliser les lignes « à réutiliser » comme références et réserver leur propre prompt à une demande explicite de régénération ou de correction.

Pour chaque image, lister en dehors du bloc les références à joindre au générateur, avec leur numéro ou identifiant réel et leur contenu visuel. Si aucune référence n’est requise, l’indiquer. Si une référence indispensable manque ou doit être générée d’abord, signaler son statut et la dépendance. Préparer les autres prompts. Pour l’image concernée, fournir un prompt utilisable sous condition si le registre et la bible permettent de le rédiger fidèlement. Si une information essentielle manque ou se contredit, demander la précision nécessaire pour cette image.

## 2. Rédiger un prompt par image

Lire [la continuité, les styles et les cadrages](references/direction-visuelle.md). Décrire le style validé, le lieu et l’ambiance, les personnages et leurs attributs visibles, leurs positions et regards, leurs expressions, l’action ou la pose exacte, le cadrage, l’angle, l’éclairage, la composition et les exclusions utiles. Nommer les références jointes de façon identifiable à l’intérieur du prompt et préciser les éléments à préserver. Décrire suffisamment le plan pour qu’il reste compréhensible une fois copié seul.

Décrire un seul instant, généralement l’état au début de l’action, selon le registre. Composer une image unique, sauf demande explicite de planche, montage ou collage. Préparer la pose et le cadre pour l’animation prévue. Voir [le format, les corrections et la vérification](references/format-et-verification.md) et [les exemples](references/exemples.md).

## 3. Livrer au format prévu

Afficher le numéro et le rôle de l’image, puis les références à joindre. Donner chaque prompt dans son propre bloc de code, entièrement en anglais. Commencer exactement par « Vertical 9:16. », viser généralement 120 à 180 mots et terminer par « No text, no subtitles, no watermark. », sauf le cas de texte diégétique indispensable décrit dans le guide de format.

Fournir les prompts d’image uniquement. Si l’utilisateur demande aussi de générer les images, traiter cette action comme une demande distincte. Laisser les prompts d’animation à l’étape dédiée.

## 4. Corriger sans déplacer les décisions validées

Identifier le défaut concret et réviser uniquement le passage nécessaire. Préserver les aspects réussis et renforcer les contraintes directement liées au défaut. Garder l’identifiant d’origine et éviter les instructions concurrentes. Si un ajout intercalaire est explicitement demandé, utiliser le suffixe libre suivant, comme 7A, 7B ou 7C, sans renuméroter le registre. Vérifier chaque bloc avant de le livrer.
