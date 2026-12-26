/**
 * Internationalization (i18n) Module
 *
 * Thin ES-module wrapper over window.WHApp (js/page-utils.js) so main.js
 * shares the same translation loader and DOM walker as games.html and the
 * standalone game pages.
 */

let translations = {};

/**
 * Fetches a language JSON file and stores its contents.
 * @param {string} language - The language code to load (e.g., "en", "es").
 * @returns {Promise<Object>} A promise that resolves with the loaded translations object.
 */
export async function loadLanguage(language) {
    translations = await window.WHApp.loadTranslations('', language);
    return translations;
}

/**
 * Updates the text content of all elements with a `data-lang-key` attribute.
 */
export function applyTranslationsToDom() {
    window.WHApp.applyTranslationsToDom(translations);
}