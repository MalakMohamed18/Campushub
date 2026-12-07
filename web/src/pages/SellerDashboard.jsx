import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { serviceById } from '@campushub/shared';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../lib/api.js';
import { useLang } from '../i18n.jsx';


const STATUS_KEY = { new: 'seller.statusNew', accepted: 'seller.statusAccepted', declined: 'seller.statusDeclined' };
const TABS = ['all', 'new', 'accepted', 'declined'];

export default function SellerDashboard() {
  const { t, tx, lang } = useLang();
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [state, setState] = useState('loading'); 
  const [tab, setTab] = useState('all');
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    setState('loading');
    api.incoming()
      .then((data) => { setRows(data); setState('ready'); })
      .catch((err) => setState(err?.status === 403 ? 'forbidden' : 'error'));
  }, []);
  useEffect(load, [load]);

  async function change(id, status) {
    const before = rows;
    setNotice('');
    setRows(rows.map((r) => (r.id === id ? { ...r, status } : r)));
    try {
      await api.setRequestStatus(id, status);
    } catch (err) {
      setRows(before);
      setNotice(t('seller.statusError'));
    }
  }

  const count = (status) => rows.filter((r) => r.status === status).length;
  const shown = tab === 'all' ? rows : rows.filter((r) => r.status === tab);

  const value = rows
    .filter((r) => r.status === 'accepted')
    .reduce((sum, r) => {
      const s = serviceById(r.serviceId);
      return sum + (s ? s.price : 0);
    }, 0);

  const date = (iso) => (iso ? new Date(iso).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB') : '');

  return (
    <div className="list">
      <p className="crumb"><Link to="/account">{t('nav.account')}</Link><span className="sep" aria-hidden="true">›</span><b>{t('seller.crumb')}</b></p>
      <h1>{t('seller.title')}</h1>
      <p className="lead">{t('seller.lead')}</p>
      <p className="small">
        {t('seller.who').split('{name}')[0]}
        <bdi>{user?.name || user?.email || ''}</bdi>
        {t('seller.who').split('{name}')[1]}
      </p>
      <div className="cards mini">
        <div className="card"><h2>{count('new')}</h2><p>{t('seller.statNew')}</p></div>
        <div className="card"><h2>{count('accepted')}</h2><p>{t('seller.statAccepted')}</p></div>
        <div className="card"><h2>{count('declined')}</h2><p>{t('seller.statDeclined')}</p></div>
        <div className="card"><h2>{value}</h2><p>{t('seller.statValue')}</p></div>
      </div>
      <div className="tabs" role="tablist" aria-label={t('seller.title')}>
        {TABS.map((key) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            className={tab === key ? 'on' : ''}
            onClick={() => setTab(key)}
          >
            {t('seller.' + key)} <b>{key === 'all' ? rows.length : count(key)}</b>
          </button>
        ))}
      </div>

      {notice && <p className="error" role="alert">{notice}</p>}

      {state === 'loading' && <p>{t('seller.loading')}</p>}
      {state === 'forbidden' && (
        <div className="empty">
          <p className="notice">{t('gate.notAdminText')}</p>
          <Link className="btn small" to="/">{t('gate.notAdminHome')}</Link>
        </div>
      )}

      {state === 'error' && (
        <div className="empty">
          <p className="notice">{t('seller.error')}</p>
          <button className="btn small" onClick={load}>{t('seller.retry')}</button>
        </div>
      )}

      {state === 'ready' && rows.length === 0 && (
        <div className="empty">
          <p>{t('seller.empty')}</p>
          <p className="small">{t('seller.emptyHint')}</p>
          <Link className="btn small" to="/post">{t('nav.post')}</Link>
        </div>
      )}

      {state === 'ready' && rows.length > 0 && shown.length === 0 && (
        <div className="empty"><p>{t('seller.emptyTab')}</p></div>
      )}

      <div className="rows">
        {state === 'ready' && shown.map((r) => {
          const service = serviceById(r.serviceId);
          return (
            <article className="req" key={r.id}>
              <div className="req-top">
                <small className="tag">{r.serviceTitle || (service ? tx(service.title) : t('seller.yourOffer'))}</small>
                <span className={`badge ${r.status}`}>{t(STATUS_KEY[r.status] || r.status)}</span>
              </div>
              <h3 dir="auto">{r.message}</h3>
              <p className="small">
                {t('seller.from')} {r.name} · {r.email} · {t('seller.needed')} {t('when.' + r.when)} · {date(r.createdAt)}
              </p>
              <div className="row-actions">
                {r.status !== 'accepted' && (
                  <button className="btn small" onClick={() => change(r.id, 'accepted')}>{t('seller.accept')}</button>
                )}
                {r.status !== 'declined' && (
                  <button className="btn small ghost" onClick={() => change(r.id, 'declined')}>{t('seller.decline')}</button>
                )}
                {r.status !== 'new' && (
                  <button className="linkbtn" onClick={() => change(r.id, 'new')}>{t('seller.undo')}</button>
                )}
                {service && <Link className="linkbtn" to={`/services/${service.id}`}>{t('seller.view')}</Link>}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
