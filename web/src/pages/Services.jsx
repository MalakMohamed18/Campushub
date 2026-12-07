import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { SERVICES, ZONES, zoneById } from '@campushub/shared';
import Reveal from '../components/Reveal.jsx';
import { useAuth } from '../AuthContext.jsx';
import { getFavorites, toggleFavorite } from '../lib/store.js';
import { useLang } from '../i18n.jsx';

const PER_PAGE = 6;

export default function Services() {
  const { t, tx } = useLang();
  const [params, setParams] = useSearchParams();
  const zoneParam = params.get('zone') || '';
  const [text, setText] = useState(params.get('q') || '');
  const [checked, setChecked] = useState(zoneParam ? [zoneParam] : []);
  const [max, setMax] = useState(500);
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [favs, setFavs] = useState(() => getFavorites());
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const saveFav = (id) => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    setFavs(toggleFavorite(id));
  };
  useEffect(() => {
    const next = new URLSearchParams();
    if (checked.length === 1) next.set('zone', checked[0]);
    if (text) next.set('q', text);
    setParams(next, { replace: true });
    setPage(1);
  }, [checked, text]);

  const results = useMemo(() => {
    const q = text.toLowerCase();
    const list = SERVICES.filter(
      (s) =>
        (!checked.length || checked.includes(s.zone)) &&
        s.price <= max &&
        [s.title.en, s.title.ar, s.blurb.en, s.blurb.ar, s.seller.en, s.seller.ar]
          .join(' ').toLowerCase().includes(q)
    );
    const sorted = [...list];
    if (sort === 'low') sorted.sort((a, b) => a.price - b.price);
    if (sort === 'high') sorted.sort((a, b) => b.price - a.price);
    return sorted;
  }, [checked, max, text, sort]);

  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const shown = results.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const toggle = (id) => setChecked((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  const reset = () => { setChecked([]); setText(''); setMax(500); };

  return (
    <div className="list">
      <p className="crumb"><Link to="/">{t('nav.map')}</Link><span className="sep" aria-hidden="true">›</span><b>{t('services.crumb')}</b></p>
      <h1>{t('services.title')} <span className="count">{results.length}</span></h1>

      <div className="layout">
        <aside className="filters">
          <h2>{t('services.zones')}</h2>
          {ZONES.map((z) => (
            <label key={z.id}>
              <input type="checkbox" checked={checked.includes(z.id)} onChange={() => toggle(z.id)} />
              <i style={{ background: z.color }} aria-hidden="true" />
              {tx(z.name)}
              <b>{SERVICES.filter((s) => s.zone === z.id).length}</b>
            </label>
          ))}
          <h2>{t('services.maxPrice')}</h2>
          <input type="range" min="20" max="500" step="10" value={max} onChange={(e) => setMax(Number(e.target.value))} aria-label={t('services.maxPrice')} />
          <p className="small">{t('services.upTo', { n: max })}</p>
          <h2>{t('services.sort')}</h2>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t('services.sort')}>
            <option value="newest">{t('services.newest')}</option>
            <option value="low">{t('services.low')}</option>
            <option value="high">{t('services.high')}</option>
          </select>
          <button className="btn ghost small full" onClick={reset}>{t('services.clear')}</button>
        </aside>

        <section>
          <form className="search" onSubmit={(e) => e.preventDefault()}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('services.searchPlaceholder')} aria-label={t('services.searchPlaceholder')} />
            <button className="btn">{t('home.search')}</button>
          </form>

          {shown.length === 0 && (
            <div className="empty">
              <p>{t('services.empty')}</p>
              <button className="btn small" onClick={reset}>{t('services.reset')}</button>
            </div>
          )}

          <div className="rows">
            {shown.map((s, i) => (
              <Reveal as="article" key={s.id} delay={i * 60} className="row has-fav" style={{ '--c': zoneById(s.zone).color }}>
                <div className="tile"><span>{String(s.id).padStart(2, '0')}</span></div>
                <div className="info">
                  <small className="tag">{tx(zoneById(s.zone).category)}</small>
                  <h3><Link to={`/services/${s.id}`}>{tx(s.title)}</Link></h3>
                  <p>{t('services.by')} {tx(s.seller)} · {t('when.' + s.when)}</p>
                </div>
                <div className="price"><b>{s.price}</b> {tx(s.unit)}</div>
                <button
                  className={`favbtn ${favs.includes(s.id) ? 'on' : ''}`}
                  onClick={() => saveFav(s.id)}
                  aria-pressed={favs.includes(s.id)}
                  aria-label={favs.includes(s.id) ? t('fav.remove') : t('fav.save')}
                >
                  {favs.includes(s.id) ? '♥' : '♡'}
                </button>
                <Link className="btn small" to={`/request/${s.id}`}>{t('services.request')}</Link>
              </Reveal>
            ))}
          </div>

          <nav className="pager" aria-label={t('services.pages')}>
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} aria-label={t('services.prev')}><span className="chev" aria-hidden="true" /></button>
            {Array.from({ length: pages }, (_, i) => (
              <button key={i} className={page === i + 1 ? 'on' : ''} onClick={() => setPage(i + 1)} aria-current={page === i + 1}>{i + 1}</button>
            ))}
            <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages} aria-label={t('services.next')}><span className="chev next" aria-hidden="true" /></button>
          </nav>
        </section>

        <aside className="tipcard">
          <h2>{t('services.safeTitle')}</h2>
          <p className="small">{t('services.safeText')}</p>
          <Link className="btn small full" to="/match">{t('services.match')}</Link>
        </aside>
      </div>
    </div>
  );
}