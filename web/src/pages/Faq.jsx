import { Link } from 'react-router-dom';
import { useLang } from '../i18n.jsx';


const QUESTIONS = [1, 2, 3, 4, 5, 6];

export default function Faq() {
  const { t } = useLang();

  return (
    <div className="narrow">
      <p className="crumb"><Link to="/">{t('nav.map')}</Link><span className="sep" aria-hidden="true">›</span><b>{t('faq.crumb')}</b></p>
      <h1>{t('faq.title')}</h1>
      <p className="lead">{t('faq.lead')}</p>

      {QUESTIONS.map((n) => (
        <details className="faq-item" key={n} open={n === 1}>
          <summary>{t(`faq.q${n}`)}</summary>
          <p>{t(`faq.a${n}`)}</p>
        </details>
      ))}

      <section className="about-block">
        <h2>{t('faq.contactTitle')}</h2>
        <p>{t('faq.contactText')}</p>
        <Link className="btn small" to="/contact">{t('faq.contactBtn')}</Link>
      </section>
    </div>
  );
}
