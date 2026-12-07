import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { serviceById } from '@campushub/shared';
import { useLang } from '../i18n.jsx';

const STATUS_KEY = { new: 'myReq.statusNew', accepted: 'myReq.statusAccepted', done: 'myReq.statusDone' };

export default function MyRequests() {
  const { t, tx } = useLang();
  const [rows, setRows] = useState([]);
  const [state, setState] = useState('loading');

  useEffect(() => {
    api.myRequests()
      .then((d) => { setRows(d); setState('ready'); })
      .catch(() => setState('error'));
  }, []);

  return (
    <div className="narrow">
      <p className="crumb"><Link to="/account">{t('nav.account')}</Link><span className="sep" aria-hidden="true">›</span><b>{t('myReq.crumb')}</b></p>
      <h1>{t('myReq.title')}</h1>
      {state === 'loading' && <p>{t('myReq.loading')}</p>}
      {state === 'error' && <p className="notice">{t('myReq.error')}</p>}
      {state === 'ready' && rows.length === 0 && (
        <div className="empty">
          <p>{t('myReq.empty')}</p>
          <Link className="btn small" to="/services">{t('myReq.find')}</Link>
        </div>
      )}
      <div className="rows">
        {rows.map((r) => {
          const s = serviceById(r.serviceId);
          return (
            <article key={r.id} className="row plain">
              <div className="info">
                <small className="tag">{s ? tx(s.title) : `#${r.serviceId}`}</small>
                <h3>{r.message.slice(0, 70)}{r.message.length > 70 ? '…' : ''}</h3>
                <p>{new Date(r.createdAt).toLocaleString()} · {t('when.' + r.when)}</p>
              </div>
              <span className={`badge ${r.status}`}>{t(STATUS_KEY[r.status] || r.status)}</span>
            </article>
          );
        })}
      </div>
    </div>
  );
}
