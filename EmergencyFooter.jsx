/* global React, t */

/* Handset line icon for the emergency strip. */
function VhPhoneIcon() {
  return (
    <svg
      className="vh-emergency__icon"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

/* ─── Emergency strip ───
   A calm band above the footer, on every page: one label and three numbers
   as large tap targets. Warm plum, never alarm-red. */
function EmergencyFooter({ locale }) {
  return (
    <aside className="vh-emergency" aria-label={t(locale, 'ui.emergencyAria')}>
      <div className="container">
        <div className="vh-emergency__inner">
          <p className="vh-emergency__label">
            <VhPhoneIcon />
            <span>{t(locale, 'emergency.label')}</span>
          </p>
          <ul className="vh-emergency__list">
            <li><a className="vh-emergency__link" href="tel:1201">{t(locale, 'emergency.eran')}</a></li>
            <li><a className="vh-emergency__link" href="tel:18003633363">{t(locale, 'emergency.natal')}</a></li>
            <li><a className="vh-emergency__link" href="tel:101">{t(locale, 'emergency.mda')}</a></li>
          </ul>
        </div>
        {locale !== 'he' && t(locale, 'emergency.localLabel') && (
          <div className="vh-emergency__local">
            <span className="vh-emergency__local-label">{t(locale, 'emergency.localLabel')}:</span>{' '}
            <span className="vh-emergency__local-value">{t(locale, 'emergency.localValue')}</span>
          </div>
        )}
      </div>
    </aside>
  );
}

/* ─── Footer ───
   Brand + one-line description, the site's pages, and a quiet bottom bar.
   Yiddish is landing-only, so it lists no pages. */
function Footer({ locale, onNavigate }) {
  const go = (id) => (e) => {
    e.preventDefault();
    if (onNavigate) onNavigate(id);
  };

  const hasPages = locale !== 'yi';
  /* The header's six pages, then privacy. (About and Professionals are already
     in the page list, so the footer's own copies of those links are not repeated.) */
  const links = [
    { id: 'home', label: t(locale, 'header.nav.home') },
    { id: 'library', label: t(locale, 'header.nav.library') },
    { id: 'conversation', label: t(locale, 'header.nav.conversation') },
    { id: 'family', label: t(locale, 'header.nav.family') },
    { id: 'professionals', label: t(locale, 'header.nav.professionals') },
    { id: 'about', label: t(locale, 'header.nav.about') },
    { id: 'privacy', label: t(locale, 'footer.linkPrivacy') },
  ];

  const sourceLine = t(locale, 'footer.sourceLine');
  const logo = (window.__resources && (window.__resources.logoReversed || window.__resources.logo)) || 'assets/logo-reversed.svg';

  return (
    <footer className="vh-footer">
      <div className="container">
        <div className={'vh-footer__inner' + (hasPages ? '' : ' vh-footer__inner--brand-only')}>
          <div className="vh-footer__brand">
            <div className="vh-footer__mark">
              <img src={logo} alt="" aria-hidden="true" width="55" height="52" />
              <span className="vh-footer__name" lang="he" dir="rtl">וחי בהם</span>
            </div>
            <p className="vh-footer__about">{t(locale, 'footer.aboutBlurb')}</p>
          </div>

          {hasPages && (
            <nav className="vh-footer__nav" aria-label={t(locale, 'ui.menu')}>
              <ul className="vh-footer__links">
                {links.map((l) => (
                  <li key={l.id}>
                    <a className="vh-footer__link" href={`#${l.id}`} onClick={go(l.id)}>{l.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        <div className="vh-footer__meta">
          <p className="vh-footer__rights">{t(locale, 'footer.rights')}</p>
          {sourceLine && <p className="vh-footer__source">{sourceLine}</p>}
        </div>
      </div>
    </footer>
  );
}

window.EmergencyFooter = EmergencyFooter;
window.Footer = Footer;
