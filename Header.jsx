/* global React, LanguageSwitcher, t */

function Header({ currentPage, onNavigate, locale, onLangChange }) {
  const nav = [
    { id: 'home', label: t(locale, 'header.nav.home') },
    { id: 'library', label: t(locale, 'header.nav.library') },
    { id: 'conversation', label: t(locale, 'header.nav.conversation') },
    { id: 'family', label: t(locale, 'header.nav.family') },
    { id: 'professionals', label: t(locale, 'header.nav.professionals') },
    { id: 'about', label: t(locale, 'header.nav.about') },
  ];
  // On Yiddish (landing-only) the brand wordmark still navigates home logically.
  return (
    <header className="vh-header">
      <div className="container">
        <div className="vh-header__inner">
          <button
            type="button"
            className="vh-header__logo"
            onClick={() => onNavigate('home')}
            aria-label={t(locale, 'header.logoAria')}
          >
            <img
              src={(window.__resources && window.__resources.logo) || "../../assets/logo.svg"}
              alt=""
              aria-hidden="true"
            />
            <span className="vh-header__logo-text" lang="he" dir="rtl">וחי בהם</span>
          </button>
          {locale !== 'yi' && (
            <nav className="vh-nav" aria-label={t(locale, 'header.nav.home')}>
              {nav.map((n) => (
                <a
                  key={n.id}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(n.id);
                  }}
                  href={`#${n.id}`}
                  className={currentPage === n.id ? 'is-active' : ''}
                >
                  {n.label}
                </a>
              ))}
            </nav>
          )}
          <LanguageSwitcher current={locale} onChange={onLangChange} />
        </div>
      </div>
    </header>
  );
}

window.Header = Header;
