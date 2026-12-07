import { Link } from 'react-router-dom';
import { useLang } from '../i18n.jsx';

export default function NotFound() {
  const { t } = useLang();
  return (
    <div className="narrow notfound">
      <p className="big-404">404</p>
      <h1>{t('notFound.title')}</h1>
      <p>{t('notFound.text')}</p>
      <Link className="btn" to="/">{t('notFound.back')}</Link>
    </div>
  );
}
