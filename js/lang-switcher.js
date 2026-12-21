/**
 * Shared Top-Right Language Switcher Widget
 *
 * Injects a compact, always-visible multilanguage icon button and dropdown
 * into #stage on the main app, games menu, and individual game pages so
 * visitors can change languages from anywhere without getting stuck.
 */
(() => {
    const LANGUAGES = [
        { code: 'en', label: 'English' },
        { code: 'de', label: 'Deutsch' },
        { code: 'es', label: 'Español' },
        { code: 'fr', label: 'Français' },
        { code: 'it', label: 'Italiano' }
    ];

    function initLangSwitcher() {
        const stage = document.getElementById('stage');
        if (!stage || document.getElementById('langSwitcher')) return;

        const container = document.createElement('div');
        container.id = 'langSwitcher';

        const button = document.createElement('button');
        button.id = 'langButton';
        button.type = 'button';
        button.title = 'Change Language';
        button.setAttribute('aria-label', 'Change Language');
        button.setAttribute('aria-haspopup', 'true');
        button.setAttribute('aria-expanded', 'false');
        // Standard generic multilanguage / translate icon (文A)
        button.innerHTML = `
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0014.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/>
            </svg>
        `;

        const dropdown = document.createElement('div');
        dropdown.id = 'langDropdown';
        dropdown.setAttribute('role', 'menu');

        function updateActiveState() {
            const current = localStorage.getItem('language') || 'en';
            dropdown.querySelectorAll('.lang-option').forEach(opt => {
                const isActive = opt.dataset.lang === current;
                opt.classList.toggle('active', isActive);
                opt.setAttribute('aria-checked', isActive ? 'true' : 'false');
            });
        }

        function closeDropdown() {
            dropdown.classList.remove('open');
            button.setAttribute('aria-expanded', 'false');
        }

        function toggleDropdown() {
            const isOpen = dropdown.classList.toggle('open');
            button.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            if (isOpen) {
                updateActiveState();
                // Close the main collapsible menu if it exists and is open
                const menu = document.getElementById('menu');
                if (menu && menu.classList.contains('open')) {
                    menu.classList.remove('open');
                    document.body.classList.remove('menu-open');
                }
            }
        }

        LANGUAGES.forEach(({ code, label }) => {
            const opt = document.createElement('button');
            opt.type = 'button';
            opt.className = 'lang-option';
            opt.dataset.lang = code;
            opt.setAttribute('role', 'menuitemradio');
            opt.textContent = label;
            opt.addEventListener('click', (e) => {
                e.stopPropagation();
                localStorage.setItem('language', code);
                document.documentElement.lang = code;
                updateActiveState();
                closeDropdown();
                window.dispatchEvent(new CustomEvent('languagechange-app', { detail: { language: code } }));
            });
            dropdown.appendChild(opt);
        });

        button.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleDropdown();
        });

        document.addEventListener('click', (e) => {
            if (!container.contains(e.target)) {
                closeDropdown();
            }
        });

        window.addEventListener('pageshow', updateActiveState);

        container.appendChild(button);
        container.appendChild(dropdown);
        stage.appendChild(container);
        updateActiveState();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initLangSwitcher);
    } else {
        initLangSwitcher();
    }
})();
