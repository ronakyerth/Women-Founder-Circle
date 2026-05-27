import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Nav from './components/shared/Nav';
import Footer from './components/shared/Footer';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import About from './pages/About';
import Apply from './pages/Apply';
import ApplySuccess from './pages/ApplySuccess';
import Zones from './pages/Zones';
import ZoneDetail from './pages/ZoneDetail';
import Membership from './pages/Membership';
import Members from './pages/Members';
import Programs from './pages/Programs';
import Admin from './pages/Admin';

const Placeholder = ({ title }: { title: string }) => (
  <div className="pt-32 pb-20 min-h-[70vh] flex flex-col items-center justify-center text-center">
    <h1 className="font-serif text-4xl text-primary mb-4">{title}</h1>
    <p className="text-muted">This page is being built in the next step.</p>
  </div>
);

function App() {
  return (
    <Router>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col bg-bg font-sans text-charcoal selection:bg-gold selection:text-primary">
        <Nav />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/membership" element={<Membership />} />
            <Route path="/zones" element={<Zones />} />
            <Route path="/zones/:slug" element={<ZoneDetail />} />
            <Route path="/programs" element={<Programs />} />
            <Route path="/sectors" element={<Placeholder title="Sectors" />} />
            <Route path="/members" element={<Members />} />
            <Route path="/apply" element={<Apply />} />
            <Route path="/apply/success" element={<ApplySuccess />} />
            <Route path="/events" element={<Placeholder title="Events" />} />
            <Route path="/blog" element={<Placeholder title="Blog" />} />
            <Route path="/contact" element={<Placeholder title="Contact" />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/terms" element={<Placeholder title="Terms of Service" />} />
            <Route path="/privacy" element={<Placeholder title="Privacy Policy" />} />
            <Route path="/refund-policy" element={<Placeholder title="Refund Policy" />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;

