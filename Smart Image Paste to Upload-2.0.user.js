// ==UserScript==
// @name         Smart Image Paste to Upload
// @namespace
// @version      2.0
// @description  Paste clipboard images into the best available file upload input without duplicating native paste handlers.
// @author       x
// @match        *://*/*
// @grant        none
// @license      MIT
// ==/UserScript==

(function () {
    'use strict';

    /**
     * Vérifie si un élément accepte les fichiers image via son attribut "accept".
     */
    function acceptsImages(input) {
        const accept = (input.getAttribute('accept') || '').trim().toLowerCase();
        if (!accept) return true; // Aucun filtre = accepte tout
        return accept.split(',').some(token => {
            const type = token.trim();
            return (
                type === '*/*' ||
                type.startsWith('image/') ||
                /\.(png|jpe?g|gif|webp|bmp|svg|avif)$/.test(type)
            );
        });
    }

    /**
     * Vérifie si un élément est réellement visible et interactif.
     */
    function isVisible(el) {
        if (el.disabled) return false;
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
            return false;
        }
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
    }

    /**
     * Trouve le meilleur input[type="file"] disponible sur la page.
     */
    function findTargetInput() {
        const candidates = Array.from(document.querySelectorAll('input[type="file"]:not([disabled])'))
            .filter(acceptsImages);

        if (candidates.length === 0) return null;

        // Priorité : 1) visible à l'écran, 2) premier input valide trouvé
        return candidates.find(isVisible) || candidates[0];
    }

    /**
     * Génère un nom de fichier unique avec la bonne extension selon le type MIME.
     */
    function buildFilename(mimeType) {
        const rawExt = (mimeType.split('/')[1] || 'png').split('+')[0].toLowerCase();
        const ext = rawExt === 'jpeg' ? 'jpg' : rawExt;
        const timestamp = Date.now();
        return `pasted_image_${timestamp}.${ext}`;
    }

    window.addEventListener('paste', function (event) {
        // 1. Si le site a déjà intercepté et géré l'événement, on stoppe
        if (event.defaultPrevented) return;

        // 2. Ignorer si le curseur est dans une zone éditable (éditeurs riches, champs texte...)
        const activeEl = event.target instanceof Element ? event.target : document.activeElement;
        if (activeEl) {
            const tag = activeEl.tagName;
            const isEditableText =
                activeEl.isContentEditable ||
                (tag === 'TEXTAREA' && !activeEl.readOnly) ||
                (tag === 'INPUT' && !activeEl.readOnly && activeEl.type !== 'file');

            if (isEditableText) return;
        }

        // 3. Extraction sécurisée des données du presse-papiers
        const clipboardData = event.clipboardData || event.originalEvent?.clipboardData;
        if (!clipboardData) return;

        // On vérifie .items (standard) avec repli sur .files (parfois utilisé par certains OS/navigateurs)
        let imageBlob = null;
        if (clipboardData.items) {
            for (const item of clipboardData.items) {
                if (item.kind === 'file' && item.type.startsWith('image/')) {
                    imageBlob = item.getAsFile();
                    break;
                }
            }
        }
        if (!imageBlob && clipboardData.files) {
            for (const file of clipboardData.files) {
                if (file.type.startsWith('image/')) {
                    imageBlob = file;
                    break;
                }
            }
        }

        if (!imageBlob) return;

        // 4. Recherche du meilleur champ d'upload
        const targetInput = findTargetInput();
        if (!targetInput) return;

        // 5. Injection via DataTransfer
        event.preventDefault();

        const dataTransfer = new DataTransfer();

        // Si l'input accepte plusieurs fichiers, on conserve ceux déjà sélectionnés
        if (targetInput.multiple && targetInput.files.length > 0) {
            for (const existingFile of targetInput.files) {
                dataTransfer.items.add(existingFile);
            }
        }

        const file = new File([imageBlob], buildFilename(imageBlob.type), {
            type: imageBlob.type,
            lastModified: Date.now()
        });
        dataTransfer.items.add(file);

        targetInput.files = dataTransfer.files;

        // Certains frameworks écoutent 'input' en plus de 'change'
        targetInput.dispatchEvent(new Event('input', { bubbles: true }));
        targetInput.dispatchEvent(new Event('change', { bubbles: true }));

        console.debug('[Universal Image Paste] Image injectée dans :', targetInput, file.name);
    }, false);
})();