/* global React */
const { useEffect: useEffect_L } = React;

/* ─── Locales for the four non-Hebrew landings ───
   The Hebrew home stays as Hebrew (Hero + Gates). These are simplified
   single-page versions for visitors in EN/FR/ES/YI. No content is hidden:
   the brand verse stays in original Hebrew; the lede uses the audience's
   own language with explicit terminology, never euphemisms. */
const LOCALES = {
  en: {
    code: 'en',
    dir: 'ltr',
    tagline: 'We see you. We hear you. Here.',
    /* Empty — Haredi EN readers know the verse from memory. Translating it
       reads as condescending. Hebrew citation alone is the source of truth. */
    versePullTranslation: '',
    nameLine: 'V\u2019Chai BaHem',
    lede: [
      'V\u2019Chai BaHem (וחי בהם, "and they shall live by them") is a Hebrew\u2011first response center for the LGBT haredi public — ultra-Orthodox Jews who are lesbian, gay, bisexual, or transgender.',
      'We work alongside rabbinic figures and licensed mental-health professionals. The center operates in line with Israeli Ministry of Health guidelines and does not provide, refer to, or endorse "conversion therapy" in any form.',
      'There is a halakhic\u2011psychological library for quiet reading, and a written conversation with our team. Everything is anonymous, with no commitment.',
    ],
    libTitle: 'Library',
    libDesc: 'A quiet halakhic\u2011psychological library. Articles, audio, sources for slow reading.',
    libNote: 'Currently in Hebrew. English articles are in development.',
    libCta: 'Open the library',
    talkTitle: 'Personal conversation',
    talkDesc: 'Write anonymously to our team. No timed appointment, no account.',
    talkNote: 'Form is in Hebrew; you may write your message in English.',
    talkCta: 'Write a message',
    localHotlinesLabel: 'Local hotlines',
    localHotlinesValue: 'coming soon',
    emergencyLabel: 'Immediate help (Israel):',
    backTo: '\u2190 Hebrew',
  },

  fr: {
    code: 'fr',
    dir: 'ltr',
    tagline: 'On vous voit. On vous écoute. Ici.',
    versePullTranslation: '« Et c\u2019est par elles qu\u2019il vivra. » (Lévitique 18, 5)',
    nameLine: 'V\u2019Chai BaHem',
    lede: [
      'V\u2019Chai BaHem (וחי בהם, « et ils vivront par eux ») est un centre de réponses, en hébreu d\u2019abord, pour le public LGBT haredi — juifs ultra\u2011orthodoxes lesbiennes, gays, bisexuels ou transgenres.',
      'Nous travaillons aux côtés de figures rabbiniques et de professionnels de santé mentale agréés. Le centre fonctionne conformément aux directives du ministère israélien de la Santé et ne pratique, n\u2019oriente ni ne cautionne aucune forme de « thérapie de conversion ».',
      'Il existe une bibliothèque halakhique\u2011psychologique pour une lecture posée, et un échange écrit avec notre équipe. Tout est anonyme, sans engagement.',
    ],
    libTitle: 'Bibliothèque',
    libDesc: 'Une bibliothèque halakhique\u2011psychologique. Articles, audio, sources pour une lecture lente.',
    libNote: 'Actuellement en hébreu. Articles en français en préparation.',
    libCta: 'Ouvrir la bibliothèque',
    talkTitle: 'Conversation personnelle',
    talkDesc: 'Écrivez anonymement à notre équipe. Pas de rendez\u2011vous, pas de compte.',
    talkNote: 'Le formulaire est en hébreu ; vous pouvez écrire votre message en français.',
    talkCta: 'Écrire un message',
    localHotlinesLabel: 'Lignes d\u2019écoute locales',
    localHotlinesValue: 'à venir',
    emergencyLabel: 'Urgence immédiate (Israël) :',
    backTo: '\u2190 Hébreu',
  },

  es: {
    code: 'es',
    dir: 'ltr',
    tagline: 'Te vemos. Te escuchamos. Aquí.',
    versePullTranslation: '«Y por ellos vivirá». (Levítico 18:5)',
    nameLine: 'V\u2019Chai BaHem',
    lede: [
      'V\u2019Chai BaHem (וחי בהם, «y por ellos vivirán») es un centro de respuestas, en hebreo en primer lugar, para el público LGBT jaredí — judíos ultraortodoxos lesbianas, gays, bisexuales o transgénero.',
      'Trabajamos junto a figuras rabínicas y profesionales licenciados de salud mental. El centro opera conforme a las directrices del Ministerio de Salud de Israel y no ofrece, deriva ni respalda ninguna forma de «terapia de conversión».',
      'Hay una biblioteca halájica\u2011psicológica para una lectura tranquila, y una conversación escrita con nuestro equipo. Todo es anónimo, sin compromiso.',
    ],
    libTitle: 'Biblioteca',
    libDesc: 'Una biblioteca halájica\u2011psicológica. Artículos, audios y fuentes para lectura pausada.',
    libNote: 'Actualmente en hebreo. Artículos en español en desarrollo.',
    libCta: 'Abrir la biblioteca',
    talkTitle: 'Conversación personal',
    talkDesc: 'Escríbenos de forma anónima. Sin cita programada, sin cuenta.',
    talkNote: 'El formulario está en hebreo; puedes escribir tu mensaje en español.',
    talkCta: 'Escribir un mensaje',
    localHotlinesLabel: 'Líneas de ayuda locales',
    localHotlinesValue: 'próximamente',
    emergencyLabel: 'Ayuda inmediata (Israel):',
    backTo: '\u2190 Hebreo',
  },

  yi: {
    code: 'yi',
    dir: 'rtl',
    tagline: 'מיר זעען דיך. מיר הערן דיך. דאָ.',
    /* Empty — Haredi Yiddish readers know the verse from memory. */
    versePullTranslation: '',
    nameLine: 'וחי בהם',
    lede: [
      'וחי בהם איז אַ צענטער פֿאַר ענטפֿערס פֿאַר דעם להט״בישן חרדישן ציבור — אידן וואָס זענען לעסביש, שװוּל, ביסעקסועל אָדער טראַנסגענדער.',
      'מיר אַרבעטן צוזאַמען מיט רבנים און באַלערנטע פּראָפֿעסיאָנאַלן פֿאַר גײַסטיקער געזונט. דער צענטער אַרבעט לויט די אָנווייזונגען פֿון די ישראלדיקע געזונט־מיניסטעריום, און טוט נישט פּראַקטיקירן אָדער אָנעמפֿעלן קיין ״קאָנווערזיע־טעראַפּיע.״',
      'דאָ איז פֿאַראַן אַ הלכישע־נפֿשישע ביבליאָטעק פֿאַר שטיל לייענען, און אַ פּערזענלעכער שמועס מיט אונדזער שטאַב. אַלץ אַנאָנים, אָן קיין פֿאַרבונד.',
    ],
    libTitle: 'ביבליאָטעק',
    libDesc: 'אַ שטילע הלכישע־נפֿשישע ביבליאָטעק. אַרטיקלען, אוידיאָ, און מקורות.',
    libNote: 'תוכן אויף יידיש און העברעיש שוין דאָ.',
    libCta: 'עפֿן די ביבליאָטעק',
    talkTitle: 'פּערזענלעכער שמועס',
    talkDesc: 'שרײַבט אַנאָנים צו אונדזער שטאַב. קיין באַשטימטער טערמין, קיין חשבון.',
    talkNote: 'די פֿאָרעם איז אויף העברעיש; איר קענט שרײַבן אויף יידיש.',
    talkCta: 'שרײַבט אַ הודעה',
    localHotlinesLabel: 'לאָקאַלע הילף־ליניעס',
    localHotlinesValue: 'באַלד',
    emergencyLabel: 'דרינגלעכע הילף (ישראל):',
    backTo: '\u2192 העברעיש',
  },
};

