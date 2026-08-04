/* global React, t */

function PrivacyQA({ q, paras }) {
  return (
    <section className="vh-qa">
      <h3 className="vh-qa__q">{q}</h3>
      <div className="vh-qa__a">
        {paras.map((p, i) => (
          <p key={i} dangerouslySetInnerHTML={{ __html: p }} />
        ))}
      </div>
    </section>
  );
}

function Privacy({ locale }) {
  const qa = t(locale, 'privacy.qa') || [];
  return (
    <section className="vh-page">
      <div className="container narrow">
        <div className="vh-section-head" style={{ marginBottom: 28 }}>
          <span className="vh-section-head__corner tr" />
          <span className="vh-section-head__corner tl" />
          <span className="vh-section-head__corner br" />
          <span className="vh-section-head__corner bl" />
          <h2>{t(locale, 'privacy.title')}</h2>
        </div>

        <p style={{
          fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 21,
          lineHeight: 1.55, color: 'var(--ink-body)', margin: '0 0 8px',
          letterSpacing: 0, maxWidth: 640,
        }}>{t(locale, 'privacy.lede')}</p>

        <div className="vh-divider" aria-hidden="true">
          <div className="vh-divider__rule" />
          <div className="vh-divider__diamond" />
          <div className="vh-divider__rule" />
        </div>

        {qa.map((item, i) => (
          <PrivacyQA key={i} q={item.q} paras={item.a || []} />
        ))}

        <div className="vh-divider" aria-hidden="true" style={{ margin: '40px 0 16px' }}>
          <div className="vh-divider__rule" />
          <div className="vh-divider__diamond" />
          <div className="vh-divider__rule" />
        </div>

        <p style={{
          fontFamily: 'var(--font-display)', fontStyle: 'italic',
          fontSize: 14, color: 'var(--ink-soft)', margin: 0,
        }}>{t(locale, 'privacy.updatedLine')}</p>
      </div>
    </section>
  );
}

window.Privacy = Privacy;
