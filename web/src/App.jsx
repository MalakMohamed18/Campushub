import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Nav from './components/Nav.jsx';
import Footer from './components/Footer.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import RequireAdmin from './components/RequireAdmin.jsx';
import { AuthProvider } from './AuthContext.jsx';
import { LangProvider } from './i18n.jsx';
import Home from './pages/Home.jsx';
import Services from './pages/Services.jsx';
import ServiceDetail from './pages/ServiceDetail.jsx';
import RequestService from './pages/RequestService.jsx';
import MatchMe from './pages/MatchMe.jsx';
import PostOffer from './pages/PostOffer.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Account from './pages/Account.jsx';
import MyRequests from './pages/MyRequests.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import SellerDashboard from './pages/SellerDashboard.jsx';
import Reviews from './pages/Reviews.jsx';
import Favorites from './pages/Favorites.jsx';
import Faq from './pages/Faq.jsx';
import Legal from './pages/Legal.jsx';
import NotFound from './pages/NotFound.jsx';

function usePageChange() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return pathname;
}

export default function App() {
  const pathname = usePageChange();
  return (
    <LangProvider>
      <AuthProvider>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main" className="page" key={pathname}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:id" element={<ServiceDetail />} />
          <Route path="/services/:id/reviews" element={<Reviews />} />
          <Route path="/match" element={<MatchMe />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/terms" element={<Legal kind="terms" />} />
          <Route path="/privacy" element={<Legal kind="privacy" />} />

      
          <Route path="/request/:id" element={<RequireAuth><RequestService /></RequireAuth>} />
          <Route path="/post" element={<RequireAuth><PostOffer /></RequireAuth>} />
          <Route path="/requests" element={<RequireAuth><MyRequests /></RequireAuth>} />
          <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
          <Route path="/favorites" element={<RequireAuth><Favorites /></RequireAuth>} />
          <Route path="/dashboard" element={<RequireAdmin><SellerDashboard /></RequireAdmin>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      </AuthProvider>
    </LangProvider>
  );
}
