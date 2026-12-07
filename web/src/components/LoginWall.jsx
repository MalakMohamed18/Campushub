import { Link } from 'react-router-dom';
import { useLang } from '../i18n.jsx';

export default function LoginWall({ title, text, next }) {
  const { t } = useLang();
  const to = `/login?next=${encodeURIComponent(next)}`;
  const join = `/signup?next=${encodeURIComponent(next)}`;

  return (
    <section className="wall">
      <h2>{title}</h2>
      <p>{text}</p>
      <div className="row-actions">
        <Link className="btn" to={to}>{t('auth.login')}</Link>
        <Link className="btn ghost" to={join}>{t('auth.create')}</Link>
      </div>
    </section>
  );
}
