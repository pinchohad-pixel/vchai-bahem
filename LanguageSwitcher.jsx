/* global React, LOCALE_META */
const { useState } = React;

function LanguageSwitcher({ current, onChange }) {
  return (
    <div className="vh-lang" role="group" aria-label="Choose language">
      {Object.values(LOCALE_META).map((l) => (
        <button
          key={l.code}
          type="button"
          className={
            'vh-lang__btn' +
            (current === l.code ? ' is-active' : '') +
            (l.displayFont ? ' is-display' : '')
          }
          onClick={() => onChange && onChange(l.code)}
          aria-pressed={current === l.code}
          lang={l.code}
        >
          {l.name}
        </button>
      ))}
    </div>
  );
}

window.LanguageSwitcher = LanguageSwitcher;
