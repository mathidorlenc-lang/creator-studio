# Format, corrections et vérification

## Présentation

Pour chaque entrée, afficher **Image [ID] — [rôle validé]**, puis **Références à joindre** avec les identifiants et une description de leur contenu. Si une référence est prévue mais indisponible, identifier ce qui manque et le préalable de génération ou d’obtention. Garder ces indications hors du bloc.

Construire le bloc anglais dans cet ordre souple, après la première ligne obligatoire.

1. Décrire le rendu 3D ou le style du projet, le lieu et l’ambiance.
2. Présenter les personnages et détails d’identité visibles, puis la disposition, les orientations, les regards, les expressions et la pose.
3. Décrire le cadrage, la position et l’angle de caméra, la lumière et l’espace utile à l’animation.
4. Identifier les références jointes et les détails qu’elles fixent à l’endroit le plus pertinent dans le texte. Terminer par les exclusions utiles, puis la dernière ligne obligatoire.

Rédiger des descriptions concrètes. Si le prompt s’appuie sur une image jointe, nommer son contenu identifiable et expliciter les traits visibles à reproduire. Remplacer « same character as before » par les éléments précis qui fixent l’identité. Viser 120 à 180 mots avec des détails qui aident à générer le plan.

## Texte indispensable au scénario

Pour toute image ordinaire, terminer exactement par `No text, no subtitles, no watermark.`. Si le scénario validé exige explicitement une inscription visible pour comprendre l’action, conserver son libellé exact, même s’il est dans une autre langue, et préciser son support et son emplacement. Utiliser `No other text, no subtitles, no watermark.` en dernière ligne pour permettre cette inscription tout en excluant les autres. Garder le reste du prompt en anglais.

## Erreurs fréquentes et corrections

| Problème observé | Modification ciblée |
| --- | --- |
| Visage ou matière qui dérive | Identifier la référence d’identité, préciser les traits et le rendu qui doivent être reproduits. |
| Décor ou axe inversé | Fixer le côté caméra, les repères permanents, les côtés écran et les lignes de regard. |
| Accessoire mal placé ou visible trop tôt | Spécifier la main, l’orientation, le contact, la position ou l’occlusion à l’instant exact. |
| Pose illisible ou sujet trop serré | Dégager les silhouettes et la place dans le sens du mouvement, en conservant le cadrage validé. |
| Plusieurs actions ou vues fusionnées | Ne décrire que l’instant validé et un seul cadre, sauf demande explicite de montage ou planche. |

Identifier le problème à partir du retour utilisateur ou de l’image fournie. Préciser la correction hors du bloc, puis restituer le prompt entier dans un bloc prêt à copier. Retirer les anciennes formulations devenues incompatibles. En cas de demande qui modifie le scénario ou le découpage, signaler la divergence et reprendre le prompt une fois le nouveau plan fourni ou validé.

## Checklist finale

- [ ] Les identifiants, rôles, états et ordre correspondent au registre et à la sélection demandée.
- [ ] Chaque prompt occupe son propre bloc, commence par « Vertical 9:16. », est rédigé en anglais et vise 120 à 180 mots. Sa dernière ligne est exacte, ou suit l’exception de texte indispensable.
- [ ] Chaque référence à joindre est nommée et décrite hors du bloc. Les références manquantes ou à produire d’abord sont signalées.
- [ ] L’identité visible, le style, le décor, l’heure, l’axe et les regards correspondent à la bible et aux références.
- [ ] Le plan décrit un état précis, une composition lisible, une pose crédible et l’espace utile au mouvement prévu.
- [ ] Une correction conserve l’identifiant et les éléments réussis. Les textes ou objets visibles sont ceux exigés à cet instant.
