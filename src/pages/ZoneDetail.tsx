import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Reveal, StaggerReveal } from '../components/shared/RevealOnScroll';
import { ZONES } from '../lib/constants';
import { formatCategoryDisplay } from '../lib/utils';
import MagneticButton from '../components/shared/MagneticButton';

type MemberInZone = { id: number, category: string, founder_name?: string, business_name?: string };

export default function ZoneDetail() {
  const { slug } = useParams();
  const zone = ZONES.find(z => z.slug === slug);
  const [members, setMembers] = useState<MemberInZone[]>([]);
  const [takenCategories, setTakenCategories] = useState<string[]>([]);
  const [allCategories, setAllCategories] = useState<string[]>([]);
  const [seatsFilled, setSeatsFilled] = useState(0);

  useEffect(() => {
    fetch('/api/categories').then(res => res.json()).then(data => {
      if (Array.isArray(data)) setAllCategories(data.map(c => c.name));
    }).catch(console.error);
    
    if (zone) {
      // Use the generic /api/members endpoint to filter locally, since the specific endpoint may not return names
      fetch(`/api/members`)
        .then(res => res.json())
        .then((data: any[]) => {
          if (data && Array.isArray(data)) {
            const zoneMembers = data.filter(m => m.zone === zone.name);
            setMembers(zoneMembers);
            setTakenCategories(zoneMembers.map(m => m.category));
            setSeatsFilled(zoneMembers.length);
          }
        })
        .catch(console.error);
    }
  }, [zone]);

  if (!zone) {
    return <div className="min-h-screen pt-32 text-center">Zone not found</div>;
  }

  // Get available categories based on taken ones
  const openCategories = allCategories.filter(c => !takenCategories.includes(c));

  return (
    <div className="pt-32 pb-24 bg-bg min-h-screen">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Breadcrumb */}
        <div className="mb-12">
          <Link to="/zones" className="text-sm font-medium text-muted hover:text-primary transition-colors">← Back to All Zones</Link>
        </div>

        <div className="grid md:grid-cols-3 gap-12">
          {/* Left Column */}
          <div className="md:col-span-2 space-y-16">
            <Reveal>
              <h1 className="font-serif text-5xl md:text-6xl text-primary tracking-tight mb-6">{zone.name}</h1>
              <p className="text-lg text-muted mb-8 leading-relaxed">
                Covering {zone.areas}. This highly active chapter meets monthly to exchange verified business referrals. 
              </p>
              
              <div className="flex items-center gap-6">
                <div>
                  <div className="text-sm font-medium text-charcoal mb-1">Current Active Seats</div>
                  <div className="text-3xl font-serif text-gold">{seatsFilled}<span className="text-lg text-muted">/30</span></div>
                </div>
                <div className="w-px h-12 bg-border" />
                <div>
                  <div className="text-sm font-medium text-charcoal mb-1">Next Offline Meetup</div>
                  <div className="text-lg font-medium text-primary">Sat, 28 June 2026</div>
                </div>
              </div>
            </Reveal>

            {/* Category Availability */}
            <Reveal>
              <h2 className="font-serif text-3xl text-primary mb-6">Seat Availability</h2>
              <div className="bg-white rounded-[24px] p-8 border border-border">
                
                <div className="mb-8">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-muted mb-4">Open Categories (Available)</h3>
                  <div className="flex flex-wrap gap-2">
                    {openCategories.map(cat => (
                      <Link to={`/apply?zone=${zone.id}&category=${encodeURIComponent(cat)}`} key={cat}>
                        <span className="inline-block px-4 py-2 rounded-full border border-gold/40 bg-gold/5 text-sm font-medium text-primary hover:bg-gold hover:text-white transition-colors cursor-pointer">
                           {formatCategoryDisplay(cat)} +
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-muted mb-4">Filled Categories (Waitlist Only)</h3>
                  <div className="flex flex-wrap gap-2">
                    {takenCategories.map(cat => {
                      const member = members.find(m => m.category === cat);
                      return (
                        <span key={cat} className="inline-block px-4 py-2 rounded-full bg-trust text-sm font-medium text-muted cursor-not-allowed border border-transparent" title={member?.founder_name || ''}>
                          {formatCategoryDisplay(cat)} (Taken)
                        </span>
                      );
                    })}
                  </div>
                </div>

              </div>
            </Reveal>

            {/* Members in this Zone */}
            {members.length > 0 && (
              <Reveal>
                <h2 className="font-serif text-3xl text-primary mb-6">Registered Founders in {zone.name}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {members.map(member => (
                    <div key={member.id} className="bg-white rounded-[20px] p-6 border border-border shadow-sm flex flex-col justify-between">
                      <div className="mb-4">
                        <div className="text-[10px] text-gold uppercase tracking-widest font-bold mb-2">{formatCategoryDisplay(member.category)}</div>
                        <h4 className="font-serif text-xl text-primary">{member.founder_name}</h4>
                        <p className="text-sm text-muted">{member.business_name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Reveal>
            )}

            {/* Gallery placeholder */}
            <Reveal>
              <h2 className="font-serif text-3xl text-primary mb-6">Chapter Highlights</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                 <div className="aspect-square bg-trust rounded-2xl" />
                 <div className="aspect-square bg-trust rounded-2xl" />
                 <div className="aspect-square bg-trust rounded-2xl" />
              </div>
            </Reveal>
          </div>

          {/* Right Column / Sticky Sidebar */}
          <div>
             <div className="sticky top-32 space-y-8">
               
               {/* Apply Card */}
               <Reveal className="bg-primary text-white rounded-[24px] p-8 shadow-xl border border-gold/30">
                 <h3 className="font-serif text-2xl text-gold mb-4">Claim Your Seat</h3>
                 <p className="text-sm text-white/80 mb-8 leading-relaxed">
                   Only {30 - seatsFilled} seats remain in {zone.name}. Once your category is filled, you will be placed on a 12-month waitlist.
                 </p>
                 <Link to="/apply" className="block w-full">
                   <MagneticButton className="w-full bg-gold text-primary hover:bg-white hover:text-primary">Apply Now →</MagneticButton>
                 </Link>
               </Reveal>

               {/* Area Lead Card */}
               <Reveal delay={0.2} className="bg-white rounded-[24px] p-8 border border-border">
                 <div className="text-xs font-bold uppercase tracking-widest text-gold mb-6">Area Lead</div>
                 <div className="flex items-center gap-4 mb-6">
                   <div className="w-16 h-16 rounded-full bg-trust flex items-center justify-center text-xs text-muted">Photo</div>
                   <div>
                     <div className="font-serif text-xl text-primary mb-1">Deepa Reddy</div>
                     <div className="text-xs text-muted">Founder, The Good Bakery</div>
                   </div>
                 </div>
                 <p className="text-sm text-charcoal/80 italic leading-relaxed">
                   "Leading the {zone.name} chapter allows me to facilitate genuine connections among women in my neighborhood."
                 </p>
               </Reveal>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}
