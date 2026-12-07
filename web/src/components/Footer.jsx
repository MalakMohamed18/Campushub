import { Link } from 'react-router-dom';
import { useLang } from '../i18n.jsx';

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="footer">
      <div>
        <p className="footer-logo">CampusHub</p>
        <p className="small">{t('footer.tagline')}</p>
      </div>
      <nav aria-label="Footer">
        <Link to="/services">{t('nav.services')}</Link>
        <Link to="/match">{t('nav.match')}</Link>
        <Link to="/post">{t('nav.post')}</Link>
        <Link to="/about">{t('nav.about')}</Link>
        <Link to="/contact">{t('nav.contact')}</Link>
        <Link to="/faq">{t('nav.faq')}</Link>
        <Link to="/terms">{t('nav.terms')}</Link>
        <Link to="/privacy">{t('nav.privacy')}</Link>
      </nav>
      <p className="small">{t('footer.rights', { year: new Date().getFullYear() })}</p>
    </footer>
  );
}
