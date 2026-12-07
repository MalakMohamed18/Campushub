import { useLang } from '../i18n.jsx';

export default function Stars({ value = 0, label = true }) {
  const { t } = useLang();
  const score = Math.round(Number(value) || 0);
  return (
    <span className="stars" role="img" aria-label={label ? t('reviews.starsOf', { n: score }) : undefined}>
      {[1, 2, 3, 4, 5].map((n) => (
        <i key={n} className={n <= score ? 'on' : ''} aria-hidden="true">★</i>
      ))}
    </span>
  );
}
