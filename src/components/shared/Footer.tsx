import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-primary text-white border-t border-white/10 pt-20 pb-10">
      <div className="w-full max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          
          {/* Col 1 */}
          <div className="space-y-4">
            <div className="flex items-center gap-1 group">
              <span className="font-serif text-2xl font-semibold tracking-tight text-white">
                WFC
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-gold mb-1" />
            </div>
            <p className="text-white/60 text-sm max-w-xs">
              A Bangalore Women Power initiative. Elevating the city's top women founders through structured referrals and premium execution.
            </p>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="font-serif font-medium text-gold mb-4">Explore</h4>
            <ul className="space-y-3 text-sm text-white/70">
              <li><Link to="/about" className="hover:text-white transition-colors">Our Story</Link></li>
              <li><Link to="/membership" className="hover:text-white transition-colors">Membership</Link></li>
              <li><Link to="/zones" className="hover:text-white transition-colors">Zones</Link></li>
              <li><Link to="/programs" className="hover:text-white transition-colors">Programs</Link></li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="font-serif font-medium text-gold mb-4">Members</h4>
            <ul className="space-y-3 text-sm text-white/70">
              <li><Link to="/apply" className="hover:text-white transition-colors">Apply</Link></li>
              <li><Link to="/members" className="hover:text-white transition-colors">Directory</Link></li>
            </ul>
          </div>

          {/* Col 4 */}
          <div>
            <h4 className="font-serif font-medium text-gold mb-4">Contact</h4>
            <ul className="space-y-3 text-sm text-white/70">
              <li>Bengaluru, Karnataka</li>
              <li>hello@womenfounderscircle.com</li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Get in touch</Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-white/10 text-xs text-white/40">
          <p>© 2026 Women Founders Circle. All rights reserved.</p>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            <Link to="/refund-policy" className="hover:text-white transition-colors">Refund Policy</Link>
            <Link to="/admin" className="hover:text-white transition-colors">Admin Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
