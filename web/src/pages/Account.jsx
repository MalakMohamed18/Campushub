import { Link } from 'react-router-dom';
import { isAdminEmail } from '@campushub/shared';
import { useAuth } from '../AuthContext.jsx';
import { firebaseReady } from '../firebase.js';
import { useLang } from '../i18n.jsx';

export default function Account() {
  const { t } = useLang();
  const { user } = useAuth();

  return (
    <div className="narrow">
      <h1>{t('account.hi', { name: user.name || '' })}</h1>
      <p className="small">{user.email}</p>
      {!firebaseReady && <p className="notice">{t('account.demo')}</p>}
      <div className="cards">
        <Link className="card" to="/requests">
          <h2>{t('account.requestsTitle')}</h2>
          <p>{t('account.requestsText')}</p>
        </Link>
        <Link className="card" to="/post">
          <h2>{t('account.postTitle')}</h2>
          <p>{t('account.postText')}</p>
        </Link>
        <Link className="card" to="/match">
          <h2>{t('account.matchTitle')}</h2>
          <p>{t('account.matchText')}</p>
        </Link>
        <Link className="card" to="/favorites">
          <h2>{t('fav.title')}</h2>
          <p>{t('fav.lead')}</p>
        </Link>
        {/* The seller dashboard is admin-only, so only admins see this card. */}
        {isAdminEmail(user.email) && (
          <Link className="card" to="/dashboard">
            <h2>{t('seller.title')}</h2>
            <p>{t('seller.lead')}</p>
          </Link>
        )}
      </div>
    </div>
  );
}
