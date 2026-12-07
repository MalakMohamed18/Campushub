import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import { useLang } from '../i18n.jsx';

export default function About() {
  const { t } = useLang();
  return (
    <div className="narrow">
      <p className="crumb"><Link to="/">{t('nav.map')}</Link><span className="sep" aria-hidden="true">›</span><b>{t('about.crumb')}</b></p>
      <h1>{t('about.title')}</h1>
      <p className="lead">{t('about.lead')}</p>
      <Reveal as="section" className="about-block">
        <h2>{t('about.whyTitle')}</h2>
        <p>{t('about.whyText')}</p>
      </Reveal>
      <Reveal as="section" delay={80} className="about-block">
        <h2>{t('about.safeTitle')}</h2>
        <p>{t('about.safeText')}</p>
      </Reveal>
    </div>
  );
}