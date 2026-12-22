/* global React, t */

function About({ locale }) {
  const paras = t(locale, 'about.paras') || [];
  const teamParas = t(locale, 'about.teamParas') || [];
  const budgetRaw = t(locale, 'about.budgetParas');
  const budgetParas = Array.isArray(budgetRaw) ? budgetRaw : [];
  return (
    <section className="vh-about">
      <div className="container narrow">
        <div className="vh-pagehead">
          <h1 className="vh-pagehead__title">{t(locale, 'about.title')}</h1>
        </div>

        <blockquote className="vh-about__epigraph">
          <p className="vh-about__verse" lang="he" dir="rtl">
            {t(locale, 'hero.verseLine')}{' '}
            <strong className="vh-about__verse-emph">
              {t(locale, 'hero.verseEmph')}
            </strong>
          </p>
          <cite className="vh-about__cite">{t(locale, 'hero.source')}</cite>
        </blockquote>

        <div className="vh-about__body vh-prose">
          {paras.map((p, i) => <p key={'p' + i}>{p}</p>)}
          <h2>{t(locale, 'about.teamHeading')}</h2>
          {teamParas.map((p, i) => <p key={'tp' + i}>{p}</p>)}
          {budgetParas.length > 0 && <h2>{t(locale, 'about.budgetHeading')}</h2>}
          {budgetParas.map((p, i) => <p key={'bp' + i}>{p}</p>)}
        </div>
      </div>
    </section>
  );
}

window.About = About;
