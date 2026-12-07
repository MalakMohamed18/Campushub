import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { firebaseReady, authErrorKey } from '../firebase.js';
import Field from '../components/Field.jsx';
import { useLang } from '../i18n.jsx';

export default function Signup() {
  const { t } = useLang();
  const { signUp, user, ready } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (ready && user) return <Navigate to={next || '/account'} replace />;

  async function submit(e) {
    e.preventDefault();
    if (form.password.length < 6) { setError(t('auth.errWeakPassword')); return; }
    setBusy(true);
    setError('');
    try {
      await signUp(form.email.trim(), form.password, form.name.trim());
      navigate(next || '/account', { replace: true });
    } catch (err) {
      setError(t(authErrorKey(err)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="narrow auth">
      <h1>{next ? t('gate.signupTitle') : t('auth.welcome')}</h1>
      {next && <p className="notice">{t('gate.signupText')}</p>}
      {!firebaseReady && <p className="notice">{t('auth.demoSignup')}</p>}

      <form className="form" onSubmit={submit}>
        <Field label={t('auth.fullName')} id="name"><input id="name" value={form.name} onChange={set('name')} autoComplete="name" required /></Field>
        <Field label={t('auth.email')} id="email"><input id="email" type="email" value={form.email} onChange={set('email')} autoComplete="email" required /></Field>
        <Field label={t('auth.password')} id="password" hint={t('auth.pwHint')}><input id="password" type="password" value={form.password} onChange={set('password')} autoComplete="new-password" required /></Field>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn big" disabled={busy}>{busy ? t('auth.creating') : t('auth.create')}</button>
      </form>

      <p className="authAlt">
        <span>{t('auth.haveAccount')}</span>
        <Link className="authLink" to={`/login${next ? `?next=${encodeURIComponent(next)}` : ''}`}>{t('auth.login')}</Link>
      </p>
      {next && (
        <p className="authBack">
          <Link className="btn small ghost backbtn" to={next}>
            <span className="arw" aria-hidden="true">←</span>{t('auth.back')}
          </Link>
        </p>
      )}
    </div>
  );
}
