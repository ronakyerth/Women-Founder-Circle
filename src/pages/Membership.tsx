import { Reveal } from '../components/shared/RevealOnScroll';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function Membership() {
  useDocumentTitle({ 
    title: 'Membership', 
    description: 'Discover the benefits of Women Founder Circle membership, tailored business resources, and application process.',
    keywords: 'Membership, Apply, WFC Membership, Women Entrepreneurs Network'
  });
  return (
    <div className="pt-32 pb-24 bg-bg min-h-screen font-sans text-charcoal">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Content Area */}
          <div className="lg:col-span-8 space-y-20">
            {/* Hero Section */}
            <section className="space-y-8">
              <Reveal>
                <div className="space-y-4">
                  <span className="text-gold font-bold text-xs uppercase tracking-widest">Premium Membership</span>
                  <h1 className="text-primary text-5xl lg:text-[64px] font-serif leading-tight">Everything you get for ₹4,500</h1>
                  <p className="text-muted text-lg max-w-2xl">
                     Join the most exclusive community of professionals and creators. Get access to 12 core deliverables designed to scale your network and wealth.
                  </p>
                </div>
              </Reveal>
              <Reveal delay={0.2}>
                <div className="w-full aspect-[21/9] rounded-2xl overflow-hidden border border-border bg-trust">
                  <img 
                    className="w-full h-full object-cover" 
                    alt="WFC Community" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBg33CvFy_HwUOzWVW_0unkL_CMwjzVkdR6WopLzfeQNW_u2D4_mEJ3wFnihR4YSYzu6uzAuUjEgmfPUowoqfz7Gr1ZLqbGZCXbKxRgEOXZKSfH67WouOfL_0lYtspXgX4rUEAg3mi2OLMa11OLd-Bd9EJXawxNULXztvb4kwGn7oqkCKtAm-Sy7g0qKt5XglfBjznPyBLxJZkvrA4n9NZIppSldNJADgiISIWr3obs1776yoyeBAN_uLPo7G7n_-TLTu-TwOoUGri-"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </Reveal>
            </section>

            {/* 12 Core Deliverables Table */}
            <section className="space-y-8">
              <Reveal>
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-gold text-2xl">✦</span>
                  <h2 className="text-3xl font-serif text-primary">12 Core Deliverables</h2>
                </div>
                <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-[0px_12px_32px_rgba(61,30,92,0.04)]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-trust border-b border-border">
                        <th className="px-6 py-4 text-sm font-bold text-primary">Deliverable</th>
                        <th className="px-6 py-4 text-sm font-bold text-primary hidden sm:table-cell">What it is</th>
                        <th className="px-6 py-4 text-sm font-bold text-primary text-right">Market Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                      {[
                        { name: "Weekly Masterminds", desc: "Expert-led strategy & growth sessions", val: "₹15,000" },
                        { name: "Resource Library", desc: "Proprietary Templates & Playbooks", val: "₹10,000" },
                        { name: "Monthly Meetups", desc: "In-person elite networking events", val: "₹12,000" },
                        { name: "Job & Referral Board", desc: "Direct access to high-ticket gigs", val: "₹8,000" },
                        { name: "Partner Discounts", desc: "Software & Concierge Services", val: "₹5,000" },
                        { name: "VC Access", desc: "Warm introductions to active investors", val: "₹25,000" },
                        { name: "Media Exposure", desc: "Features in our digital publication", val: "₹18,000" },
                        { name: "Peer Mentorship", desc: "Curated 1:1 accountability matching", val: "₹6,000" },
                        { name: "Legal Helpdesk", desc: "Basic compliance & contract support", val: "₹12,000" },
                        { name: "Brand Audit", desc: "Digital presence analysis report", val: "₹7,000" },
                        { name: "Private Slack", desc: "24/7 access to the inner circle", val: "Priceless" },
                        { name: "Global Concierge", desc: "Travel & event booking assistance", val: "₹15,000" },
                      ].map((item, i) => (
                        <tr key={i} className="hover:bg-bg/50 transition-colors">
                          <td className="px-6 py-5 font-bold text-charcoal">{item.name}
                            <div className="sm:hidden text-xs text-muted mt-1 font-normal">{item.desc}</div>
                          </td>
                          <td className="px-6 py-5 text-muted text-sm hidden sm:table-cell">{item.desc}</td>
                          <td className="px-6 py-5 text-right font-medium text-gold">{item.val}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-primary/5">
                      <tr className="border-t-2 border-primary">
                        <td className="px-6 py-5 font-bold text-primary sm:table-cell hidden" colSpan={2}>Total Real-World Value</td>
                        <td className="px-6 py-5 font-bold text-primary sm:hidden">Total Value</td>
                        <td className="px-6 py-5 text-right font-black text-primary text-xl">₹1,33,000+</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </Reveal>
            </section>

            {/* Comparison Section */}
            <section className="space-y-8">
              <Reveal>
                <h2 className="text-3xl font-serif text-primary text-center mb-8">How WFC Compares</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-center border-separate border-spacing-x-1 sm:border-spacing-x-2">
                    <thead>
                      <tr>
                        <th className="p-3 sm:p-4 text-left font-serif text-lg sm:text-xl text-primary">Feature</th>
                        <th className="p-3 sm:p-4 bg-primary text-gold rounded-t-xl font-bold">WFC</th>
                        <th className="p-3 sm:p-4 text-muted font-medium">BNI</th>
                        <th className="p-3 sm:p-4 text-muted font-medium min-w-[100px]">Free Groups</th>
                        <th className="p-3 sm:p-4 text-muted font-medium min-w-[100px]">Premium Net</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm bg-white">
                      <tr>
                        <td className="p-3 sm:p-4 text-left font-medium border-b border-border/50 text-charcoal">Curation</td>
                        <td className="p-3 sm:p-4 bg-primary/5 border-x border-primary font-bold text-primary border-b border-border/50">High (Interview)</td>
                        <td className="p-3 sm:p-4 border-b border-border/50 text-muted">Open (Business)</td>
                        <td className="p-3 sm:p-4 border-b border-border/50 text-muted">Low (Unvetted)</td>
                        <td className="p-3 sm:p-4 border-b border-border/50 text-muted">Varies</td>
                      </tr>
                      <tr>
                        <td className="p-3 sm:p-4 text-left font-medium border-b border-border/50 text-charcoal">Investment</td>
                        <td className="p-3 sm:p-4 bg-primary/5 border-x border-primary font-bold text-primary border-b border-border/50">₹4,500/yr</td>
                        <td className="p-3 sm:p-4 border-b border-border/50 text-muted">₹50,000+/yr</td>
                        <td className="p-3 sm:p-4 border-b border-border/50 text-muted">₹0</td>
                        <td className="p-3 sm:p-4 border-b border-border/50 text-muted">₹1L+ /yr</td>
                      </tr>
                      <tr>
                        <td className="p-3 sm:p-4 text-left font-medium border-b border-border/50 text-charcoal">Commitment</td>
                        <td className="p-3 sm:p-4 bg-primary/5 border-x border-primary font-bold text-primary border-b border-border/50">Low Friction</td>
                        <td className="p-3 sm:p-4 border-b border-border/50 text-muted">Mandatory Weekly</td>
                        <td className="p-3 sm:p-4 border-b border-border/50 text-muted">None</td>
                        <td className="p-3 sm:p-4 border-b border-border/50 text-muted">High</td>
                      </tr>
                      <tr>
                        <td className="p-3 sm:p-4 text-left font-medium border-b border-border text-charcoal">Resources</td>
                        <td className="p-3 sm:p-4 bg-primary/5 border-x border-b border-primary rounded-b-xl font-bold text-primary">Full Library</td>
                        <td className="p-3 sm:p-4 border-b border-border text-muted">Limited</td>
                        <td className="p-3 sm:p-4 border-b border-border text-muted">Ads only</td>
                        <td className="p-3 sm:p-4 border-b border-border text-muted">Variable</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Reveal>
            </section>

            {/* FAQ Section */}
            <section className="space-y-8">
              <Reveal>
                <h2 className="text-3xl font-serif text-primary mb-6">Common Questions</h2>
                <div className="space-y-4">
                  <div className="p-6 rounded-xl border border-border bg-white shadow-sm">
                    <h3 className="font-bold text-primary mb-2 text-lg">How is the price so low compared to others?</h3>
                    <p className="text-muted leading-relaxed">We operate on a digital-first model with lean overhead, prioritizing community growth over traditional profit margins to build the largest network of female founders in India.</p>
                  </div>
                  <div className="p-6 rounded-xl border border-border bg-white shadow-sm">
                    <h3 className="font-bold text-primary mb-2 text-lg">Can I cancel anytime?</h3>
                    <p className="text-muted leading-relaxed">Yes, membership is annual, but you can opt-out of renewal at any point from your dashboard with a single click. No hidden contracts.</p>
                  </div>
                  <div className="p-6 rounded-xl border border-border bg-white shadow-sm">
                    <h3 className="font-bold text-primary mb-2 text-lg">Is this only for tech founders?</h3>
                    <p className="text-muted leading-relaxed">Not at all. WFC includes creators, agency owners, D2C founders, and service professionals. Diversity of perspective is our core strength.</p>
                  </div>
                </div>
              </Reveal>
            </section>
          </div>

          {/* Sticky Pricing Sidebar */}
          <div className="lg:col-span-4 mt-12 lg:mt-0">
            <div className="sticky top-24 space-y-6">
              <Reveal>
                <div className="bg-white border-2 border-primary rounded-2xl p-8 shadow-[0px_12px_32px_rgba(61,30,92,0.06)] text-center">
                  <span className="inline-block px-4 py-1 bg-gold/20 text-primary text-xs font-bold rounded-full mb-6 uppercase tracking-widest">Limited Time Offer</span>
                  <h3 className="text-primary font-serif text-2xl mb-2">Annual Membership</h3>
                  <div className="flex items-center justify-center gap-2 mb-8">
                    <span className="text-muted line-through text-lg">₹9,999</span>
                    <span className="text-primary text-5xl font-black tracking-tight">₹4,500</span>
                    <span className="text-muted font-medium mt-3">/year</span>
                  </div>
                  <ul className="text-left space-y-4 mb-8">
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="text-gold shrink-0 mt-0.5" size={20} />
                      <span className="text-sm font-medium text-charcoal">Instant access to 12 deliverables</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="text-gold shrink-0 mt-0.5" size={20} />
                      <span className="text-sm font-medium text-charcoal">Priority RSVP for local meetups</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="text-gold shrink-0 mt-0.5" size={20} />
                      <span className="text-sm font-medium text-charcoal">Verified Founder profile badge</span>
                    </li>
                  </ul>
                  <Link to="/apply" className="block w-full">
                    <button className="w-full bg-primary text-white font-bold py-4 rounded-xl hover:bg-opacity-90 transition-all flex items-center justify-center gap-2">
                      <span>Claim Your Spot</span>
                      <ArrowRight size={20} />
                    </button>
                  </Link>
                  <p className="text-muted text-xs mt-4">Secure payment via Razorpay. GST included.</p>
                </div>
              </Reveal>

              {/* Trust Badge */}
              <Reveal delay={0.1}>
                <div className="bg-trust rounded-2xl p-6 border border-border flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                    <ShieldCheck className="text-primary" size={24} />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-primary">Money-Back Guarantee</p>
                    <p className="text-xs text-muted mt-1 leading-relaxed">Full refund within 7 days if you're not satisfied with the network value.</p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>

        {/* Final CTA Banner */}
        <section className="mt-32">
          <Reveal>
            <div className="relative overflow-hidden rounded-[32px] bg-primary px-8 py-16 md:py-24 text-center text-white border border-gold/10">
              <div className="relative z-10 space-y-6 max-w-3xl mx-auto">
                <h2 className="text-4xl lg:text-[56px] leading-[1.1] font-serif text-white tracking-tight">Ready to scale your vision?</h2>
                <p className="text-lg md:text-xl text-white/80 font-medium">Don't build in isolation. Join 5,000+ high-achieving women founders who are already winning together.</p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
                  <Link to="/apply" className="w-full sm:w-auto">
                    <button className="w-full px-10 py-4 bg-gold text-primary font-black rounded-xl hover:scale-105 transition-transform">
                        Join WFC Today
                    </button>
                  </Link>
                  <Link to="/contact" className="w-full sm:w-auto">
                    <button className="w-full px-10 py-4 border border-white/50 rounded-xl hover:bg-white/10 transition-all font-medium">
                        Talk to a Founder
                    </button>
                  </Link>
                </div>
              </div>
              {/* Decorative background elements */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 rounded-full -mr-32 -mt-32 blur-3xl pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-gold/5 rounded-full -ml-48 -mb-48 blur-3xl pointer-events-none"></div>
            </div>
          </Reveal>
        </section>

      </div>
    </div>
  );
}

