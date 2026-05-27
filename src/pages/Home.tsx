import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import MagneticButton from '../components/shared/MagneticButton';
import { Reveal, StaggerReveal } from '../components/shared/RevealOnScroll';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ZONES } from '../lib/constants';

type ApiMember = {
  id: number;
  business_name: string;
  founder_name: string;
  category: string;
  zone: string;
  website?: string;
  social_link?: string;
  image_url?: string;
};

const getDirectImageUrl = (url: string | undefined): string => {
  if (!url) return '';
  if (url.includes('drive.google.com')) {
    let id = '';
    if (url.includes('/d/')) {
      id = url.split('/d/')[1]?.split('/')[0];
    } else if (url.includes('id=')) {
      id = url.split('id=')[1]?.split('&')[0];
    }
    if (id) {
      // Use lh3.googleusercontent.com directly to bypass Drive redirects and CORS/CORP issues
      return `https://lh3.googleusercontent.com/d/${id}=w800`;
    }
  }
  return url;
};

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
  useDocumentTitle({ 
    title: '', 
    description: 'Join Women Founder Circle, a premier network for women entrepreneurs scaling their businesses to the next level.',
    keywords: 'Women Founders, Women Entrepreneurs, Business Network, Startup, Founders Circle, Women in Business'
  });
  const { scrollY } = useScroll();
  const parallaxY1 = useTransform(scrollY, [0, 1000], [0, -100]);
  const parallaxY2 = useTransform(scrollY, [0, 1000], [0, -50]);
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);
  const [members, setMembers] = useState<ApiMember[]>([]);

  useEffect(() => {
    fetch('/api/members')
      .then(res => res.json())
      .then((data: ApiMember[]) => {
        if (data && data.length > 0) {
          setMembers(data);
        }
      })
      .catch(console.error);
  }, []);

  return (
    <div className="overflow-hidden">
      {/* SECTION 2: Hero */}
      <section className="relative min-h-[90vh] flex items-center pt-32 pb-20 overflow-hidden text-white">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center md:hidden bg-[#2a0a18]"
          style={{ backgroundImage: 'url("https://storage.googleapis.com/women-founder-circle/Home%20Hero%20Mobile%20Banner.png")' }}
        />
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center hidden md:block bg-[#2a0a18]"
          style={{ backgroundImage: 'url("https://storage.googleapis.com/women-founder-circle/Home%20Hero%20Desktop.png")' }}
        />
        <div className="absolute inset-0 z-0 bg-gradient-to-r from-[#2A0A18]/90 via-[#2A0A18]/70 to-[#2A0A18]/10" />
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-transparent to-[#2A0A18]/60 md:hidden" />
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
                className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mt-4"
              >
                 <Link to="/apply" className="inline-flex items-center group">
                   <div className="bg-gold text-[#2A0A18] px-8 py-4 text-lg rounded-xl font-semibold flex items-center gap-2 transition-transform hover:scale-105 border border-transparent shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:shadow-[0_0_30px_rgba(212,175,55,0.5)]">
                     Apply for Membership <span className="font-light text-xl ml-1 group-hover:translate-x-1 transition-transform">→</span>
                   </div>
                 </Link>
                 <div className="flex items-center gap-4">
                   <div className="flex -space-x-4">
                     <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&q=80" alt="Founder 1" referrerPolicy="no-referrer" className="w-12 h-12 rounded-full border-2 border-white object-cover grayscale hover:grayscale-0 transition-all z-40 relative shadow-md" />
                     <img src="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&q=80" alt="Founder 2" referrerPolicy="no-referrer" className="w-12 h-12 rounded-full border-2 border-white object-cover grayscale hover:grayscale-0 transition-all z-30 relative shadow-md" />
                     <img src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=100&q=80" alt="Founder 3" referrerPolicy="no-referrer" className="w-12 h-12 rounded-full border-2 border-white object-cover grayscale hover:grayscale-0 transition-all z-20 relative shadow-md" />
                     <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80" alt="Founder 4" referrerPolicy="no-referrer" className="w-12 h-12 rounded-full border-2 border-white object-cover grayscale hover:grayscale-0 transition-all z-10 relative shadow-md" />
                   </div>
                   <div className="flex flex-col">
                     <span className="font-bold text-white text-base">250+ founders</span>
                     <span className="text-white/70 text-sm">already in</span>
                   </div>
                 </div>
              </motion.div>
            </motion.div>
          </div>

          <div className="relative h-full flex items-center justify-center md:translate-x-4 mt-12 md:mt-0">
             <div className="absolute z-0 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gold/5 rounded-full blur-[100px]" />
             
             <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               transition={{ duration: 0.8, delay: 0.3 }}
               className="relative z-10 w-full max-w-md bg-white/10 backdrop-blur-xl rounded-[32px] p-8 shadow-2xl border border-white/20"
             >
               <h3 className="font-serif text-[32px] text-white mb-10 leading-[1.1] tracking-tight">What you've rarely been given in one place</h3>
               
               <div className="space-y-8 relative before:absolute before:inset-y-3 before:left-[23px] before:w-px before:bg-gradient-to-b before:from-white/60 before:via-white/30 before:to-transparent">
                 
                 <div className="flex gap-5 relative">
                   <div className="w-[48px] h-[48px] rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/30 z-10 text-xl shadow-sm">📍</div>
                   <div className="pt-1">
                     <h4 className="text-white font-serif text-xl leading-none mb-2">Hyperlocal Proximity</h4>
                     <p className="text-sm text-white/80 font-medium">A neighborhood you can actually walk to</p>
                   </div>
                 </div>
                 
                 <div className="flex gap-5 relative">
                   <div className="w-[48px] h-[48px] rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/30 z-10 text-xl shadow-sm">🤝</div>
                   <div className="pt-1">
                     <h4 className="text-white font-serif text-xl leading-none mb-2">Structured Economics</h4>
                     <p className="text-sm text-white/80 font-medium">Tracked, mandatory referrals</p>
                   </div>
                 </div>

                 <div className="flex gap-5 relative">
                   <div className="w-[48px] h-[48px] rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/30 z-10 text-xl shadow-sm">⚡</div>
                   <div className="pt-1">
                     <h4 className="text-white font-serif text-xl leading-none mb-2">Current Curriculum</h4>
                     <p className="text-sm text-white/80 font-medium">AI and workflows for 2026+</p>
                   </div>
                 </div>

               </div>
               
               <div className="mt-10 pt-8 border-t border-white/20 text-[13px] text-white/90 font-medium text-center bg-white/5 -mx-8 px-8 -mb-8 pb-8 rounded-b-[32px] leading-relaxed">
                 Most networks offer only one or two of these pillars. The magic of WFC is where all three intersect.
               </div>
               
             </motion.div>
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
      <section className="py-32 bg-bg text-center text-primary">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <h2 className="font-serif text-[40px] md:text-[56px] leading-[1.1] text-primary max-w-4xl mx-auto mb-6 tracking-tight">
              Why Bangalore needs a new space for women founders
            </h2>
            <p className="text-lg md:text-xl text-charcoal/80 max-w-3xl mx-auto mb-20 font-medium">
              For too long, women entrepreneurs have had to choose between chaotic free groups and expensive corporate networks. We built the middle ground.
            </p>
          </Reveal>
          
          <StaggerReveal className="grid md:grid-cols-3 gap-8 text-left">
            {/* Free */}
            <div className="p-8 md:p-10 rounded-none bg-[#FAFAFA] border border-[#EBEBEB] flex flex-col group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <h3 className="font-serif text-2xl text-[#1A1A1A] mb-4 group-hover:text-gold transition-colors">Free WhatsApp Groups</h3>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="font-serif text-4xl text-[#1A1A1A]">₹0</span>
                <span className="text-sm text-gray-500 font-medium">/ year</span>
              </div>
              <p className="italic text-[#1A1A1A]/70 text-[15px] pb-8 border-b border-[#EBEBEB] mb-8">Noisy and unverified</p>
              
              <ul className="space-y-4">
                <li className="flex items-start gap-4"><span className="text-[#FF4A4A] mt-0.5 text-lg">✕</span> <span className="text-gray-700 text-[15px]">Spam messages & random forwards</span></li>
                <li className="flex items-start gap-4"><span className="text-[#FF4A4A] mt-0.5 text-lg">✕</span> <span className="text-gray-700 text-[15px]">No vetting or quality control</span></li>
                <li className="flex items-start gap-4"><span className="text-[#FF4A4A] mt-0.5 text-lg">✕</span> <span className="text-gray-700 text-[15px]">Fake profiles & time-wasters</span></li>
                <li className="flex items-start gap-4"><span className="text-[#FF4A4A] mt-0.5 text-lg">✕</span> <span className="text-gray-700 text-[15px]">Zero structured networking</span></li>
              </ul>
            </div>
            
            {/* Traditional */}
            <div className="p-8 md:p-10 rounded-none bg-[#FAFAFA] border border-[#EBEBEB] flex flex-col group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <h3 className="font-serif text-2xl text-[#1A1A1A] mb-4 group-hover:text-gold transition-colors">Traditional Networks</h3>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="font-serif text-4xl text-[#1A1A1A]">₹80,000<span className="text-2xl font-sans">+</span></span>
                <span className="text-sm text-gray-500 font-medium">/ year</span>
              </div>
              <p className="italic text-[#1A1A1A]/70 text-[15px] pb-8 border-b border-[#EBEBEB] mb-8">Prohibitively expensive</p>
              
              <ul className="space-y-4">
                <li className="flex items-start gap-4"><span className="text-[#FF4A4A] mt-0.5 text-lg">✕</span> <span className="text-gray-700 text-[15px]">Corporate-heavy, male-dominated</span></li>
                <li className="flex items-start gap-4"><span className="text-[#FF4A4A] mt-0.5 text-lg">✕</span> <span className="text-gray-700 text-[15px]">High pressure to give referrals</span></li>
                <li className="flex items-start gap-4"><span className="text-[#FF4A4A] mt-0.5 text-lg">✕</span> <span className="text-gray-700 text-[15px]">Rigid weekly attendance rules</span></li>
                <li className="flex items-start gap-4"><span className="text-[#FF4A4A] mt-0.5 text-lg">✕</span> <span className="text-gray-700 text-[15px]">Intimidating for early-stage founders</span></li>
              </ul>
            </div>
            
            {/* WFC */}
            <div className="p-8 md:p-10 rounded-none bg-[#2A0A18] border-2 border-gold relative flex flex-col shadow-2xl transform md:scale-105 z-10 transition-all duration-500 hover:scale-[1.05]">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gold text-[#2A0A18] text-[11px] font-bold uppercase tracking-widest py-1 px-4 shadow-md whitespace-nowrap">Our Solution</div>
              <h3 className="font-serif text-2xl text-white mb-4">Women Founders Circle</h3>
              <div className="flex items-baseline gap-1 mb-2 text-gold">
                <span className="font-serif text-4xl">₹3,999</span>
                <span className="text-sm text-gold/80 font-medium">/ year</span>
              </div>
              <p className="italic text-white/70 text-[15px] pb-8 border-b border-white/10 mb-8">The missing middle</p>
              
              <ul className="space-y-4">
                <li className="flex items-start gap-4"><span className="text-gold mt-0.5 text-lg">✓</span> <span className="text-white/90 text-[15px]">100% verified women founders only</span></li>
                <li className="flex items-start gap-4"><span className="text-gold mt-0.5 text-lg">✓</span> <span className="text-white/90 text-[15px]">Hyperlocal Bangalore chapters</span></li>
                <li className="flex items-start gap-4"><span className="text-gold mt-0.5 text-lg">✓</span> <span className="text-white/90 text-[15px]">Structured, supportive referrals</span></li>
                <li className="flex items-start gap-4"><span className="text-gold mt-0.5 text-lg">✓</span> <span className="text-white/90 text-[15px]">Premium networking, affordable price</span></li>
              </ul>
            </div>
          </StaggerReveal>
        </div>
      </section>

      {/* SECTION 4.5: What is WFC */}
      <section className="py-24 bg-[#FAF6F0] relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gold/5 rounded-full blur-[100px]" />
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gold/5 rounded-full blur-[100px]" />
        </div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <Reveal className="mb-20 text-center">
            <h2 className="font-serif text-[40px] md:text-[56px] leading-[1.1] text-primary tracking-tight">
              What is Women Founders Circle (WFC)?
            </h2>
            <p className="text-xl text-charcoal/80 mt-6 max-w-3xl mx-auto font-medium">
              We are a curated, hyperlocal ecosystem designed for women founders in Bangalore to connect, collaborate, and grow.
            </p>
          </Reveal>

          <StaggerReveal className="grid md:grid-cols-3 gap-8">
            <motion.div 
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-[32px] p-10 border border-border/50 shadow-sm hover:shadow-xl relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-trust rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110" />
               <div className="w-16 h-16 rounded-full bg-trust text-gold flex items-center justify-center text-3xl mb-8 relative z-10">
                 🤝
               </div>
               <h3 className="font-serif text-2xl text-primary mb-4 relative z-10">Hyperlocal Chapters</h3>
               <p className="text-charcoal/80 leading-relaxed relative z-10">
                 We build communities based on Bangalore zones (e.g., Koramangala, Indiranagar) so you actually meet and build deep relationships without dealing with city traffic.
               </p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-[32px] p-10 border border-border/50 shadow-sm hover:shadow-xl relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#2A0A18]/5 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110" />
               <div className="w-16 h-16 rounded-full bg-[#2A0A18]/5 text-[#2A0A18] flex items-center justify-center text-3xl mb-8 relative z-10">
                 🛡️
               </div>
               <h3 className="font-serif text-2xl text-primary mb-4 relative z-10">100% Verified Founders</h3>
               <p className="text-charcoal/80 leading-relaxed relative z-10">
                 Every member undergoes a vetting process. No spam, no vendors pitching you constantly—just real founders going through similar journeys.
               </p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-[32px] p-10 border border-border/50 shadow-sm hover:shadow-xl relative overflow-hidden group"
            >
               <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110" />
               <div className="w-16 h-16 rounded-full bg-gold/10 text-gold flex items-center justify-center text-3xl mb-8 relative z-10">
                 📈
               </div>
               <h3 className="font-serif text-2xl text-primary mb-4 relative z-10">Structured Growth</h3>
               <p className="text-charcoal/80 leading-relaxed relative z-10">
                 Beyond just meetups, we offer a mandated referral system, monthly curriculum, and AI workflows to ensure your business actually grows.
               </p>
            </motion.div>
          </StaggerReveal>
        </div>
      </section>

      {/* SECTION 5: What You Get (Flywheel) */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="max-w-7xl mx-auto px-6 relative">
          <Reveal className="mb-16 text-center">
            <h2 className="font-serif text-4xl md:text-5xl text-primary mb-4 tracking-tight">What ₹3,999 unlocks</h2>
            <p className="text-lg text-muted">A structured engine worth over ₹80,000/year in equivalent business value.</p>
          </Reveal>
          
          {/* Desktop Flywheel */}
          <div className="relative w-full h-[600px] md:h-[800px] hidden md:flex items-center justify-center overflow-hidden my-12">
             {/* Concentric Circles (Orbits) */}
             <motion.div 
               className="absolute w-[700px] h-[700px] rounded-full border border-[#EBEBEB]"
               animate={{ rotate: 360 }}
               transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
             />
             <motion.div 
               className="absolute w-[450px] h-[450px] rounded-full border border-gold/30 border-dashed"
               animate={{ rotate: -360 }}
               transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
             />
             
             {/* Central Hub */}
             <motion.div 
                className="absolute z-30 w-56 h-56 bg-[#2A0A18] rounded-full flex flex-col items-center justify-center text-white shadow-[0_0_60px_rgba(212,175,55,0.4)] border border-gold/50"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
                viewport={{ once: true }}
             >
                <div className="absolute inset-0 rounded-full border border-gold/20 scale-110 animate-ping opacity-20" />
                <span className="font-serif text-[64px] leading-none mb-1">WFC</span>
                <span className="text-gold text-[11px] tracking-[0.2em] font-bold uppercase">The Ecosystem</span>
             </motion.div>
             
             {/* Flywheel Items */}
             {[
               { icon: '🔒', title: 'Category Exclusivity', desc: 'Your sector is locked in your zone. No direct competitors.' },
               { icon: '🤝', title: 'Mandatory Referrals', desc: 'Tracked minimums to ensure you actually get business.' },
               { icon: '🤖', title: 'AI Workflows', desc: 'Enterprise automation tailored specifically for founders.' },
               { icon: '🛡️', title: 'Verified Profiles', desc: '100% vetted community. Strict no-nonsense policy.' },
               { icon: '📢', title: 'BWP Spotlights', desc: 'Direct brand promotion to a 1.5 Lakh member network.' },
               { icon: '📚', title: 'Monthly Curriculum', desc: 'Result-oriented training from sales to systems.' },
             ].map((feat, i) => {
                const angle = (i * Math.PI * 2) / 6;
                // We want the items to sit on the outer circle
                const radius = 350; 
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;
                
                return (
                  <motion.div
                    key={i}
                    className="absolute bg-white w-[260px] p-6 rounded-[24px] shadow-2xl border border-border/60 z-40 flex flex-col items-center text-center group cursor-default"
                    initial={{ opacity: 0, scale: 0.5, x: 0, y: 0 }}
                    whileInView={{ opacity: 1, scale: 1, x, y }}
                    transition={{ 
                      duration: 0.8, 
                      delay: 0.2 + i * 0.1, 
                      type: "spring", stiffness: 70 
                    }}
                    viewport={{ once: true }}
                  >
                     <div className="absolute inset-0 bg-gold/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-[24px]" />
                     <div className="w-14 h-14 rounded-full bg-[#FAF6F0] border border-gold/20 text-2xl flex items-center justify-center mb-4 text-[#2A0A18] group-hover:scale-110 transition-transform shadow-sm relative z-10">
                       {feat.icon}
                     </div>
                     <h4 className="font-serif text-[19px] text-primary mb-2 relative z-10 leading-tight">{feat.title}</h4>
                     <p className="text-[13px] text-muted relative z-10 leading-relaxed">{feat.desc}</p>
                  </motion.div>
                );
             })}
          </div>

          {/* Mobile Linear View */}
          <div className="md:hidden grid gap-4 relative mt-16 pb-8">
            <div className="w-32 h-32 mx-auto bg-[#2A0A18] rounded-full flex flex-col items-center justify-center text-white shadow-[0_0_30px_rgba(212,175,55,0.4)] border border-gold/50 mb-8 relative">
              <div className="absolute inset-0 rounded-full border border-gold/20 scale-110 animate-ping opacity-20" />
              <span className="font-serif text-4xl mb-1">WFC</span>
              <span className="text-gold text-[9px] tracking-[0.2em] font-bold uppercase text-center leading-tight">The Ecosystem</span>
            </div>
            {[
               { icon: '🔒', title: 'Category Exclusivity', desc: 'Your sector is locked in your zone. No direct competitors.' },
               { icon: '🤝', title: 'Mandatory Referrals', desc: 'Tracked minimums to ensure you actually get business.' },
               { icon: '🤖', title: 'AI Workflows', desc: 'Enterprise automation tailored specifically for founders.' },
               { icon: '🛡️', title: 'Verified Profiles', desc: '100% vetted community. Strict no-nonsense policy.' },
               { icon: '📢', title: 'BWP Spotlights', desc: 'Direct brand promotion to a 1.5 Lakh member network.' },
               { icon: '📚', title: 'Monthly Curriculum', desc: 'Result-oriented training from sales to systems.' },
             ].map((feat, i) => (
              <motion.div
                key={i}
                className="bg-white p-5 rounded-[20px] shadow-sm border border-[#EBEBEB] flex items-start gap-4"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="w-12 h-12 shrink-0 rounded-full bg-[#FAF6F0] border border-gold/20 flex items-center justify-center text-xl text-[#2A0A18] shadow-sm mt-0.5">
                  {feat.icon}
                </div>
                <div>
                  <h4 className="font-serif text-lg text-primary mb-1 leading-tight">{feat.title}</h4>
                  <p className="text-[14px] text-muted leading-relaxed">{feat.desc}</p>
                </div>
              </motion.div>
            ))}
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
                <div className="w-full rounded-[24px] mb-8 overflow-hidden border border-border bg-trust">
                  <img 
                    src="https://storage.googleapis.com/ronak-ai-website/Swati%20Pic.jpeg" 
                    alt="Swati Desai" 
                    referrerPolicy="no-referrer"
                    className="w-full h-auto block"
                  />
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
                <div className="w-full rounded-[24px] mb-8 overflow-hidden border border-border bg-trust">
                  <img 
                    src="https://storage.googleapis.com/ronak-ai-website/Ronak%20Image%20Trainer.png" 
                    alt="Ronak Desai" 
                    referrerPolicy="no-referrer"
                    className="w-full h-auto block"
                  />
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

      {/* SECTION 8.5: Sectors Covered */}
      <section className="py-32 bg-[#2A0A18] text-white relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gold/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-white/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
            <Reveal>
              <h2 className="font-serif text-[40px] md:text-[56px] leading-[1.1] tracking-tight max-w-2xl">
                Sectors we cover
              </h2>
              <p className="text-lg md:text-xl text-white/70 mt-6 max-w-xl font-medium">
                One founder per category per zone. Exclusive representation to ensure true collaboration and zero competition.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
               <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-6 py-3 inline-flex items-center gap-3">
                 <span className="w-2.5 h-2.5 rounded-full bg-gold animate-pulse" />
                 <span className="text-sm font-bold tracking-widest uppercase text-gold">Applications open</span>
               </div>
            </Reveal>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
            {[
              { name: 'Food & Beverage', icon: '🍽️' },
              { name: 'Fashion & Apparel', icon: '👗' },
              { name: 'Jewelry & Accessories', icon: '✨' },
              { name: 'Health & Wellness', icon: '🌿' },
              { name: 'Professional Services', icon: '💼' },
              { name: 'Education & Coaching', icon: '📚' },
              { name: 'Arts & Home Decor', icon: '🎨' },
              { name: 'Tech & IT Services', icon: '💻' },
              { name: 'Real Estate', icon: '🏗️' },
              { name: 'Others', icon: '✦' }
            ].map((sector, i) => (
              <Reveal key={i} delay={i * 0.05}>
                <motion.div 
                  whileHover={{ y: -5, scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 hover:border-gold/50 rounded-[24px] p-6 h-full flex flex-col justify-between group cursor-default transition-colors shadow-lg"
                >
                  <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-2xl mb-8 group-hover:bg-gold/20 transition-colors">
                    {sector.icon}
                  </div>
                  <h3 className="font-serif text-[18px] leading-tight text-white/90 group-hover:text-gold transition-colors">
                    {sector.name}
                  </h3>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 9: Member Spotlight Carousel */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <Reveal className="mb-16">
            <h2 className="font-serif text-4xl md:text-5xl text-primary tracking-tight">Meet the founding 20</h2>
          </Reveal>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {members.length > 0 ? (
              members.slice(0, 8).map((member, i) => (
                <Reveal key={member.id} delay={i * 0.05}>
                  <div className="aspect-square bg-trust rounded-2xl p-6 flex flex-col justify-end text-left relative overflow-hidden group">
                    {member.image_url && (
                      <img 
                        src={getDirectImageUrl(member.image_url)} 
                        alt={member.founder_name} 
                        referrerPolicy="no-referrer" 
                        className="absolute inset-0 w-full h-full object-cover z-0"
                      />
                    )}
                    <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors z-0" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 z-0" />
                    <div className="absolute top-4 right-4 w-6 h-6 bg-gold rounded-full flex items-center justify-center text-[10px] z-10">✓</div>
                    <div className="relative z-10 text-white">
                      <h4 className="font-serif text-lg text-white">{member.founder_name}</h4>
                      <p className="text-xs text-white/90 mb-1">{member.business_name}</p>
                      <p className="text-[10px] text-white/70 uppercase tracking-widest">{member.category}</p>
                    </div>
                  </div>
                </Reveal>
              ))
            ) : (
              [1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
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
              ))
            )}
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
