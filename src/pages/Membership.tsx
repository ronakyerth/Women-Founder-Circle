import { Reveal, StaggerReveal } from '../components/shared/RevealOnScroll';
import MagneticButton from '../components/shared/MagneticButton';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

const DELIVERABLES = [
  { title: "Verified Founder Badge", marketValue: "Priceless", desc: "Industry-recognized credibility marker across the BWP ecosystem." },
  { title: "Hyperlocal Chapter Access", marketValue: "₹25,000", desc: "Your exclusive category seat in a 30-member neighborhood pod." },
  { title: "Monthly AI & Tech Training", marketValue: "₹40,000", desc: "Enterprise-grade automation workflows taught by Ronak Desai." },
  { title: "BWP Spotlight Posts", marketValue: "₹30,000", desc: "2 dedicated features per month directly to 1.5 Lakh members." },
  { title: "Structured Referral Mandate", marketValue: "ROI Based", desc: "Mandated 3 warm business referrals passed monthly." },
  { title: "Subsidized Internal Commerce", marketValue: "₹10,000+", desc: "Access essential business tech (like websites) at at-cost rates." }
];

export default function Membership() {
  return (
    <div className="pt-32 pb-24 bg-bg min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <Reveal className="text-center mb-20">
          <h1 className="font-serif text-5xl md:text-6xl text-primary tracking-tight mb-6">The ₹3,999 Stack</h1>
          <p className="text-lg text-muted max-w-2xl mx-auto">
            Everything you need to scale, engineered into a single disruptive price point.
          </p>
        </Reveal>

        <div className="grid lg:grid-cols-3 gap-12 items-start mb-32">
          
          <div className="lg:col-span-2 space-y-12">
            <Reveal>
              <h2 className="font-serif text-3xl text-primary mb-8">What you receive</h2>
              <div className="bg-white rounded-[24px] border border-border overflow-hidden">
                <div className="grid grid-cols-1 divide-y divide-border">
                  {DELIVERABLES.map((item, i) => (
                    <div key={i} className="p-6 md:p-8 flex flex-col md:flex-row md:items-start gap-4 md:gap-8 hover:bg-trust/50 transition-colors">
                      <div className="w-12 h-12 shrink-0 bg-gold/10 text-gold rounded-full flex items-center justify-center">
                        <Check size={20} />
                      </div>
                      <div className="flex-grow">
                        <h3 className="font-serif text-xl text-primary mb-2">{item.title}</h3>
                        <p className="text-sm text-muted">{item.desc}</p>
                      </div>
                      <div className="md:text-right shrink-0">
                        <div className="text-[10px] font-bold uppercase tracking-widest text-muted mb-1">Market Value</div>
                        <div className="font-medium text-charcoal">{item.marketValue}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal>
              <h2 className="font-serif text-3xl text-primary mb-8 pt-8">The Market Gap</h2>
              <div className="overflow-x-auto border border-border rounded-[24px] bg-white hide-scrollbar">
                <table className="w-full text-sm text-left whitespace-nowrap min-w-[600px]">
                  <thead className="bg-trust text-xs uppercase tracking-widest text-charcoal font-bold">
                    <tr>
                      <th className="px-6 py-5">Feature</th>
                      <th className="px-6 py-5">Free FB Groups</th>
                      <th className="px-6 py-5">Legacy Networks</th>
                      <th className="px-6 py-5 border-l border-gold/30 bg-gold/10 text-primary">WFC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-muted">
                     <tr>
                        <td className="px-6 py-5 font-medium text-charcoal">Price Point</td>
                        <td className="px-6 py-5">₹0</td>
                        <td className="px-6 py-5">₹60K - ₹1L</td>
                        <td className="px-6 py-5 border-l border-gold/30 bg-gold/5 text-primary font-bold">₹3,999/yr</td>
                     </tr>
                     <tr>
                        <td className="px-6 py-5 font-medium text-charcoal">Referral Target</td>
                        <td className="px-6 py-5">None</td>
                        <td className="px-6 py-5">Mandatory</td>
                        <td className="px-6 py-5 border-l border-gold/30 bg-gold/5 text-primary font-medium tracking-wide">3 / month</td>
                     </tr>
                     <tr>
                        <td className="px-6 py-5 font-medium text-charcoal">Category Lock</td>
                        <td className="px-6 py-5">No</td>
                        <td className="px-6 py-5">Yes</td>
                        <td className="px-6 py-5 border-l border-gold/30 bg-gold/5 text-primary">Yes (Per Zone)</td>
                     </tr>
                     <tr>
                        <td className="px-6 py-5 font-medium text-charcoal">AI & Tech Training</td>
                        <td className="px-6 py-5">No</td>
                        <td className="px-6 py-5">Rare</td>
                        <td className="px-6 py-5 border-l border-gold/30 bg-gold/5 text-primary font-bold">Monthly</td>
                     </tr>
                  </tbody>
                </table>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-1 lg:sticky lg:top-32">
             <Reveal className="bg-primary text-white rounded-[24px] p-8 shadow-xl border border-gold/30">
                <h3 className="font-serif text-2xl text-gold mb-2">Standard Founder Pass</h3>
                <div className="text-5xl font-serif mb-6 leading-none tracking-tight">₹4,999<span className="text-sm font-sans text-white/60">/year</span></div>
                
                <p className="text-sm text-white/80 mb-8 leading-relaxed">
                  Join a verified network of serious Bangalore women founders. Lock in your category today.
                </p>
                
                <div className="bg-white/10 rounded-xl p-4 mb-8">
                  <div className="text-xs uppercase tracking-widest text-gold font-bold mb-2">Early Bird Offer</div>
                  <div className="font-serif text-xl">₹3,999 until June 10</div>
                </div>

                <Link to="/apply" className="block w-full">
                  <MagneticButton className="w-full bg-gold text-primary hover:bg-white hover:text-primary">Apply Now →</MagneticButton>
                </Link>
             </Reveal>
          </div>
        </div>
        
      </div>
    </div>
  );
}
