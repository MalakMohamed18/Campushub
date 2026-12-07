import { Link } from 'react-router-dom';
import { useLang } from '../i18n.jsx';

const SECTIONS = ['s1', 's2', 's3', 's4', 's5'];

export default function Legal({ kind = 'terms' }) {
  const { t } = useLang();
  const page = kind === 'privacy' ? 'privacy' : 'terms';

  return (
    <div className="narrow">
      <p className="crumb"><Link to="/">{t('nav.map')}</Link><span className="sep" aria-hidden="true">›</span><b>{t(`legal.${page}Crumb`)}</b></p>
      <h1>{t(`legal.${page}Title`)}</h1>
      <p className="lead">{t(`legal.${page}Lead`)}</p>
      <p className="small">{t('legal.updated')}</p>

      {SECTIONS.map((key) => (
        <section className="about-block" key={key}>
          <h2>{t(`legal.${page}.${key}h`)}</h2>
          <p>{t(`legal.${page}.${key}p`)}</p>
        </section>
      ))}

      <div className="row-actions">
        <Link className="btn ghost" to={page === 'terms' ? '/privacy' : '/terms'}>
          {t(page === 'terms' ? 'legal.privacyTitle' : 'legal.termsTitle')}
        </Link>
        <Link className="btn small" to="/contact">{t('faq.contactBtn')}</Link>
      </div>
    </div>
  );
}
