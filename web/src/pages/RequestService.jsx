import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';import { serviceById, validateRequest } from '@campushub/shared';
import { useAuth } from '../AuthContext.jsx';
import { api } from '../lib/api.js';
import Field from '../components/Field.jsx';
import { useLang } from '../i18n.jsx';

export default function RequestService() {
  const { t, tx } = useLang();
  const { id } = useParams();
  const service = serviceById(id);
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', when: 'weekday', message: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); 
  const [serverError, setServerError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (!service) return <div className="narrow"><h1>{t('detail.notFound')}</h1><Link className="btn" to="/services">{t('services.title')}</Link></div>;

  async function submit(e) {
    e.preventDefault();
    const found = validateRequest({ ...form, serviceId: service.id });
    setErrors(found);
    if (Object.keys(found).length) return;
    setStatus('sending');
    setServerError('');
    try {
      await api.createRequest({ ...form, serviceId: service.id });
      setStatus('done');
    } catch (err) {
      setStatus('idle');
      setErrors(err.fields || {});
      setServerError(err.message);
    }
  }

  if (status === 'done') {
    return (
      <div className="narrow success">
        <div className="tick" aria-hidden="true">✓</div>
        <h1>{t('request.sentTitle')}</h1>
        <p>{t('request.sentText', { seller: tx(service.seller), email: form.email })}</p>
        <div className="row-actions center">
          <Link className="btn" to="/requests">{t('request.track')}</Link>
          <Link className="btn ghost" to="/services">{t('request.browse')}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="narrow">
      <p className="crumb"><Link to={`/services/${service.id}`}>{tx(service.title)}</Link><span className="sep" aria-hidden="true">›</span><b>{t('request.crumb')}</b></p>
      <h1>{t('request.title')}</h1>
      <p className="small">{tx(service.title)} · {service.price} {tx(service.unit)} · {t('services.by')} {tx(service.seller)}</p>

      <form className="form" onSubmit={submit} noValidate>
        <Field label={t('request.name')} id="name" error={errors.name}>
          <input id="name" value={form.name} onChange={set('name')} autoComplete="name" />
        </Field>
        <Field label={t('request.email')} id="email" error={errors.email} hint={t('request.emailHint')}>
          <input id="email" type="email" value={form.email} onChange={set('email')} autoComplete="email" />
        </Field>
        <Field label={t('request.when')} id="when" error={errors.when}>
          <select id="when" value={form.when} onChange={set('when')}>
            <option value="weekday">{t('when.weekday')}</option>
            <option value="weekend">{t('when.weekend')}</option>
            <option value="anytime">{t('when.anytime')}</option>
          </select>
        </Field>
        <Field label={t('request.message')} id="message" error={errors.message} hint={t('request.messageHint')}>
          <textarea id="message" rows="4" value={form.message} onChange={set('message')} />
        </Field>
        {serverError && <p className="error" role="alert">{serverError}</p>}
        <button className="btn big" disabled={status === 'sending'}>
          {status === 'sending' ? t('request.sending') : t('request.send')}
        </button>
      </form>
    </div>
  );
}
