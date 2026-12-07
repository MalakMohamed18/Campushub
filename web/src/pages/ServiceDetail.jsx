import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { SERVICES, serviceById, zoneById } from '@campushub/shared';
import Reveal from '../components/Reveal.jsx';
import Stars from '../components/Stars.jsx';
import { useAuth } from '../AuthContext.jsx';
import { isFavorite, ratingSummary, toggleFavorite } from '../lib/store.js';
import { useLang } from '../i18n.jsx';

export default function ServiceDetail() {
  const { t, tx } = useLang();
  const { id } = useParams();
  const service = serviceById(id);
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [saved, setSaved] = useState(() => isFavorite(id));
  useEffect(() => {
    setSaved(isFavorite(id));
  }, [id]);

  if (!service) {
    return (
      <div className="narrow">
        <h1>{t('detail.notFound')}</h1>
        <p>{t('detail.notFoundText')}</p>
        <Link className="btn" to="/services">{t('detail.back')}</Link>
      </div>
    );
  }

  const zone = zoneById(service.zone);
  const related = SERVICES.filter((s) => s.zone === service.zone && s.id !== service.id).slice(0, 3);
  const rating = ratingSummary(service.id);

  const save = () => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(location.pathname)}`);
      return;
    }
    setSaved(toggleFavorite(service.id).includes(service.id));
  };

  return (
    <div className="detail" style={{ '--c': zone.color }}>
      <p className="crumb">
        <Link to="/">{t('nav.map')}</Link><span className="sep" aria-hidden="true">›</span><Link to={`/services?zone=${zone.id}`}>{tx(zone.name)}</Link><span className="sep" aria-hidden="true">›</span><b>{tx(service.title)}</b>
      </p>
      <div className="detail-grid">
        <Reveal className="detail-main">
          <span className="tag">{tx(zone.category)}</span>
          <h1>{tx(service.title)}</h1>
          <p className="rating-line">
            <Stars value={rating.avg} />
            <span className="small">
              {rating.count ? t('reviews.based', { n: rating.count }) : t('reviews.none')}
            </span>
            <Link to={`/services/${service.id}/reviews`}>{t('reviews.crumb')}</Link>
          </p>

          <p className="lead">{tx(service.blurb)}</p>
          <dl className="facts">
            <div><dt>{t('detail.seller')}</dt><dd>{tx(service.seller)}</dd></div>
            <div><dt>{t('detail.price')}</dt><dd><b>{service.price}</b> {tx(service.unit)}</dd></div>
            <div><dt>{t('detail.when')}</dt><dd>{t('when.' + service.when)}</dd></div>
            <div><dt>{t('detail.zone')}</dt><dd>{tx(zone.name)}</dd></div>
          </dl>
          <div className="row-actions">
            <Link className="btn big" to={`/request/${service.id}`}>{t('detail.request')}</Link>
            <button className="btn big ghost" aria-pressed={saved} onClick={save}>
              {saved ? '♥' : '♡'} {saved ? t('fav.saved') : t('fav.save')}
            </button>
          </div>
          <p className="small">{t('detail.note')}</p>
        </Reveal>
        <Reveal delay={120} className="detail-side">
          <h2>{t('detail.more', { zone: tx(zone.name) })}</h2>
          <ul>
            {related.map((s) => (
              <li key={s.id}>
                <Link to={`/services/${s.id}`}>{tx(s.title)}</Link>
                <span>{s.price} {tx(s.unit)}</span>
              </li>
            ))}
            {related.length === 0 && <li className="small">{t('detail.nothing')}</li>}
          </ul>
        </Reveal>
      </div>
    </div>
  );
}
