/* global React, t */

function EmergencyFooter({ locale }) {
  return (
    <div className="vh-emergency" role="complementary" aria-label="Emergency phone numbers">
      <div className="container">
        <div className="vh-emergency__inner">
          <span className="vh-emergency__label">{t(locale, 'emergency.label')}</span>
          <a href="tel:1201">{t(locale, 'emergency.eran')}</a>
          <span className="vh-emergency__dot">·</span>
          <a href="tel:18003633363">{t(locale, 'emergency.natal')}</a>
          <span className="vh-emergency__dot">·</span>
          <a href="tel:101">{t(locale, 'emergency.mda')}</a>
        </div>
        {locale !== 'he' && t(locale, 'emergency.localLabel') && (
          <div className="vh-emergency__local">
            <span className="vh-emergency__local-label">{t(locale, 'emergency.localLabel')}:</span>{' '}
            <span className="vh-emergency__local-value">{t(locale, 'emergency.localValue')}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function Footer({ locale, onNavigate }) {
  const go = (id) => (e) => {
    e.preventDefault();
    if (onNavigate) onNavigate(id);
  };
  return (
    <footer className="vh-footer">
      <div className="container">
        <div className="vh-footer__inner">
          <p className="vh-footer__about">{t(locale, 'footer.aboutBlurb')}</p>
          <div className="vh-footer__meta">
            <div className="vh-footer__links">
              <a href="#privacy" onClick={go('privacy')}>{t(locale, 'footer.linkPrivacy')}</a>
              <span className="vh-footer__dot">·</span>
              <a href="#about" onClick={go('about')}>{t(locale, 'footer.linkAbout')}</a>
              <span className="vh-footer__dot">·</span>
              <a href="#professionals" onClick={go('professionals')}>{t(locale, 'footer.linkProfessionals')}</a>
            </div>
            <div style={{ marginTop: 12 }}>
              {t(locale, 'footer.rights')}
              <br />
              {t(locale, 'footer.sourceLine')}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function About({ locale }) {
  const paras = t(locale, 'about.paras') || [];
  const teamParas = t(locale, 'about.teamParas') || [];
  const budgetRaw = t(locale, 'about.budgetParas');
  const budgetParas = Array.isArray(budgetRaw) ? budgetRaw : [];
  return (
    <section className="vh-article">
      <div className="container narrow">
        <div className="vh-section-head" style={{ marginBottom: 28 }}>
          <span className="vh-section-head__corner tr" />
          <span className="vh-section-head__corner tl" />
          <span className="vh-section-head__corner br" />
          <span className="vh-section-head__corner bl" />
          <h2>{t(locale, 'about.title')}</h2>
        </div>

        <blockquote className="vh-article__epigraph">
          <p lang="he" dir="rtl">
            {t(locale, 'hero.verseLine')}{' '}
            <strong style={{ color: 'var(--ink-body)', fontWeight: 700 }}>
              {t(locale, 'hero.verseEmph')}
            </strong>
          </p>
          <cite>{t(locale, 'hero.source')}</cite>
        </blockquote>

        <div className="vh-article__body">
          {paras.map((p, i) => <p key={'p' + i}>{p}</p>)}
          <h3>{t(locale, 'about.teamHeading')}</h3>
          {teamParas.map((p, i) => <p key={'tp' + i}>{p}</p>)}
          {budgetParas.length > 0 && <h3>{t(locale, 'about.budgetHeading')}</h3>}
          {budgetParas.map((p, i) => <p key={'bp' + i}>{p}</p>)}
        </div>
      </div>
    </section>
  );
}

window.EmergencyFooter = EmergencyFooter;
window.Footer = Footer;
window.About = About;
