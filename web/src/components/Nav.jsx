import { useEffect, useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { isAdminEmail } from '@campushub/shared';
import { useAuth } from '../AuthContext.jsx';
import { getFavorites } from '../lib/store.js';
import { useLang } from '../i18n.jsx';

const LINKS = [
  ['/', 'nav.map'],
  ['/services', 'nav.services'],
  ['/match', 'nav.match'],
  ['/post', 'nav.post'],
  ['/about', 'nav.about'],
  ['/contact', 'nav.contact'],
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const { user, logOut } = useAuth();
  const { t, lang, toggle } = useLang();
  const navigate = useNavigate();

  const [favCount, setFavCount] = useState(() => getFavorites().length);
  useEffect(() => {
    const update = () => setFavCount(getFavorites().length);
    window.addEventListener('campushub:fav', update);
    return () => window.removeEventListener('campushub:fav', update);
  }, []);

  async function signOut() {
    setOpen(false);
    await logOut();
    navigate('/');
  }

  return (
    <header className="nav">
      <Link to="/" className="logo" onClick={() => setOpen(false)}>
        <span className="mark" aria-hidden="true" />
        CampusHub
      </Link>

      <nav className={open ? 'open' : ''} aria-label="Main">
        {LINKS.map(([to, key]) => (
          <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}
            className={({ isActive }) => (isActive ? 'on' : '')}>
            {t(key)}
          </NavLink>
        ))}

        {/* My requests and the seller dashboard on desktop too; the mobile menu has its own copies below. */}
        {user && (
          <NavLink to="/requests" onClick={() => setOpen(false)}
            className={({ isActive }) => `desktop-only${isActive ? ' on' : ''}`}>
            {t('nav.requests')}
          </NavLink>
        )}
        {user && isAdminEmail(user.email) && (
          <NavLink to="/dashboard" onClick={() => setOpen(false)}
            className={({ isActive }) => `desktop-only${isActive ? ' on' : ''}`}>
            {t('nav.dashboard')}
          </NavLink>
        )}

        {user && (
          <div className="mobile-only who-mobile">
            <b dir="auto">{user.name || t('nav.account')}</b>
            <small dir="auto">{user.email}</small>
          </div>
        )}
        {user && <NavLink to="/requests" className="mobile-only" onClick={() => setOpen(false)}>{t('nav.requests')}</NavLink>}
        <NavLink to="/favorites" className="mobile-only" onClick={() => setOpen(false)}>{t('nav.favorites')}</NavLink>
        {user && isAdminEmail(user.email) && <NavLink to="/dashboard" className="mobile-only" onClick={() => setOpen(false)}>{t('nav.dashboard')}</NavLink>}
        {user && <NavLink to="/account" className="mobile-only" onClick={() => setOpen(false)}>{t('nav.account')}</NavLink>}
        {user && <button className="mobile-only menulink" onClick={signOut}>{t('nav.logout')}</button>}
        {!user && <NavLink to="/login" className="mobile-only" onClick={() => setOpen(false)}>{t('nav.login')}</NavLink>}
      </nav>

      <div className="nav-right">
        <Link className="favlink desktop-only" to="/favorites" aria-label={t('nav.favorites')}>
          ♥{favCount > 0 && <b>{favCount}</b>}
        </Link>
        <button className="langbtn" onClick={toggle} aria-label={t('lang.label')} lang={lang === 'en' ? 'ar' : 'en'}>
          {t('lang.switch')}
        </button>
        {user ? (
          <>
            <Link className="who desktop-only" to="/account">
              <b dir="auto">{user.name || t('nav.account')}</b>
              <small dir="auto">{user.email}</small>
            </Link>
            <button className="btn small desktop-only" onClick={signOut}>{t('nav.logout')}</button>
          </>
        ) : (
          <Link className="btn small desktop-only" to="/login">{t('nav.login')}</Link>
        )}
        <button className="burger" aria-label={t('nav.menu')} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}
