import { useState } from 'react';
import { Link } from 'react-router-dom';
import { validateContact } from '@campushub/shared';
import { api } from '../lib/api.js';
import Field from '../components/Field.jsx';
import { useLang } from '../i18n.jsx';

export default function Contact() {
  const { t } = useLang();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const found = validateContact(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      await api.contact(form);
      setDone(true);
    } catch (err) {
      setErrors(err.fields || {});
    }
  }

  return (
    <div className="narrow">
      <p className="crumb"><Link to="/">{t('nav.map')}</Link><span className="sep" aria-hidden="true">›</span><b>{t('contact.crumb')}</b></p>
      <h1>{t('contact.title')}</h1>
      <p className="lead">{t('contact.lead')}</p>
      {done ? (
        <div className="success">
          <div className="tick" aria-hidden="true">✓</div>
          <h2>{t('contact.sent')}</h2>
          <p>{t('contact.sentText', { email: form.email })}</p>
        </div>
      ) : (
        <form className="form" onSubmit={submit} noValidate>
          <Field label={t('contact.name')} id="name" error={errors.name}><input id="name" value={form.name} onChange={set('name')} /></Field>
          <Field label={t('contact.email')} id="email" error={errors.email}><input id="email" type="email" value={form.email} onChange={set('email')} /></Field>
          <Field label={t('contact.message')} id="message" error={errors.message}><textarea id="message" rows="5" value={form.message} onChange={set('message')} /></Field>
          <button className="btn big">{t('contact.send')}</button>
        </form>
      )}
    </div>
  );
}
