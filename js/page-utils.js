/**
 * Shared Page Utilities
 *
 * Consolidates stage scaling, back-button wiring, and translation loading
 * across index.html, games.html, and all individual game pages.
 */
(() => {
    'use strict';

    // --- Stage Scaling ---
    function fitStage() {
        const stage = document.getElementById('stage');
        if (!stage) return;
        const rootStyles = getComputedStyle(document.documentElement);
        const deviceWidth = parseFloat(rootStyles.getPropertyValue('--device-width'));
        const deviceHeight = parseFloat(rootStyles.getPropertyValue('--device-height'));
        if (!deviceWidth || !deviceHeight) return;

        const scale = Math.min(
            window.innerWidth / deviceWidth,
            window.innerHeight / deviceHeight
        );
        stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
    }

    // --- Back Button Wiring ---
    function initBackButtons() {
        document.querySelectorAll('[data-action="back"]').forEach((el) => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                window.history.back();
            });
        });
    }

    // --- Translation Helpers ---
    async function loadTranslations(basePath = '', language) {
        const targetLang = language || localStorage.getItem('language') || 'en';
        let translations = {};

        try {
            const response = await fetch(`${basePath}${targetLang}.json`);
            if (response.ok) {
                translations = await response.json();
            } else {
                const enResponse = await fetch(`${basePath}en.json`);
                translations = await enResponse.json();
            }
        } catch (error) {
            console.error('Failed to load language file, falling back to English.', error);
            try {
                const enResponse = await fetch(`${basePath}en.json`);
                translations = await enResponse.json();
            } catch (fallbackError) {
                console.error('Failed to load English fallback language file.', fallbackError);
            }
        }

        if (language) {
            localStorage.setItem('language', language);
        }
        document.documentElement.lang = localStorage.getItem('language') || 'en';
        return translations;
    }

    function applyTranslationsToDom(translations, options = {}) {
        const { preserveEmoji = false } = options;
        document.documentElement.lang = localStorage.getItem('language') || 'en';

        document.querySelectorAll('[data-lang-key]').forEach((el) => {
            const key = el.getAttribute('data-lang-key');
            const text = key.split('.').reduce((obj, k) => (obj ? obj[k] : undefined), translations);
            if (!text) return;

            if (preserveEmoji) {
                const emoji = el.textContent.match(/[\u{1F000}-\u{1FFFF}]/u);
                el.textContent = (emoji ? emoji[0] + ' ' : '') + text;
            } else {
                el.textContent = text;
            }
        });
    }

    function initPageTranslations(options = {}) {
        const { basePath = '', preserveEmoji = false, onApply = null } = options;

        async function refresh() {
            const translations = await loadTranslations(basePath);
            applyTranslationsToDom(translations, { preserveEmoji });
            if (typeof onApply === 'function') {
                onApply(translations);
            }
            return translations;
        }

        window.addEventListener('languagechange-app', refresh);
        window.addEventListener('pageshow', (e) => {
            if (e.persisted) refresh();
        });
        return refresh();
    }

    window.WHApp = {
        fitStage,
        loadTranslations,
        applyTranslationsToDom,
        initPageTranslations
    };

    function init() {
        fitStage();
        initBackButtons();
    }

    window.addEventListener('resize', fitStage);
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
