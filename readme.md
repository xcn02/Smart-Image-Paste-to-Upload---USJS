# Smart Image Paste to Upload

Un userscript Tampermonkey / Violentmonkey qui permet de coller (`Ctrl+V` / `Cmd+V`) une image directement depuis le presse-papiers dans le meilleur champ d'upload (`<input type="file">`) disponible sur une page web, **sans faire doublon** avec les sites qui gèrent déjà le collage nativement.

## Fonctionnalités

- **Anti-doublon intelligent** : ignore le collage si le site intercepte déjà l'événement (`defaultPrevented`) ou si le curseur se trouve dans une zone éditable (`textarea`, `contenteditable`, champ texte).
- **Ciblage précis** : sélectionne automatiquement le meilleur `<input type="file">` en filtrant les champs désactivés (`disabled`) et ceux qui n'acceptent pas les images (`accept`).
- **Priorité à la visibilité** : privilégie les champs réellement visibles à l'écran (ignore `display: none`, `visibility: hidden`, `opacity: 0`).
- **Support multi-fichiers** : conserve les fichiers déjà sélectionnés si le champ possède l'attribut `multiple`.
- **Noms de fichiers propres** : génère un nom unique avec la bonne extension selon le type MIME réel (`pasted_image_<timestamp>.jpg`, `.png`, `.webp`, etc.).
- **Compatibilité étendue** : gère le repli sur `clipboardData.files` et déclenche les événements `input` et `change` pour une meilleure prise en charge par les frameworks modernes (React, Vue, etc.).

## Installation

1. Installe une extension de gestion de userscripts sur ton navigateur :
   - [Tampermonkey](https://www.tampermonkey.net/) (Chrome, Firefox, Edge, Safari)
   - [Violentmonkey](https://violentmonkey.github.io/) (Chrome, Firefox, Edge)
2. Installe le script depuis le fichier brut :
   - **[Installer Smart Image Paste to Upload](https://raw.githubusercontent.com/TON_PSEUDO/TON_REPO/main/smart-image-paste.user.js)**
   *(ou crée un nouveau script dans ton extension et colle le contenu du fichier `.user.js`)*.

## Utilisation

1. Copie une image ou fais une capture d'écran dans ton presse-papiers.
2. Clique dans une zone neutre de la page (en dehors d'un champ texte).
3. Fais `Ctrl+V` (Windows/Linux) ou `Cmd+V` (macOS).
4. L'image est automatiquement injectée dans le champ d'upload compatible.

> **Astuce :** Si un site spécifique pose encore problème, tu peux l'exclure dans les paramètres de Tampermonkey en ajoutant une règle `// @exclude *://exemple.com/*` dans l'en-tête du script.

## Crédits & Licence

- Basé sur l'idée originale de [Universal Image Paste to Upload](https://greasyfork.org/scripts/559317-universal-image-paste-to-upload) par **AnnaRoblox**.
- Distribué sous licence **MIT**.