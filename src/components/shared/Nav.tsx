import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import MagneticButton from './MagneticButton';
import { cn } from '../../lib/utils';

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const links = [
    { label: 'About', href: '/about' },
    { label: 'Membership', href: '/membership' },
    { label: 'Zones', href: '/zones' },
    { label: 'Programs', href: '/programs' },
    { label: 'Members', href: '/members' },
  ];

  return (
    <nav
      className={cn(
        'fixed top-0 inset-x-0 z-50 transition-all duration-300 origin-top',
        scrolled || !isHome
          ? 'bg-white/90 backdrop-blur-md border-b border-border py-4 shadow-sm' 
          : 'bg-transparent py-6 border-b border-transparent'
      )}
    >
      <div className="w-full max-w-7xl mx-auto px-6 flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-1 group relative z-50">
          <span className={cn("font-serif text-2xl font-semibold tracking-tight transition-colors", scrolled || !isHome ? "text-primary" : "text-white")}>
            WFC
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-gold mb-1 group-hover:scale-150 transition-transform" />
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              className={cn("text-sm font-medium transition-colors", scrolled || !isHome ? "text-charcoal/80 hover:text-primary" : "text-white/80 hover:text-white")}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right CTA / Mobile Toggle */}
        <div className="flex items-center gap-4 relative z-50">
          <Link to="/apply" className="hidden md:block">
            <MagneticButton>Apply Now</MagneticButton>
          </Link>
          
          <button 
            className={cn("md:hidden p-2 -mr-2", scrolled || !isHome ? "text-primary" : "text-white")}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, transition: { duration: 0.2 } }}
            className="absolute top-full left-0 right-0 bg-white border-b border-border shadow-lg p-6 md:hidden flex flex-col gap-6"
          >
            <div className="flex flex-col gap-4">
              {links.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className="text-lg font-medium text-primary hover:text-gold transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="pt-4 border-t border-border">
              <Link to="/apply" className="block w-full">
                <button className="w-full bg-gold text-primary font-medium py-3 rounded-full hover:bg-gold/90 transition-colors">
                  Apply Now
                </button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
