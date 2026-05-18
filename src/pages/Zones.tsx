import { useState, useEffect } from 'react';
import { Reveal, StaggerReveal } from '../components/shared/RevealOnScroll';
import { ZONES } from '../lib/constants';
import { Link } from 'react-router-dom';

export default function Zones() {
  const [stats, setStats] = useState<Record<string, number>>({});

  useEffect(() => {
    fetch('/api/zones/stats')
      .then(res => res.json())
      .then((data: { zone: string, count: string }[]) => {
        if (data && Array.isArray(data)) {
          const newStats: Record<string, number> = {};
          data.forEach(item => {
            newStats[item.zone] = parseInt(item.count, 10);
          });
          setStats(newStats);
        }
      })
      .catch(console.error);
  }, []);

  return (
    <div className="pt-32 pb-24 bg-bg min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <Reveal className="text-center mb-20">
          <h1 className="font-serif text-5xl md:text-6xl text-primary tracking-tight mb-6">Hyperlocal Strategy</h1>
          <p className="text-lg text-muted max-w-2xl mx-auto">
            Bangalore is too large for generic networking. We operate through 5 strictly geographically-bound zones to ensure your referrals are highly relevant and accessible.
          </p>
        </Reveal>

        <Reveal delay={0.2} className="mb-20">
          <div className="w-full aspect-[21/9] bg-white border border-border rounded-[32px] flex items-center justify-center shadow-sm">
            <p className="text-primary font-serif italic">[ Map Illustration Placeholder ]</p>
          </div>
        </Reveal>

        <StaggerReveal className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ZONES.map((zone) => (
            <Link key={zone.id} to={`/zones/${zone.slug}`} className="block group">
              <div className="bg-white rounded-[24px] border border-border p-8 hover:border-gold transition-colors h-full flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <h2 className="font-serif text-3xl text-primary group-hover:text-gold transition-colors">{zone.name}</h2>
                    <span className="text-xs font-bold text-primary bg-trust px-3 py-1 rounded-full">Zone {ZONES.indexOf(zone) + 1}</span>
                  </div>
                  <p className="text-muted text-sm mb-8 leading-relaxed h-12">Covers: {zone.areas}</p>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-charcoal">Category Seats</span>
                    <span className="text-gold font-bold">{stats[zone.name] || 0}/30 Filled</span>
                  </div>
                  <div className="w-full bg-trust h-2 rounded-full overflow-hidden mb-6">
                    <div className="bg-gold h-full" style={{ width: `${Math.min(((stats[zone.name] || 0) / 30) * 100, 100)}%` }} />
                  </div>
                  <span className="text-xs font-medium uppercase tracking-widest text-primary flex items-center gap-1 group-hover:gap-2 transition-all">
                    View Zone Details <span className="text-gold">→</span>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </StaggerReveal>
      </div>
    </div>
  );
}
