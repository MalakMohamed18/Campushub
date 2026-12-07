import { Link } from 'react-router-dom';
import CampusMap from '../components/CampusMap.jsx';
import Reveal from '../components/Reveal.jsx';
import { useZones } from './useZones.js';
import { useCountUp, useReveal } from '../lib/useReveal.js';
import { SERVICES } from '@campushub/shared';
import { useLang } from '../i18n.jsx';

function Stat({ value, label }) {
  const [ref, shown] = useReveal();
  const n = useCountUp(value, shown);
  return (
    <li ref={ref}>
      <b>{n}</b>
      {label}
    </li>
  );
}

export default function Home() {
  const { t, tx } = useLang();
  const zones = useZones();
  const total = zones.reduce((sum, z) => sum + z.count, 0);

  return (
    <div className="home">
      <section className="hero">
        <p className="eyebrow">{t('home.eyebrow')}</p>
        <h1>
          {t('home.title1')}
          <br />
          {t('home.title2')} <em>{t('home.title3')}</em>
        </h1>
        <p className="lead">{t('home.lead')}</p>
        <form className="search" action="#/services">
          <input name="q" placeholder={t('home.searchPlaceholder')} aria-label={t('home.search')} />
          <button className="btn">{t('home.search')}</button>
        </form>
        <ul className="stats">
          <Stat value={total} label={t('home.offers')} />
          <Stat value={zones.length} label={t('home.zones')} />
          <Stat value={340} label={t('home.students')} />
        </ul>
      </section>

      <section className="mapwrap">
        <CampusMap zones={zones} />
        <p className="hint">{t('home.hint')}</p>
      </section>

      <section className="zonelist" aria-label={t('services.zones')}>
        {zones.map((z) => (
          <Link key={z.id} className="chip" to={`/services?zone=${z.id}`} style={{ '--c': z.color }}>
            <i aria-hidden="true" />
            <span>
              {tx(z.name)}
              <small>{tx(z.category)}</small>
            </span>
            <b>{z.count}</b>
          </Link>
        ))}
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((k) => (
            <span key={k}>{t('home.marquee')}&nbsp;</span>
          ))}
        </div>
      </div>

      <section className="steps">
        <Reveal as="h2">{t('home.how')}</Reveal>
        <ol>
          {[
            ['home.step1t', 'home.step1p'],
            ['home.step2t', 'home.step2p'],
            ['home.step3t', 'home.step3p'],
          ].map(([title, text], i) => (
            <Reveal as="li" key={title} delay={i * 90}>
              <span className="step-n">{i + 1}</span>
              <h3>{t(title)}</h3>
              <p>{t(text)}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="cta">
        <Reveal>
          <h2>{t('home.ctaTitle')}</h2>
          <p>{t('home.ctaText')}</p>
          <Link className="btn big" to="/match">{t('home.ctaBtn')}</Link>
        </Reveal>
        <Reveal delay={120} className="cta-side">
          <p className="small">{t('home.popular')}</p>
          <ul>
            {SERVICES.slice(0, 3).map((s) => (
              <li key={s.id}>
                <Link to={`/services/${s.id}`}>{tx(s.title)}</Link>
                <span>{s.price} {tx(s.unit)}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </div>
  );
}
