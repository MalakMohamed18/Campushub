import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ZONES, matchServices, zoneById } from '@campushub/shared';
import Reveal from '../components/Reveal.jsx';
import { useLang } from '../i18n.jsx';

export default function MatchMe() {
  const { t, tx } = useLang();
  const steps = [t('match.q1'), t('match.q2'), t('match.q3')];
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ need: '', budget: 150, when: 'weekday' });
  const [results, setResults] = useState(null);

  const pick = (patch) => setAnswers((a) => ({ ...a, ...patch }));

  function run() {
    setResults(matchServices(answers));
    setStep(3);
  }

  function restart() {
    setResults(null);
    setStep(0);
    setAnswers({ need: '', budget: 150, when: 'weekday' });
  }

  return (
    <div className="narrow match">
      <p className="crumb"><Link to="/">{t('nav.map')}</Link><span className="sep" aria-hidden="true">›</span><b>{t('match.crumb')}</b></p>
      <h1>{t('match.title')}</h1>
      <p className="lead">{t('match.lead')}</p>

      {step < 3 && (
        <>
          <ol className="progress" aria-label={t('match.step', { a: step + 1 })}>
            {steps.map((label, i) => (
              <li key={label} className={i === step ? 'on' : i < step ? 'done' : ''}>
                <span>{i + 1}</span>{label}
              </li>
            ))}
          </ol>

          <div className="panel" key={step}>
            {step === 0 && (
              <>
                <h2>{t('match.q1')}</h2>
                <div className="zone-grid">
                  {ZONES.map((z) => (
                    <button key={z.id} className={`zone-btn ${answers.need === z.id ? 'on' : ''}`} style={{ '--c': z.color }}
                      onClick={() => { pick({ need: z.id }); setStep(1); }}>
                      <b>{tx(z.name)}</b>
                      <small>{tx(z.category)}</small>
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h2>{t('match.q2')}</h2>
                <input type="range" min="20" max="500" step="10" value={answers.budget}
                  onChange={(e) => pick({ budget: Number(e.target.value) })} aria-label={t('match.q2')} />
                <p className="budget">{answers.budget} {t('currency')}</p>
                <div className="row-actions">
                  <button className="btn ghost" onClick={() => setStep(0)}>{t('match.back')}</button>
                  <button className="btn" onClick={() => setStep(2)}>{t('match.next')}</button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2>{t('match.q3')}</h2>
                <div className="zone-grid three">
                  {[['weekday', t('when.weekday')], ['weekend', t('when.weekend')], ['anytime', t('when.anytime')]].map(([v, label]) => (
                    <button key={v} className={`zone-btn ${answers.when === v ? 'on' : ''}`} style={{ '--c': '#14183D' }}
                      onClick={() => pick({ when: v })}>{label}</button>
                  ))}
                </div>
                <div className="row-actions">
                  <button className="btn ghost" onClick={() => setStep(1)}>{t('match.back')}</button>
                  <button className="btn big" onClick={run}>{t('match.show')}</button>
                </div>
              </>
            )}
          </div>
        </>
      )}

      {step === 3 && results && (
        <div className="results">
          <div className="results-head">
            <h2>{t('match.fits', { n: results.length })}</h2>
            <button className="linkbtn" onClick={restart}>{t('match.restart')}</button>
          </div>
          {results.length === 0 && <p>{t('match.none')}</p>}
          {results.map((s, i) => (
            <Reveal as="article" key={s.id} delay={i * 80} className="row" style={{ '--c': zoneById(s.zone).color }}>
              <div className="tile"><span>{s.score}</span></div>
              <div className="info">
                <small className="tag">{tx(zoneById(s.zone).category)}</small>
                <h3><Link to={`/services/${s.id}`}>{tx(s.title)}</Link></h3>
                <p>{s.why.map((k) => t(k)).join(' · ')}</p>
              </div>
              <div className="price"><b>{s.price}</b> {tx(s.unit)}</div>
              <Link className="btn small" to={`/request/${s.id}`}>{t('services.request')}</Link>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
