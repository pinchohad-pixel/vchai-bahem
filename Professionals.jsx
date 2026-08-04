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
    <form className="vh-form" onSubmit={submit} noValidate>
      <div className="vh-field">
        <label htmlFor="vh-pro-name">{f('nameLabel')}</label>
        <input
          id="vh-pro-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
        />
      </div>
      <div className="vh-field">
        <label htmlFor="vh-pro-profession">{f('professionLabel')}</label>
        <select
          id="vh-pro-profession"
          value={profession}
          onChange={(e) => setProfession(e.target.value)}
        >
          <option value="">{f('professionPlaceholder')}</option>
          {professionOptions.map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>
      <div className="vh-field">
        <label htmlFor="vh-pro-area">{f('areaLabel')}</label>
        <input
          id="vh-pro-area"
          type="text"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          placeholder={f('areaPlaceholder')}
          autoComplete="off"
        />
      </div>
      <div className="vh-field">
        <label htmlFor="vh-pro-note">{f('noteLabel')}</label>
        <textarea
          id="vh-pro-note"
          rows={4}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={f('notePlaceholder')}
        />
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <button type="submit" className="vh-btn" disabled={!name.trim() || !profession.trim()}>
          {f('submit')}
        </button>
        <button type="button" className="vh-btn vh-btn--quiet" onClick={onBack}>
          {f('back')}
        </button>
      </div>
    </form>
  );
}

function ProSubhead({ children }) {
  return (
    <h3 style={{
      fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 26,
      lineHeight: 1.32, color: 'var(--ink-deep)', letterSpacing: 0,
      margin: '0 0 14px',
    }}>{children}</h3>
  );
}

function ProProse({ children }) {
  return (
    <p style={{
      fontFamily: 'var(--font-body)', fontSize: 17, lineHeight: 1.85,
      color: 'var(--ink-body)', letterSpacing: 0, margin: '0 0 20px',
      maxWidth: '62ch',
    }}>{children}</p>
  );
}

function ProDivider() {
  return (
    <div className="vh-divider" aria-hidden="true">
      <div className="vh-divider__rule" />
      <div className="vh-divider__diamond" />
      <div className="vh-divider__rule" />
    </div>
  );
}

function Professionals({ locale }) {
  const [submitted, setSubmitted] = useState_P(false);

  const clinicalParas = t(locale, 'professionals.clinicalParas') || [];
  const resources = t(locale, 'professionals.resources') || [];
  const halakhicParas = t(locale, 'professionals.halakhicParas') || [];

  return (
    <section className="vh-page">
      <div className="container narrow">
        <div className="vh-section-head" style={{ marginBottom: 28 }}>
          <span className="vh-section-head__corner tr" />
          <span className="vh-section-head__corner tl" />
          <span className="vh-section-head__corner br" />
          <span className="vh-section-head__corner bl" />
          <h2>{t(locale, 'professionals.title')}</h2>
        </div>

        <p style={{
          fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 21,
          lineHeight: 1.55, color: 'var(--ink-body)', margin: '0 0 8px',
          letterSpacing: 0, maxWidth: 640,
        }}>{t(locale, 'professionals.lede')}</p>

        <ProDivider />

        <ProSubhead>{t(locale, 'professionals.clinicalHeading')}</ProSubhead>
        {clinicalParas.map((p, i) => <ProProse key={'c' + i}>{p}</ProProse>)}

        <ProDivider />

        <ProSubhead>{t(locale, 'professionals.resourcesHeading')}</ProSubhead>
        <ul className="vh-libgrid" style={{ marginTop: 4 }}>
          {resources.map((r, i) => (
            <li key={i}>
              <ResourceCard topic={r.topic} title={r.title} desc={r.desc} cta={r.cta} onOpen={() => {}} />
            </li>
          ))}
        </ul>

        <ProDivider />

        <ProSubhead>{t(locale, 'professionals.joinHeading')}</ProSubhead>
        <ProProse>{t(locale, 'professionals.joinPara')}</ProProse>

        {submitted ? (
          <div className="vh-form" style={{ textAlign: 'center', padding: 36 }}>
            <div className="vh-submitted__mark" aria-hidden="true" style={{ marginInline: 'auto' }}>◇</div>
            <h4 style={{
              fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 24,
              color: 'var(--ink-deep)', letterSpacing: 0, margin: '4px 0 8px',
            }}>{t(locale, 'professionals.joinSubmitted.title')}</h4>
            <p style={{
              fontFamily: 'var(--font-display)', fontWeight: 300, fontSize: 17,
              color: 'var(--ink-body)', margin: '0 auto', maxWidth: 440, lineHeight: 1.55,
            }}>{t(locale, 'professionals.joinSubmitted.body')}</p>
          </div>
        ) : (
          <JoinNetworkForm locale={locale} onSubmit={() => setSubmitted(true)} onBack={() => {}} />
        )}

        <ProDivider />

        <ProSubhead>{t(locale, 'professionals.halakhicHeading')}</ProSubhead>
        {halakhicParas.map((p, i) => <ProProse key={'h' + i}>{p}</ProProse>)}
      </div>
    </section>
  );
}

window.Professionals = Professionals;
