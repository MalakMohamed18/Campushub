import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SERVICES, ZONES, validateOffer } from '@campushub/shared';
import { api } from '../lib/api.js';
import Field from '../components/Field.jsx';
import { useLang } from '../i18n.jsx';

export default function PostOffer() {
  const { t, tx } = useLang();
  const [form, setForm] = useState({ title: '', serviceId: '', zone: '', price: '', description: '', when: 'anytime' });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const found = validateOffer(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      await api.createOffer({ ...form, price: Number(form.price) });
      setDone(true);
    } catch (err) {
      setErrors(err.fields || {});
      setServerError(err.message);
    }
  }

  if (done) {
    return (
      <div className="narrow success">
        <div className="tick" aria-hidden="true">✓</div>
        <h1>{t('post.doneTitle')}</h1>
        <p>{t('post.doneText', { title: form.title, zone: tx(ZONES.find((z) => z.id === form.zone)?.name) })}</p>
        <Link className="btn" to="/services">{t('post.seeAll')}</Link>
      </div>
    );
  }

  return (
    <div className="narrow">
      <p className="crumb"><Link to="/">{t('nav.map')}</Link><span className="sep" aria-hidden="true">›</span><b>{t('post.crumb')}</b></p>
      <h1>{t('post.title')}</h1>
      <p className="lead">{t('post.lead')}</p>

      <form className="form" onSubmit={submit} noValidate>
        <Field label={t('post.fieldTitle')} id="title" error={errors.title}>
          <input id="title" value={form.title} onChange={set('title')} placeholder={t('post.fieldTitlePh')} />
        </Field>
        <Field label={t('post.service')} id="serviceId" error={errors.serviceId} hint={t('post.serviceHint')}>
          <select id="serviceId" value={form.serviceId} onChange={set('serviceId')}>
            <option value="">{t('post.pickService')}</option>
            {SERVICES.map((s) => <option key={s.id} value={s.id}>{tx(s.title)}</option>)}
          </select>
        </Field>
        <Field label={t('post.zone')} id="zone" error={errors.zone}>
          <select id="zone" value={form.zone} onChange={set('zone')}>
            <option value="">{t('post.pickZone')}</option>
            {ZONES.map((z) => <option key={z.id} value={z.id}>{tx(z.name)} — {tx(z.category)}</option>)}
          </select>
        </Field>
        <Field label={t('post.price')} id="price" error={errors.price} hint={t('post.priceHint')}>
          <input id="price" type="number" min="1" value={form.price} onChange={set('price')} />
        </Field>
        <Field label={t('post.when')} id="when">
          <select id="when" value={form.when} onChange={set('when')}>
            <option value="anytime">{t('when.anytime')}</option>
            <option value="weekday">{t('when.weekday')}</option>
            <option value="weekend">{t('when.weekend')}</option>
          </select>
        </Field>
        <Field label={t('post.desc')} id="description" error={errors.description} hint={t('post.descHint')}>
          <textarea id="description" rows="4" value={form.description} onChange={set('description')} />
        </Field>
        {serverError && <p className="error" role="alert">{serverError}</p>}
        <button className="btn big">{t('post.submit')}</button>
      </form>
    </div>
  );
}
