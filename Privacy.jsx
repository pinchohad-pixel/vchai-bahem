/* global React, t */

function PrivacyQA({ q, paras }) {
  return (
    <section className="vh-privacy__item">
      <h2 className="vh-privacy__q">{q}</h2>
      <div className="vh-privacy__a vh-prose">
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
    <section className="vh-privacy">
      <div className="container narrow">
        <div className="vh-pagehead">
          <h1 className="vh-pagehead__title">{t(locale, 'privacy.title')}</h1>
          <p className="vh-pagehead__lede">{t(locale, 'privacy.lede')}</p>
        </div>

        <div className="vh-privacy__list">
          {qa.map((item, i) => (
            <PrivacyQA key={i} q={item.q} paras={item.a || []} />
          ))}
        </div>

        <p className="vh-privacy__updated">{t(locale, 'privacy.updatedLine')}</p>
      </div>
    </section>
  );
}

window.Privacy = Privacy;
