import { useState } from 'react';
import { Link } from 'react-router-dom';
import { serviceById, zoneById } from '@campushub/shared';
import { getFavorites, toggleFavorite } from '../lib/store.js';
import { useLang } from '../i18n.jsx';

export default function Favorites() {
  const { t, tx } = useLang();
  const [ids, setIds] = useState(() => getFavorites());
  const rows = ids.map((id) => serviceById(id)).filter(Boolean);
  const total = rows.reduce((sum, s) => sum + s.price, 0);
  const remove = (id) => setIds(toggleFavorite(id));

  return (
    <div className="list">
      <p className="crumb"><Link to="/account">{t('nav.account')}</Link><span className="sep" aria-hidden="true">›</span><b>{t('fav.crumb')}</b></p>
      <h1>{t('fav.title')} <span className="count">{rows.length}</span></h1>
      <p className="lead">{t('fav.lead')}</p>
      <p className="small">{t('fav.demo')}</p>

      {rows.length === 0 ? (
        <div className="empty">
          <p>{t('fav.empty')}</p>
          <Link className="btn small" to="/services">{t('fav.browse')}</Link>
        </div>
      ) : (
        <>
          <div className="rows">
            {rows.map((s) => {
              const zone = zoneById(s.zone);
              return (
                <article className="row" key={s.id} style={{ '--c': zone.color }}>
                  <div className="tile"><span>{String(s.id).padStart(2, '0')}</span></div>
                  <div className="info">
                    <small className="tag">{tx(zone.category)}</small>
                    <h3><Link to={`/services/${s.id}`}>{tx(s.title)}</Link></h3>
                    <p>{t('services.by')} {tx(s.seller)} · {t('when.' + s.when)}</p>
                  </div>
                  <div className="price"><b>{s.price}</b> {tx(s.unit)}</div>
                  <button className="btn small ghost" onClick={() => remove(s.id)}>{t('fav.remove')}</button>
                </article>
              );
            })}
          </div>
          <p className="total">{t('fav.total')}: <b>{total}</b> {t('currency')}</p>
          <Link className="btn ghost small" to="/services">{t('fav.browse')}</Link>
        </>
      )}
    </div>
  );
}
