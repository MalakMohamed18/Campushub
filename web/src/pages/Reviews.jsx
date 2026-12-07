import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { serviceById, zoneById } from '@campushub/shared';
import Stars from '../components/Stars.jsx';
import Field from '../components/Field.jsx';
import LoginWall from '../components/LoginWall.jsx';
import { useAuth } from '../AuthContext.jsx';
import { addReview, getReviews, ratingSummary } from '../lib/store.js';
import { useLang } from '../i18n.jsx';

export default function Reviews() {
  const { id } = useParams();
  const { t, tx, lang } = useLang();
  const { user } = useAuth();
  const service = serviceById(id);

  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ name: '', rating: 0, text: '' });
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setRows(getReviews(id));
    setSaved(false);
    setErrors({});
  }, [id]);

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: f.name || user.name || '' }));
  }, [user]);

  if (!service) {
    return (
      <div className="narrow">
        <h1>{t('detail.notFound')}</h1>
        <p>{t('detail.notFoundText')}</p>
        <Link className="btn" to="/services">{t('detail.back')}</Link>
      </div>
    );
  }

  const zone = zoneById(service.zone);
  const summary = ratingSummary(id);
 
  const bars = [5, 4, 3, 2, 1].map((star) => ({
    star,
    n: rows.filter((r) => Number(r.rating) === star).length,
  }));

  function submit(e) {
    e.preventDefault();
    const found = {};
    if (form.name.trim().length < 2) found.name = 'errors.name';
    if (!form.rating) found.rating = 'errors.rating';
    if (form.text.trim().length < 10) found.text = 'errors.reviewShort';
    setErrors(found);
    if (Object.keys(found).length) return;

    addReview(id, { author: form.name.trim(), rating: form.rating, text: form.text.trim() });
    setRows(getReviews(id));
    setForm({ name: user?.name || '', rating: 0, text: '' });
    setSaved(true);
  }

  return (
    <div className="narrow" style={{ '--c': zone.color }}>
      <p className="crumb">
        <Link to={`/services/${service.id}`}>{tx(service.title)}</Link><span className="sep" aria-hidden="true">›</span><b>{t('reviews.crumb')}</b>
      </p>
      <h1>{t('reviews.title')}</h1>
      <p className="lead">{tx(service.title)} · {tx(service.seller)}</p>
      <section className="summary">
        <div className="summary-grid">
          <div>
            <p className="avg">{summary.count ? summary.avg : '–'}</p>
            <Stars value={summary.avg} />
            <p className="small">
              {summary.count ? t('reviews.based', { n: summary.count }) : t('reviews.none')}
            </p>
          </div>
          <div className="bars">
            {bars.map((b) => (
              <div className="bar" key={b.star}>
                <span>{b.star} ★</span>
                <span className="bar-track">
                  <span
                    className="bar-fill"
                    style={{ width: summary.count ? `${(b.n / summary.count) * 100}%` : '0%' }}
                  />
                </span>
                <span>{b.n}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      {user ? (
        <section className="summary">
          <h2>{t('reviews.formTitle')}</h2>
          <p className="small">{t('reviews.demo')}</p>
          {saved && <p className="notice">{t('reviews.thanks')}</p>}
          <form className="form" onSubmit={submit} noValidate>
            <Field label={t('reviews.name')} id="review-name" error={errors.name}>
              <input
                id="review-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </Field>
            <div className={`field ${errors.rating ? 'has-error' : ''}`}>
              <span>{t('reviews.rating')}</span>
              <div className="starpick" role="group" aria-label={t('reviews.rating')}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    className={n <= form.rating ? 'on' : ''}
                    aria-pressed={n === form.rating}
                    aria-label={t('reviews.starsOf', { n })}
                    onClick={() => setForm({ ...form, rating: n })}
                  >
                    ★
                  </button>
                ))}
              </div>
              {errors.rating && <small className="error" role="alert">{t(errors.rating)}</small>}
            </div>

            <Field label={t('reviews.text')} id="review-text" hint={t('reviews.textHint')} error={errors.text}>
              <textarea
                id="review-text"
                rows="4"
                value={form.text}
                onChange={(e) => setForm({ ...form, text: e.target.value })}
              />
            </Field>

            <button className="btn big">{t('reviews.submit')}</button>
          </form>
        </section>
      ) : (
        <LoginWall
          title={t('gate.reviewTitle')}
          text={t('gate.reviewText')}
          next={`/services/${service.id}/reviews`}
        />
      )}

      <h2 className="reviews-head">{t('reviews.latest')}</h2>
      {rows.map((r) => (
        <article className="review" key={r.id}>
          <div className="review-top">
            <b dir="auto">{tx(r.author)}</b>
            <Stars value={r.rating} />
          </div>
          <p dir="auto">{tx(r.text)}</p>
          <small className="small">{new Date(r.at).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')}</small>
        </article>
      ))}
      {rows.length === 0 && <div className="empty"><p>{t('reviews.none')}</p></div>}

      <div className="row-actions">
        <Link className="btn ghost" to={`/services/${service.id}`}>{t('reviews.back')}</Link>
      </div>
    </div>
  );
}