function LandingGate({ title, desc, note, cta, onOpen, dir }) {
  return (
    <button type="button" className="vh-gate" onClick={onOpen} dir={dir}>
      <span className="vh-gate__corner tr" aria-hidden="true" />
      <span className="vh-gate__corner tl" aria-hidden="true" />
      <span className="vh-gate__corner br" aria-hidden="true" />
      <span className="vh-gate__corner bl" aria-hidden="true" />
      <h2 className="vh-gate__title">{title}</h2>
      <p className="vh-gate__desc">{desc}</p>
      {note && <p className="vh-gate__note">{note}</p>}
      <span className="vh-gate__cta">{cta}</span>
    </button>
  );
}

function Landing({ locale, onNavigate }) {
  const L = LOCALES[locale];
  if (!L) return null;
  const isLTR = L.dir === 'ltr';

  return (
    <div className={'vh-landing ' + (isLTR ? 'vh-landing--ltr' : 'vh-landing--rtl')}
         dir={L.dir} lang={L.code}>
      <section className="vh-hero">
        <div className="container">
          {/* Verse — original Hebrew always RTL, regardless of page direction */}
          <div className="vh-landing__verse" dir="rtl" lang="he">
            <span className="vh-landing__verse-pull">וָחַי בָּהֶם</span>
          </div>
          <div className="vh-hero__source">{L.versePullTranslation}</div>

          {/* Logo — same SVG as Hebrew Hero */}
          <div className="vh-hero__logo vh-hero__logo--anim is-revealed">
            <img
              src={(window.__resources && window.__resources.logo) || "../../assets/logo.svg"}
              alt={L.nameLine}
            />
          </div>

          <h1 className="vh-hero__tagline">{L.tagline}</h1>
          <div className="vh-landing__name" dir="rtl" lang="he">וחי בהם</div>

          <div className="vh-landing__lede">
            {L.lede.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </div>
      </section>

      <section className="vh-gates" aria-label={L.libTitle + ' / ' + L.talkTitle}>
        <div className="container">
          <div className="vh-gates__grid">
            <LandingGate
              dir={L.dir}
              title={L.libTitle}
              desc={L.libDesc}
              note={L.libNote}
              cta={L.libCta}
              onOpen={() => onNavigate('library')}
            />
            <LandingGate
              dir={L.dir}
              title={L.talkTitle}
              desc={L.talkDesc}
              note={L.talkNote}
              cta={L.talkCta}
              onOpen={() => onNavigate('conversation')}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

window.Landing = Landing;
window.LANDING_LOCALES = LOCALES;
