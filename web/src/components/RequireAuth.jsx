import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { useLang } from '../i18n.jsx';

export default function RequireAuth({ children }) {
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

  return children;
}
