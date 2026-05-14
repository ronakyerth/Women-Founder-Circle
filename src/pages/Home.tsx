import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import MagneticButton from '../components/shared/MagneticButton';
import { Reveal, StaggerReveal } from '../components/shared/RevealOnScroll';
import { ZONES } from '../lib/constants';

const TIMELINE = [
  { month: "Jun '26", theme: "Foundations", details: "Pricing workshop" },
  { month: "Jul '26", theme: "Digital Presence", details: "Website weekend" },
  { month: "Aug '26", theme: "Brand & Story", details: "Personal branding" },
  { month: "Sep '26", theme: "Instagram Mastery", details: "Meta Ads" },
  { month: "Oct '26", theme: "Sales & Pitching", details: "Pitch Olympics" },
  { month: "Nov '26", theme: "Festive Commerce", details: "Diwali Bazaar" },
  { month: "Dec '26", theme: "Year-End Review", details: "WFC Awards Night", highlight: true },
  { month: "Jan '27", theme: "Planning Year 2", details: "AI Automation w/ Ronak" },
  { month: "Feb '27", theme: "Customer Love", details: "Reviews systems" },
  { month: "Mar '27", theme: "Women's Month", details: "Mega event" },
  { month: "Apr '27", theme: "Scale", details: "Hiring first hire" },
  { month: "May '27", theme: "Renewal", details: "Reflection" },
];

const FAQS = [
  { q: "Is ₹3,999 actually worth it?", a: "The gap between standard networking and WFC is execution. You're not paying for a group chat; you're paying for verified structured leads and capability training." },
  { q: "How is this different from BNI?", a: "While BNI is fantastic, it costs ₹60k–1 Lakh. WFC occupies the missing middle for founders looking for the same structured warm referral system at a ₹3,999 entry point." },
  { q: "What if my category is taken in my zone?", a: "We enforce strict one-category-per-zone lock-ins to prevent conflict of interest. If your category is taken, you can either pick a neighboring zone or join the waitlist." },
  { q: "Who is teaching the AI module?", a: "Ronak Desai, our Strategic Advisor built the curriculum to help micro-founders automate repetitive tasks giving them more time to grow their revenue." }
];

