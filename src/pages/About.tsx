import { Reveal, StaggerReveal } from '../components/shared/RevealOnScroll';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function About() {
  useDocumentTitle({ 
    title: 'About Us', 
    description: 'Learn about Women Founder Circle, our mission to empower female leadership, build lasting partnerships, and create economic opportunities.',
    keywords: 'About WFC, Women Founder Circle, Female Leadership, Women Empowerment, Impact'
  });
  return (
    <div className="pt-24 pb-24 bg-bg min-h-screen">
      <div className="max-w-6xl mx-auto px-6">
        {/* SECTION 1: Hero */}
        <div className="grid md:grid-cols-2 gap-12 items-center mb-32 pt-12">
          <Reveal>
            <h1 className="font-serif text-[48px] md:text-[64px] leading-[1.1] text-primary mb-6 tracking-tight">Built by women, <br className="hidden md:block"/>for women in business.</h1>
            <p className="text-lg md:text-xl text-charcoal/80 leading-relaxed font-medium max-w-lg">
              What started as a Facebook group during the pandemic has evolved into a 1.5 Lakh strong movement of female economic empowerment in Bangalore.
            </p>
          </Reveal>

          <Reveal delay={0.2}>
             <div className="w-full aspect-[4/3] bg-trust border border-border rounded-[32px] overflow-hidden shadow-xl">
               <img 
                 src="https://storage.googleapis.com/women-founder-circle/FB%20Group%20Image%201.jpg" 
                 alt="Bangalore Women Power Community" 
                 referrerPolicy="no-referrer"
                 className="w-full h-full object-cover"
               />
             </div>
          </Reveal>
        </div>

        <div className="space-y-32">
          {/* Swati */}
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <Reveal className="order-2 md:order-1">
              <h2 className="font-serif text-4xl text-primary mb-2">Swati Desai</h2>
              <p className="text-gold font-medium uppercase tracking-widest text-xs mb-6">Founder, WFC & BWP</p>
              <div className="space-y-4 text-charcoal/80 text-sm leading-relaxed mb-6">
                <p>
                  As the architect behind Bangalore Women Power, Swati has spent the last half-decade understanding the exact pain points of micro-entrepreneurs. She recognized that free communities hit a ceiling: they offer reach, but lack the structured trust required for high-ticket commercial transactions.
                </p>
                <p>
                  WFC is her answer to the "missing middle"—a space that takes the immense distribution power of BWP and applies rigorous, business-first mechanics to ensure every member earns a return on their time and money.
                </p>
              </div>
            </Reveal>
            <Reveal className="order-1 md:order-2" delay={0.2}>
               <div className="aspect-[4/5] bg-coral/10 rounded-[32px] border border-border overflow-hidden bg-trust">
                 <img 
                   src="https://storage.googleapis.com/women-founder-circle/Swati%20Profile%20Pic.jpeg" 
                   alt="Swati Desai" 
                   referrerPolicy="no-referrer"
                   className="w-full h-full object-cover object-top"
                 />
               </div>
            </Reveal>
          </div>

          {/* Ronak */}
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <Reveal delay={0.2}>
               <div className="aspect-[4/5] rounded-[32px] border border-border overflow-hidden flex items-end justify-center bg-trust">
                 <img 
                   src="https://storage.googleapis.com/ronak-ai-website/Ronak%20Image%20Trainer.png" 
                   alt="Ronak Desai" 
                   referrerPolicy="no-referrer"
                   className="w-full h-auto object-cover block"
                 />
               </div>
            </Reveal>
            <Reveal>
              <h2 className="font-serif text-4xl text-primary mb-2">Ronak Desai</h2>
              <p className="text-gold font-medium uppercase tracking-widest text-xs mb-6">Strategic Advisor, AI & Growth</p>
              <div className="space-y-4 text-charcoal/80 text-sm leading-relaxed mb-6">
                <p>
                  With a 15-year career spanning growth leadership at Ola, Mahindra, and Repos Energy, Ronak brings enterprise-grade operational muscle to WFC.
                </p>
                <p>
                  Beyond operational strategy, Ronak leads the WFC AI & Tech curriculum. With an audience of over 16,000 digital practitioners, he translates complex AI workflows into actionable, daily tools for solopreneurs—leveling the playing field against well-funded competitors.
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Quote Block */}
        <Reveal className="mt-32">
          <div className="bg-primary text-white rounded-[32px] p-12 md:p-20 text-center relative overflow-hidden border border-gold/30">
             <div className="absolute top-0 right-10 text-[120px] font-serif text-gold/20 leading-none select-none">"</div>
             <p className="font-serif text-2xl md:text-4xl text-white/90 leading-tight mb-8 relative z-10">
               "We wanted to build an ecosystem where women don't just share inspirational quotes—they share balance sheets, P&Ls, and meaningful business referrals."
             </p>
             <div className="flex items-center justify-center gap-4">
               <div className="w-12 h-12 bg-white/10 rounded-full" />
               <div className="text-left">
                 <p className="font-medium text-gold font-serif">Swati & Ronak</p>
                 <p className="text-xs text-white/50 uppercase tracking-widest">Founders</p>
               </div>
             </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
