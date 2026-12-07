import { useLang } from '../i18n.jsx';
export default function Field({ label, error, hint, children, id }) {
  const { t } = useLang();
  return (
    <label className={`field ${error ? 'has-error' : ''}`} htmlFor={id}>
      <span>{label}</span>
      {children}
      {hint && !error && <small className="hint">{hint}</small>}
      {error && <small className="error" role="alert">{t(error)}</small>}
    </label>
  );
}