export default function Home() {
  const { scrollY } = useScroll();
  const parallaxY1 = useTransform(scrollY, [0, 1000], [0, -100]);
  const parallaxY2 = useTransform(scrollY, [0, 1000], [0, -50]);
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);

  return (
    <div className="overflow-hidden">
      {/* SECTION 2: Hero */}
      <section className="relative min-h-[90vh] flex items-center pt-32 pb-20 overflow-hidden bg-plum-gradient text-white">
        <div className="noise-bg" />
        <div className="w-full max-w-7xl mx-auto px-6 relative z-10 grid md:grid-cols-2 gap-12 items-center">
          <div className="max-w-2xl">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                visible: { transition: { staggerChildren: 0.1 } }
              }}
            >
              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
                }}
                className="text-gold uppercase tracking-[0.2em] text-xs font-semibold mb-6"
              >
                Backed by Bangalore Women Power · 1.5 Lakh Women
              </motion.p>
              
              <motion.h1
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
                }}
                className="font-serif text-5xl md:text-6xl lg:text-[72px] leading-[1.05] tracking-tight mb-6"
              >
                Bangalore's first <span className="relative inline-block text-gold">verified
                  <motion.svg
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1, delay: 0.8, ease: "easeInOut" }}
                    className="absolute -bottom-2 md:-bottom-4 left-0 w-full h-auto text-gold"
                    viewBox="0 0 200 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                  >
                    <path d="M5 15Q50 -5 195 15" strokeLinecap="round" />
                  </motion.svg>
                </span> network for serious women founders.
              </motion.h1>

              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
                }}
                className="text-lg md:text-xl text-white/80 max-w-xl mb-10 font-light"
              >
                One seat per category. Five neighbourhoods. Real referrals, real revenue, real recognition — at ₹3,999/year.
              </motion.p>

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
                }}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-4"
              >
                 <Link to="/apply">
                   <MagneticButton>
                     Apply for Founding Membership <span className="font-serif italic font-light ml-1">→</span>
                   </MagneticButton>
                 </Link>
                 <p className="text-sm text-white/60">
                   Early bird closes soon · 20 founders already in
                 </p>
              </motion.div>
            </motion.div>
          </div>

          <div className="relative h-full hidden md:flex items-center justify-center">
             <motion.div 
               animate={{ y: [0, -15, 0] }} 
               transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
               className="relative z-10 w-72 aspect-[3/4] bg-white rounded-[24px] p-6 shadow-2xl rotate-2"
             >
               <div className="h-full border-2 border-border/40 rounded-xl flex items-center justify-center flex-col gap-4 text-center p-6 bg-bg">
                 <div className="w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center text-2xl">✨</div>
                 <h3 className="font-serif text-xl tracking-tight text-primary">Founding Member</h3>
                 <div className="h-px w-12 bg-border"></div>
                 <p className="text-xs text-muted uppercase tracking-wider">Seat Assigned</p>
               </div>
             </motion.div>
             <motion.div 
               animate={{ y: [0, 15, 0] }} 
               transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
               className="absolute z-0 top-10 -left-10 w-72 aspect-[3/4] bg-white/10 backdrop-blur-md rounded-[24px] border border-white/20 -rotate-6"
             />
             <motion.div 
               animate={{ y: [0, -10, 0] }} 
               transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
               className="absolute z-0 -bottom-10 right-0 w-64 aspect-[3/4] bg-gold/10 backdrop-blur-md rounded-[24px] border border-gold/20 rotate-12"
             />
          </div>
        </div>
      </section>

      {/* SECTION 3: Trust Strip */}
      <div className="bg-trust py-8 border-y border-[#EAE3D5]">
        <div className="max-w-7xl mx-auto px-6">
           <div className="flex flex-wrap md:flex-nowrap justify-between items-center gap-6 text-sm font-medium text-primary/70">
             <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gold"></span> Recognized by Meta</div>
             <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gold"></span> 1.5L+ Member Community</div>
             <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gold"></span> Mentored by ex-Ola, Mahindra, Repos leaders</div>
           </div>
        </div>
      </div>

      {/* SECTION 4: The Problem */}
      <section className="py-24 bg-bg">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <h2 className="font-serif text-4xl md:text-5xl text-primary max-w-3xl mb-16 tracking-tight">
              Free groups give you noise. Premium networks cost ₹80,000. WFC is the missing middle.
            </h2>
          </Reveal>
          
          <StaggerReveal className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-[24px] bg-white border border-border flex flex-col gap-4">
              <div className="w-12 h-12 rounded-full bg-trust flex items-center justify-center mb-4">💬</div>
              <h3 className="font-serif text-xl text-primary">Free Communities</h3>
              <p className="text-muted text-sm leading-relaxed">No structure. No mandated referrals. Just noise and self-promotion.</p>
            </div>
            
            <div className="p-8 rounded-[24px] bg-white border border-border flex flex-col gap-4">
              <div className="w-12 h-12 rounded-full bg-trust flex items-center justify-center mb-4">💼</div>
              <h3 className="font-serif text-xl text-primary">Premium Networks</h3>
              <p className="text-muted text-sm leading-relaxed">Inaccessible for micro-founders. High entry barrier at ₹60K–1L/year.</p>
            </div>
            
            <div className="p-8 rounded-[24px] bg-white border-2 border-gold relative shadow-sm scale-[1.02] transform transition-transform">
              <div className="absolute top-0 right-8 -mt-3 bg-gold text-primary text-[10px] font-bold uppercase tracking-widest py-1 px-3 rounded-full">The Sweet Spot</div>
              <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center mb-4">👑</div>
              <h3 className="font-serif text-xl text-primary">WFC Ecosystem</h3>
              <p className="text-charcoal font-medium text-sm leading-relaxed">Structured, hyperlocal, AI-enabled capability building at ₹3,999/year.</p>
            </div>
          </StaggerReveal>
        </div>
      </section>

      {/* SECTION 5: What You Get (Bento Grid) */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="mb-16">
            <h2 className="font-serif text-4xl md:text-5xl text-primary mb-4 tracking-tight">What ₹3,999 unlocks</h2>
            <p className="text-lg text-muted">Over ₹80,000 in equivalent value. The gap is the product.</p>
          </Reveal>
          
          <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-6 auto-rows-[240px]">
            {/* Bento 1: Large */}
            <Reveal className="md:col-span-2 lg:col-span-3 row-span-2 group" delay={0.1}>
              <div className="h-full w-full rounded-[24px] bg-trust border border-border p-8 flex flex-col justify-between hover:-translate-y-1 hover:border-gold transition-all duration-300 relative overflow-hidden">
                <div className="z-10 relative">
                  <h3 className="font-serif text-2xl text-primary mb-2">Verified Founder Badge</h3>
                  <p className="text-sm text-muted max-w-sm">Elevate your credibility instantly with industry-recognized verification status within the BLR ecosystem.</p>
                </div>
                <div className="absolute bottom-[-10%] right-[-5%] w-3/4 aspect-video bg-white rounded-t-xl shadow-lg border border-border/50 translate-x-[10%] translate-y-[10%] group-hover:translate-x-[5%] group-hover:translate-y-[5%] transition-transform duration-500 flex items-center justify-center text-primary/20">
                   [Badge Mockup]
                </div>
              </div>
            </Reveal>

            {/* Bento 2: Medium */}
            <Reveal className="md:col-span-2 lg:col-span-3 row-span-1 group" delay={0.2}>
              <div className="h-full w-full rounded-[24px] bg-bg border border-border p-8 hover:-translate-y-1 hover:border-gold transition-all duration-300">
                <h3 className="font-serif text-xl text-primary mb-2">Hyperlocal Chapter</h3>
                <p className="text-sm text-muted">30 non-competing founders. Only one seat per category. Complete market capture in your neighbourhood.</p>
              </div>
            </Reveal>

            {/* Bento 3: Medium */}
            <Reveal className="md:col-span-2 lg:col-span-3 row-span-1 group" delay={0.3}>
              <div className="h-full w-full rounded-[24px] bg-primary text-white border border-border p-8 hover:-translate-y-1 hover:border-gold transition-all duration-300">
                <h3 className="font-serif text-xl mb-2 text-gold">AI & Digital Training</h3>
                <p className="text-sm text-white/70">Monthly masterclasses led by Ronak Desai to automate your operations and scale your brand.</p>
              </div>
            </Reveal>

            {/* Bentos Small */}
            <Reveal className="md:col-span-1 lg:col-span-2 row-span-1 group" delay={0.4}>
              <div className="h-full w-full rounded-[24px] bg-white border border-border p-8 hover:-translate-y-1 hover:border-gold transition-all duration-300">
                <h3 className="font-serif text-lg text-primary mb-2">BWP Spotlights</h3>
                <p className="text-xs text-muted">Dedicated visibility across the 1.5 Lakh member group.</p>
              </div>
            </Reveal>
            <Reveal className="md:col-span-1 lg:col-span-2 row-span-1 group" delay={0.5}>
              <div className="h-full w-full rounded-[24px] bg-white border border-border p-8 hover:-translate-y-1 hover:border-gold transition-all duration-300">
                <h3 className="font-serif text-lg text-primary mb-2">Referral Engine</h3>
                <p className="text-xs text-muted">Mandated, warm, cross-traded business passing.</p>
              </div>
            </Reveal>
            <Reveal className="md:col-span-2 lg:col-span-2 row-span-1 group" delay={0.6}>
              <div className="h-full w-full rounded-[24px] bg-white border border-border p-8 hover:-translate-y-1 hover:border-gold transition-all duration-300">
                <h3 className="font-serif text-lg text-primary mb-2">Subsidized Services</h3>
                <p className="text-xs text-muted">Internal commerce pricing for essential business tech.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SECTION 6: Founders */}
      <section className="py-24 bg-bg overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="mb-16">
            <h2 className="font-serif text-4xl md:text-5xl text-primary tracking-tight">The Unreplicable Foundation</h2>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-16">
            {/* Swati */}
            <Reveal>
              <div className="group">
                <div className="w-full aspect-[4/5] bg-trust rounded-3xl mb-8 overflow-hidden relative">
                  <motion.div style={{ y: parallaxY1 }} className="absolute inset-0 bg-coral/20 flex flex-col items-center justify-center p-8 text-center">
                    <span className="font-serif text-3xl text-primary/40 [writing-mode:vertical-rl] -rotate-180 absolute right-4 bottom-4">Swati Desai</span>
                    <span className="text-sm font-medium">[ Founder Photo Placeholder ]</span>
                  </motion.div>
                </div>
                <h3 className="font-serif text-3xl text-primary mb-2">Swati Desai</h3>
                <p className="text-gold font-medium mb-6 uppercase tracking-widest text-xs">Founder, WFC & Bangalore Women Power</p>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3 text-sm text-charcoal/80">
                    <span className="text-gold mt-1">✦</span>
                    Deep community-building expertise driving 1.5L+ engaged members.
                  </li>
                  <li className="flex items-start gap-3 text-sm text-charcoal/80">
                    <span className="text-gold mt-1">✦</span>
                    Recognized community architect by Meta.
                  </li>
                  <li className="flex items-start gap-3 text-sm text-charcoal/80">
                    <span className="text-gold mt-1">✦</span>
                    Creates zero-cost customer acquisition through trusted community dynamics.
                  </li>
                </ul>
              </div>
            </Reveal>

            {/* Ronak */}
            <Reveal delay={0.2}>
              <div className="group">
                <div className="w-full aspect-[4/5] bg-trust rounded-3xl mb-8 overflow-hidden relative">
                  <motion.div style={{ y: parallaxY2 }} className="absolute inset-0 bg-forest/20 flex flex-col items-center justify-center p-8 text-center mt-[-10%] h-[120%]">
                    <span className="font-serif text-3xl text-primary/40 [writing-mode:vertical-rl] -rotate-180 absolute right-4 bottom-12">Ronak Desai</span>
                    <span className="text-sm font-medium">[ Advisor Photo Placeholder ]</span>
                  </motion.div>
                </div>
                <h3 className="font-serif text-3xl text-primary mb-2">Ronak Desai</h3>
                <p className="text-gold font-medium mb-6 uppercase tracking-widest text-xs">Strategic Advisor — Digital, AI & Growth</p>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3 text-sm text-charcoal/80">
                    <span className="text-gold mt-1">✦</span>
                    15 years scaling operational growth at Ola, Mahindra, Repos Energy.
                  </li>
                  <li className="flex items-start gap-3 text-sm text-charcoal/80">
                    <span className="text-gold mt-1">✦</span>
                    AI integration and automation expert for small businesses.
                  </li>
                  <li className="flex items-start gap-3 text-sm text-charcoal/80">
                    <span className="text-gold mt-1">✦</span>
                    National digital reach via a 16K+ audience of practitioners.
                  </li>
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SECTION 7: The Five Zones */}
      <section className="py-24 bg-white border-y border-border">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="mb-16">
            <h2 className="font-serif text-4xl md:text-5xl text-primary tracking-tight mb-4">Five neighbourhoods. <br/>Thirty founders each.</h2>
            <p className="text-lg text-muted">A hyper-local strategy. Select your zone to lock your category.</p>
          </Reveal>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ZONES.map((zone, i) => (
              <Reveal key={zone.id} delay={i * 0.1}>
                <div className="p-8 rounded-[24px] border border-border hover:border-gold transition-colors group">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-serif text-2xl text-primary group-hover:text-gold transition-colors">{zone.name}</h3>
                    <div className="bg-trust text-xs font-semibold px-3 py-1 rounded-full text-primary">Open</div>
                  </div>
                  <p className="text-sm text-muted mb-8 h-10">{zone.areas}</p>
                  
                  <div className="w-full bg-trust h-2 rounded-full overflow-hidden mb-2">
                    <motion.div 
                      className="bg-gold h-full"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${Math.floor(Math.random() * 40) + 10}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                    />
                  </div>
                  <div className="text-xs text-muted font-medium mb-6">Spots filling fast</div>
                  
                  <Link to={`/zones/${zone.slug}`} className="text-primary font-medium text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                    View Zone <span className="text-gold">→</span>
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: 12-Month Journey Roadmap */}
      <section className="py-24 bg-bg overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="mb-16">
            <h2 className="font-serif text-4xl md:text-5xl text-primary tracking-tight">Your first 12 months <br/>in the Circle</h2>
          </Reveal>
        </div>

        <div className="pl-6 md:pl-[calc((100vw-80rem)/2+1.5rem)] pb-8 overflow-x-auto snap-x snap-mandatory hide-scrollbar">
          <motion.div 
            drag="x"
            dragConstraints={{ right: 0, left: -2000 }}
            className="flex gap-6 w-max cursor-grab active:cursor-grabbing px-6"
          >
            {TIMELINE.map((item, i) => (
              <div 
                key={i} 
                className={`snap-center shrink-0 w-[280px] p-8 rounded-[24px] relative overflow-hidden transition-all duration-300 ${
                  item.highlight ? 'bg-primary text-white border border-gold/50 shadow-xl' : 'bg-white border border-border'
                }`}
              >
                {item.highlight && <div className="absolute top-0 right-0 w-32 h-32 bg-gold/20 blur-3xl rounded-full" />}
                <p className={`text-xs font-bold uppercase tracking-widest mb-4 ${item.highlight ? 'text-gold' : 'text-gold'}`}>{item.month}</p>
                <h3 className={`font-serif text-2xl mb-2 ${item.highlight ? 'text-white' : 'text-primary'}`}>{item.theme}</h3>
                <p className={`text-sm ${item.highlight ? 'text-white/70' : 'text-muted'}`}>{item.details}</p>
                
                <div className={`mt-12 h-1 w-full rounded-full overflow-hidden ${item.highlight ? 'bg-white/20' : 'bg-trust'}`}>
                  <div className={`h-full w-1/4 ${item.highlight ? 'bg-gold' : 'bg-primary/20'}`} />
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* SECTION 9: Member Spotlight Carousel */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <Reveal className="mb-16">
            <h2 className="font-serif text-4xl md:text-5xl text-primary tracking-tight">Meet the founding 20</h2>
          </Reveal>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
              <Reveal key={item} delay={item * 0.05}>
                <div className="aspect-square bg-trust rounded-2xl p-6 flex flex-col justify-end text-left relative overflow-hidden group">
                  <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors" />
                  <div className="absolute top-4 right-4 w-6 h-6 bg-gold rounded-full flex items-center justify-center text-[10px]">✓</div>
                  <div className="relative z-10">
                    <h4 className="font-serif text-lg text-primary">Founder {item}</h4>
                    <p className="text-xs text-muted">Category Placeholder</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-12">
            <Link to="/members">
              <MagneticButton variant="outline">View Full Directory</MagneticButton>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 10: Pricing */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl text-primary mb-4 tracking-tight">Choose your seat</h2>
            <p className="text-lg text-muted">Spots are strictly limited to one category per zone.</p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-8 items-center max-w-5xl mx-auto">
            {/* Card 1 */}
            <Reveal delay={0.1}>
              <div className="rounded-[24px] border border-border p-8 flex flex-col items-center text-center">
                <h3 className="font-serif text-xl text-primary mb-2">Early Bird Pass</h3>
                <div className="text-4xl font-serif text-charcoal mb-2">₹3,999<span className="text-sm font-sans text-muted">/year</span></div>
                <p className="text-xs text-gold font-medium uppercase tracking-widest mb-8">Until June 10</p>
                
                <ul className="space-y-4 text-sm text-left w-full mb-8">
                  <li className="flex items-center gap-2">✓ All 12 deliverables</li>
                  <li className="flex items-center gap-2 font-medium">✓ Founding Member badge (permanent)</li>
                  <li className="flex items-center gap-2">✓ One seat per category lock-in</li>
                </ul>
                <Link to="/apply" className="w-full">
                  <MagneticButton variant="outline" className="w-full">Apply Now</MagneticButton>
                </Link>
              </div>
            </Reveal>

            {/* Card 2 - Featured */}
            <Reveal delay={0.3} className="relative z-10 scale-[1.05]">
              <div className="rounded-[24px] bg-primary text-white p-10 flex flex-col items-center text-center shadow-xl border border-gold/30">
                <div className="absolute top-0 -mt-3 bg-gold text-primary text-[10px] font-bold uppercase tracking-widest py-1 px-4 rounded-full">Most Popular</div>
                <h3 className="font-serif text-2xl text-gold mb-2">Standard Founder</h3>
                <div className="text-5xl font-serif mb-2">₹4,999<span className="text-sm font-sans text-white/60">/year</span></div>
                <p className="text-xs text-white/50 uppercase tracking-widest mb-8">From June 11</p>
                
                <ul className="space-y-4 text-sm text-left w-full mb-8 text-white/80">
                  <li className="flex items-center gap-2">✓ All 12 deliverables</li>
                  <li className="flex items-center gap-2">✓ Standard Member Status</li>
                  <li className="flex items-center gap-2">✓ One seat per category lock-in</li>
                </ul>
                <Link to="/apply" className="w-full">
                  <MagneticButton className="w-full">Apply Now</MagneticButton>
                </Link>
              </div>
            </Reveal>

            {/* Card 3 */}
            <Reveal delay={0.2}>
              <div className="rounded-[24px] border border-border p-8 flex flex-col items-center text-center bg-trust">
                <h3 className="font-serif text-xl text-primary mb-2">Elite Circle</h3>
                <div className="text-4xl font-serif text-charcoal mb-2">₹14,999<span className="text-sm font-sans text-muted">/year</span></div>
                <p className="text-xs text-muted uppercase tracking-widest mb-8">Application Only</p>
                
                <ul className="space-y-4 text-sm text-left w-full mb-8">
                  <li className="flex items-center gap-2">✓ Cross-city access</li>
                  <li className="flex items-center gap-2">✓ Swati 1:1 strategy sessions</li>
                  <li className="flex items-center gap-2">✓ Priority everything</li>
                </ul>
                <Link to="/apply" className="w-full">
                  <MagneticButton variant="ghost" className="w-full border border-primary/10">Apply for Elite</MagneticButton>
                </Link>
              </div>
            </Reveal>
          </div>
          
          <div className="text-center mt-12">
            <p className="text-sm text-muted">Joining with a team? Bulk of 5 / 10 / 20 available. <Link to="/contact" className="text-primary underline">Talk to us.</Link></p>
          </div>
        </div>
      </section>

      {/* SECTION 11: FAQ */}
      <section className="py-24 bg-trust">
        <div className="max-w-3xl mx-auto px-6">
          <Reveal className="text-center mb-16">
            <h2 className="font-serif text-4xl text-primary tracking-tight">Common Questions</h2>
          </Reveal>
          
          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div 
                  className={`border border-border/50 rounded-2xl bg-white overflow-hidden transition-all duration-300 ${openFAQ === i ? 'shadow-md' : ''}`}
                >
                  <button 
                    className="w-full text-left px-6 py-6 flex justify-between items-center bg-white"
                    onClick={() => setOpenFAQ(openFAQ === i ? null : i)}
                  >
                    <span className="font-medium text-lg text-primary pr-8">{faq.q}</span>
                    <ChevronDown className={`shrink-0 text-gold transition-transform duration-300 ${openFAQ === i ? 'rotate-180' : ''}`} size={20} />
                  </button>
                  <AnimatePresence>
                    {openFAQ === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="px-6 pb-6 pt-0 text-muted text-sm leading-relaxed border-t border-trust mt-2 pt-4">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 12: Final CTA */}
      <section className="py-24 bg-plum-gradient text-white relative overflow-hidden">
        <div className="noise-bg" />
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <Reveal>
            <h2 className="font-serif text-5xl md:text-6xl text-gold mb-6 tracking-tight">Your category may already be taken.</h2>
            <p className="text-xl text-white/80 mb-10 font-light max-w-2xl mx-auto">Check availability in your zone before you decide.</p>
            <Link to="/apply">
              <MagneticButton>Apply for Founding Membership</MagneticButton>
            </Link>
            <p className="text-sm text-white/50 mt-6">Or talk to Swati directly: <a href="#" className="underline hover:text-white transition-colors">WhatsApp us</a></p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
