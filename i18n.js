/* ─── i18n core ───
   Window globals:
     I18N            — per-locale strings, keyed by component scope
     LOCALE_META     — display name + direction + script flag per locale
     parseRoute()    — split a route string into { locale, page }
     buildRoute()    — combine a locale + page into a route string
     swapLocale()    — change the locale of a current route, keeping the page
     t(locale, key)  — read a string from I18N[locale] using a dotted path

   Hebrew (he) and Yiddish (yi) are RTL; en/fr/es are LTR. Yiddish is
   landing-only — only its 'landing' scope is populated.
*/

window.LOCALE_META = {
  he: { code: 'he', dir: 'rtl', name: 'עברית', displayFont: true,  full: true },
  en: { code: 'en', dir: 'ltr', name: 'English',    displayFont: false, full: true },
  fr: { code: 'fr', dir: 'ltr', name: 'Français',   displayFont: false, full: true },
  es: { code: 'es', dir: 'ltr', name: 'Español',    displayFont: false, full: true },
  yi: { code: 'yi', dir: 'rtl', name: 'ייִדיש', displayFont: true,  full: false },
};

window.I18N = {}; // populated by i18n-<locale>.js files

/* Parse a route string into { locale, page }.
     ''            → { locale: 'he', page: 'home' }
     'home'        → { locale: 'he', page: 'home' }
     'library'     → { locale: 'he', page: 'library' }
     'en/home'     → { locale: 'en', page: 'home' }
     'fr/about'    → { locale: 'fr', page: 'about' }
     'yi'          → { locale: 'yi', page: 'landing' }
*/
window.parseRoute = function parseRoute(route) {
  if (!route) return { locale: 'he', page: 'home' };
  if (route === 'yi') return { locale: 'yi', page: 'landing' };
  if (route.indexOf('/') === -1) return { locale: 'he', page: route };
  const parts = route.split('/');
  const locale = parts[0];
  const page = parts.slice(1).join('/') || 'home';
  return { locale, page };
};

window.buildRoute = function buildRoute(locale, page) {
  if (locale === 'yi') return 'yi';
  if (locale === 'he') return page;
  return locale + '/' + page;
};

/* Swap locale while keeping the page. Yiddish always collapses to its
   single landing route; coming back from yi to a full locale lands on home. */
window.swapLocale = function swapLocale(currentRoute, newLocale) {
  const { page } = window.parseRoute(currentRoute);
  if (newLocale === 'yi') return 'yi';
  // The Yiddish landing has no equivalent page elsewhere — go to home.
  const target = (page === 'landing') ? 'home' : page;
  return window.buildRoute(newLocale, target);
};

/* Read a dotted-path string from I18N[locale]. Falls back to Hebrew, then
   to the path itself, so missing keys are visible without breaking layout. */
window.t = function t(locale, path) {
  const dict = window.I18N[locale] || window.I18N.he || {};
  const fallback = window.I18N.he || {};
  const parts = path.split('.');
  const walk = (obj) => {
    let cur = obj;
    for (let i = 0; i < parts.length; i++) {
      if (cur == null) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  };
  const v = walk(dict);
  if (v !== undefined && v !== null) return v;
  const fv = walk(fallback);
  if (fv !== undefined && fv !== null) return fv;
  return path;
};
