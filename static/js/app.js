/**
 * CarboScan AI — Módulo de Interfaz Global
 * Maneja tema (claro/oscuro + colorScheme + meta theme-color),
 * selector de idioma (ES/EN), menú móvil accesible, animaciones de cards
 * con IntersectionObserver y carga de métricas.
 */
(function () {
    'use strict';

    const THEME_COLORS = {
        light: '#f5f4f0',
        dark: '#141312'
    };

    let cachedStatsData = null;

    function tr(key, vars) {
        return window.CarboI18n ? window.CarboI18n.t(key, vars) : key;
    }

    function applyTheme(theme, persist) {
        const html = document.documentElement;
        const normalized = theme === 'dark' ? 'dark' : 'light';
        html.setAttribute('data-theme', normalized);
        html.style.colorScheme = normalized;

        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) {
            metaTheme.setAttribute('content', THEME_COLORS[normalized]);
        }

        if (persist) {
            try {
                localStorage.setItem('theme', normalized);
            } catch (_) {}
        }

        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-sun', normalized === 'dark');
                icon.classList.toggle('fa-moon', normalized !== 'dark');
            }
            themeToggle.setAttribute(
                'aria-label',
                normalized === 'dark' ? tr('nav.themeToLight') : tr('nav.themeToDark')
            );
            themeToggle.setAttribute('aria-pressed', normalized === 'dark' ? 'true' : 'false');
        }
    }

    function initLanguageToggle() {
        const initialLang = document.documentElement.getAttribute('lang') === 'en' ? 'en' : 'es';
        if (window.CarboI18n) {
            window.CarboI18n.applyTranslations(initialLang);
        }

        const langToggle = document.getElementById('lang-toggle');
        if (!langToggle || !window.CarboI18n) return;

        langToggle.addEventListener('click', () => {
            const nextLang = window.CarboI18n.getLang() === 'es' ? 'en' : 'es';
            window.CarboI18n.applyTranslations(nextLang);
            // Re-sincronizar etiquetas accesibles de tema y menú
            const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
            applyTheme(currentTheme, false);
        });
    }

    function initNavigation() {
        const menuToggle = document.getElementById('menu-toggle');
        const navLinks = document.getElementById('nav-links');
        if (!menuToggle || !navLinks) return;

        const menuIcon = menuToggle.querySelector('i');

        function setMenuOpen(isOpen) {
            navLinks.classList.toggle('open', isOpen);
            menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            menuToggle.setAttribute(
                'aria-label',
                isOpen ? tr('nav.menuClose') : tr('nav.menuOpen')
            );
            if (menuIcon) {
                menuIcon.classList.toggle('fa-xmark', isOpen);
                menuIcon.classList.toggle('fa-bars', !isOpen);
            }
        }

        menuToggle.addEventListener('click', () => {
            setMenuOpen(!navLinks.classList.contains('open'));
        });

        navLinks.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setMenuOpen(false));
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && navLinks.classList.contains('open')) {
                setMenuOpen(false);
                menuToggle.focus();
            }
        });

        document.addEventListener('click', (event) => {
            if (
                navLinks.classList.contains('open') &&
                !navLinks.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                setMenuOpen(false);
            }
        });

        window.addEventListener('carboscan:langchange', () => {
            const isOpen = navLinks.classList.contains('open');
            menuToggle.setAttribute('aria-label', isOpen ? tr('nav.menuClose') : tr('nav.menuOpen'));
        });
    }

    function initThemeToggle() {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        applyTheme(currentTheme, false);

        const themeToggle = document.getElementById('theme-toggle');
        if (!themeToggle) return;

        themeToggle.addEventListener('click', () => {
            const active = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            applyTheme(active === 'dark' ? 'light' : 'dark', true);
        });
    }

    function initRevealCards() {
        const cards = Array.from(document.querySelectorAll('.reveal-card'));
        if (cards.length === 0) return;

        const prefersReduced =
            window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReduced || !('IntersectionObserver' in window)) {
            cards.forEach((card) => card.classList.add('is-visible'));
            return;
        }

        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
        );

        cards.forEach((card) => observer.observe(card));
    }

    function createStatCard(label, value, extraClass) {
        const card = document.createElement('div');
        card.className = 'stat-card motion-card';

        const valEl = document.createElement('span');
        valEl.className = 'stat-value' + (extraClass ? ' ' + extraClass : '');
        valEl.textContent = value;

        const labelEl = document.createElement('span');
        labelEl.className = 'stat-label';
        labelEl.textContent = label;

        card.appendChild(valEl);
        card.appendChild(labelEl);
        return card;
    }

    function renderStats(data) {
        const statsGrid = document.getElementById('stats-grid');
        const statsError = document.getElementById('stats-error');
        if (!statsGrid || !statsError || !data) return;

        const fragment = document.createDocumentFragment();
        fragment.appendChild(createStatCard(tr('stats.totalVisits'), data.total_visits));
        fragment.appendChild(createStatCard(tr('stats.uniqueUsers'), data.unique_users));
        fragment.appendChild(createStatCard(tr('stats.topPage'), data.top_page));
        fragment.appendChild(createStatCard(tr('stats.avgSession'), data.avg_session));
        fragment.appendChild(createStatCard(tr('stats.monthlyGrowth'), data.monthly_growth, 'stat-value--positive'));
        fragment.appendChild(createStatCard(tr('stats.lastAccess'), data.last_access, 'stat-value--compact'));

        statsGrid.replaceChildren(fragment);
        statsError.classList.add('is-hidden');
    }

    async function loadProjectStats() {
        const statsGrid = document.getElementById('stats-grid');
        const statsError = document.getElementById('stats-error');
        if (!statsGrid || !statsError) return;

        try {
            const response = await fetch('/api/stats', {
                headers: { Accept: 'application/json' }
            });
            if (!response.ok) {
                throw new Error('Error HTTP ' + response.status);
            }
            const data = await response.json();
            if (data.error) {
                throw new Error(data.error);
            }
            cachedStatsData = data;
            renderStats(data);
        } catch (err) {
            statsGrid.classList.add('is-hidden');
            statsError.classList.remove('is-hidden');
            console.error('Error al cargar estadísticas:', err);
        }
    }

    window.addEventListener('carboscan:langchange', () => {
        if (cachedStatsData) {
            renderStats(cachedStatsData);
        }
    });

    function initPrivacyBanner() {
        const banner = document.getElementById('privacy-banner');
        const acceptBtn = document.getElementById('privacy-banner-accept');
        if (!banner || !acceptBtn) return;

        let acknowledged = false;
        try {
            acknowledged = localStorage.getItem('carboscan_notice_ack') === '1';
        } catch (_) {}

        if (!acknowledged) {
            banner.classList.remove('is-hidden');
        }

        acceptBtn.addEventListener('click', () => {
            banner.classList.add('is-hidden');
            try {
                localStorage.setItem('carboscan_notice_ack', '1');
            } catch (_) {}
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        initLanguageToggle();
        initThemeToggle();
        initNavigation();
        initRevealCards();
        initPrivacyBanner();
        loadProjectStats();
    });
})();
