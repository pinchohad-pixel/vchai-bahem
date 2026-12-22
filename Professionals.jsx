/* global React, ResourceCard, t */
const { useState: useState_P } = React;

function JoinNetworkForm({ locale, onSubmit, onBack }) {
  const [name, setName] = useState_P('');
  const [profession, setProfession] = useState_P('');
  const [area, setArea] = useState_P('');
  const [note, setNote] = useState_P('');

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim() || !profession.trim()) return;
    onSubmit({ name, profession, area, note });
  };

  const f = (key) => t(locale, 'professionals.form.' + key);
  const professionOptions = t(locale, 'professionals.form.professionOptions') || [];

  return (
    <form className="vh-form vh-form--sand" onSubmit={submit} noValidate>
      <div className="vh-form__field">
        <label className="vh-label" htmlFor="vh-pro-name">{f('nameLabel')}</label>
        <input
          id="vh-pro-name"
          className="vh-input"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
        />
      </div>
      <div className="vh-form__field">
        <label className="vh-label" htmlFor="vh-pro-profession">{f('professionLabel')}</label>
        <select
          id="vh-pro-profession"
          className="vh-select"
          value={profession}
          onChange={(e) => setProfession(e.target.value)}
        >
          <option value="">{f('professionPlaceholder')}</option>
          {professionOptions.map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>
      <div className="vh-form__field">
        <label className="vh-label" htmlFor="vh-pro-area">{f('areaLabel')}</label>
        <input
          id="vh-pro-area"
          className="vh-input"
          type="text"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          placeholder={f('areaPlaceholder')}
          autoComplete="off"
        />
      </div>
      <div className="vh-form__field">
        <label className="vh-label" htmlFor="vh-pro-note">{f('noteLabel')}</label>
        <textarea
          id="vh-pro-note"
          className="vh-textarea"
          rows={4}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={f('notePlaceholder')}
        />
      </div>
      <div className="vh-form__actions">
        <button type="submit" className="vh-btn vh-btn--primary" disabled={!name.trim() || !profession.trim()}>
          {f('submit')}
        </button>
        <button type="button" className="vh-btn vh-btn--ghost" onClick={onBack}>
          {f('back')}
        </button>
      </div>
    </form>
  );
}

function Professionals({ locale }) {
  const [submitted, setSubmitted] = useState_P(false);

  const clinicalParas = t(locale, 'professionals.clinicalParas') || [];
  const resources = t(locale, 'professionals.resources') || [];
  const halakhicParas = t(locale, 'professionals.halakhicParas') || [];

  return (
    <section className="vh-pro">
      <div className="container">
        <div className="vh-pagehead">
          <h1 className="vh-pagehead__title">{t(locale, 'professionals.title')}</h1>
          <p className="vh-pagehead__lede">{t(locale, 'professionals.lede')}</p>
        </div>

        <section className="vh-pro__section" aria-labelledby="vh-pro-clinical">
          <h2 className="vh-pro__heading" id="vh-pro-clinical">{t(locale, 'professionals.clinicalHeading')}</h2>
          <div className="vh-pro__content vh-prose">
            {clinicalParas.map((p, i) => <p key={'c' + i}>{p}</p>)}
          </div>
        </section>

        <section className="vh-pro__section" aria-labelledby="vh-pro-resources">
          <h2 className="vh-pro__heading" id="vh-pro-resources">{t(locale, 'professionals.resourcesHeading')}</h2>
          <div className="vh-pro__content">
            <ul className="vh-tiles">
              {resources.map((r, i) => (
                <li key={i}>
                  <ResourceCard topic={r.topic} title={r.title} desc={r.desc} cta={r.cta} tone="sage" />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="vh-pro__section" aria-labelledby="vh-pro-join">
          <h2 className="vh-pro__heading" id="vh-pro-join">{t(locale, 'professionals.joinHeading')}</h2>
          <div className="vh-pro__content">
            <div className="vh-prose">
              <p>{t(locale, 'professionals.joinPara')}</p>
            </div>

            {submitted ? (
              <div className="vh-pro__done" role="status">
                <span className="vh-pro__mark" aria-hidden="true">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
                <h3 className="vh-pro__done-title">{t(locale, 'professionals.joinSubmitted.title')}</h3>
                <p className="vh-pro__done-body">{t(locale, 'professionals.joinSubmitted.body')}</p>
              </div>
            ) : (
              <JoinNetworkForm locale={locale} onSubmit={() => setSubmitted(true)} onBack={() => {}} />
            )}
          </div>
        </section>

        <section className="vh-pro__section" aria-labelledby="vh-pro-halakhic">
          <h2 className="vh-pro__heading" id="vh-pro-halakhic">{t(locale, 'professionals.halakhicHeading')}</h2>
          <div className="vh-pro__content vh-prose">
            {halakhicParas.map((p, i) => <p key={'h' + i}>{p}</p>)}
          </div>
        </section>
      </div>
    </section>
  );
}

window.Professionals = Professionals;
