import { Navigate, Link, useLocation } from 'react-router-dom';
import { isAdminEmail } from '@campushub/shared';
import { useAuth } from '../AuthContext.jsx';
import { useLang } from '../i18n.jsx';

export default function RequireAdmin({ children }) {
  const { t } = useLang();
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) {
    return <div className="narrow"><p className="small">{t('auth.checking')}</p></div>;
  }

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  if (!isAdminEmail(user.email)) {
    const [before, after] = t('gate.notAdminWho').split('{email}');
    return (
      <div className="narrow">
        <h1>{t('gate.notAdminTitle')}</h1>
        <p className="lead">{t('gate.notAdminText')}</p>
        <p className="notice">{before}<bdi>{user.email || ''}</bdi>{after}</p>
        <p className="small">{t('gate.notAdminHint')}</p>
        <p><Link className="btn" to="/">{t('gate.notAdminHome')}</Link></p>
      </div>
    );
  }

  return children;
}
