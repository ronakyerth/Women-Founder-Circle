import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Reveal } from '../components/shared/RevealOnScroll';

const TABS = [
  { id: 'workshops', label: 'Monthly Curriculum' },
  { id: 'ai', label: 'AI with Ronak ⭐' },
  { id: 'pods', label: 'Sector Pods' },
  { id: 'awards', label: 'WFC Awards' },
];

export default function Programs() {
  const [activeTab, setActiveTab] = useState('workshops');

  return (
    <div className="pt-32 pb-24 bg-bg min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <Reveal className="mb-16">
          <h1 className="font-serif text-5xl md:text-6xl text-primary tracking-tight mb-6">What you'll learn. <br className="hidden md:block"/>What you'll build.</h1>
          <p className="text-lg text-muted max-w-2xl">
            We don't do motivational speaking. Our programming is purely operational, focused entirely on capabilities that generate revenue.
          </p>
        </Reveal>

        {/* Tabs */}
        <div className="flex overflow-x-auto hide-scrollbar border-b border-border mb-12 relative">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-8 py-4 text-sm font-medium whitespace-nowrap transition-colors relative ${
                activeTab === tab.id ? 'text-primary' : 'text-muted hover:text-charcoal'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="activeTab" 
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            
            {activeTab === 'workshops' && (
              <motion.div 
                key="workshops"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="grid md:grid-cols-2 gap-12"
              >
                <div>
                  <h2 className="font-serif text-3xl text-primary mb-6">The 12-Month Accelerator</h2>
                  <p className="text-muted leading-relaxed mb-8">Every month carries a specific operational theme. We run a 60-minute master workshop on Zoom for all zones combined, followed by implementation tracking within your local pods.</p>
                  <ul className="space-y-4">
                    <li className="flex gap-4 p-4 rounded-xl bg-white border border-border">
                      <div className="w-12 h-12 bg-trust rounded flex items-center justify-center text-xs font-bold text-primary">M1</div>
                      <div>
                        <h4 className="font-serif text-lg text-primary">Pricing & Positioning</h4>
                        <p className="text-sm text-muted">Stop competing on price. Redefine your offering.</p>
                      </div>
                    </li>
                    <li className="flex gap-4 p-4 rounded-xl bg-white border border-border">
                      <div className="w-12 h-12 bg-trust rounded flex items-center justify-center text-xs font-bold text-primary">M2</div>
                      <div>
                        <h4 className="font-serif text-lg text-primary">Digital Foundation Build</h4>
                        <p className="text-sm text-muted">Websites are mandatory. We show you how, cheaply.</p>
                      </div>
                    </li>
                    <li className="opacity-50 flex gap-4 p-4">... 10 more months mapping to business maturity.</li>
                  </ul>
                </div>
                <div className="bg-trust rounded-[32px] border border-border p-8 flex items-center justify-center flex-col text-center">
                   <div className="font-serif text-gold text-[120px] leading-none mb-4">12</div>
                   <h3 className="font-serif text-2xl text-primary mb-2">Months of execution</h3>
                   <p className="text-sm text-muted max-w-xs">A sequential curriculum designed to mature your operational muscle.</p>
                </div>
              </motion.div>
            )}

            {activeTab === 'ai' && (
              <motion.div 
                key="ai"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="grid md:grid-cols-2 gap-12"
              >
                <div className="bg-primary text-white rounded-[32px] p-12 relative overflow-hidden border border-gold/30">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 rounded-full blur-3xl" />
                  <div className="text-gold text-xs font-bold uppercase tracking-widest mb-6">Flagship Module</div>
                  <h2 className="font-serif text-4xl mb-6">AI for Micro-Founders</h2>
                  <p className="text-white/80 leading-relaxed max-w-sm mb-8">
                    Led by Ronak Desai. Stop treating AI as a toy. Learn how to deploy AI agents for customer service, content generation, and lead qualification—giving you the leverage of a 5-person team without the payroll.
                  </p>
                  <div className="px-4 py-2 border border-gold/50 bg-gold/10 inline-block rounded text-sm text-gold">20% of your curriculum time</div>
                </div>
                <div className="space-y-6">
                   <h3 className="font-serif text-2xl text-primary mb-4">Core Competencies</h3>
                   <div className="p-6 bg-white border border-border rounded-2xl">
                     <h4 className="font-serif text-lg text-charcoal mb-2">Automated Workflows</h4>
                     <p className="text-sm text-muted">Zapier + AI integration for instant lead replies.</p>
                   </div>
                   <div className="p-6 bg-white border border-border rounded-2xl">
                     <h4 className="font-serif text-lg text-charcoal mb-2">Content Pipelines</h4>
                     <p className="text-sm text-muted">Creating 30 days of Instagram reels in 4 hours.</p>
                   </div>
                   <div className="p-6 bg-white border border-border rounded-2xl">
                     <h4 className="font-serif text-lg text-charcoal mb-2">Customer Context</h4>
                     <p className="text-sm text-muted">Building a simple CRM powered by intelligent categorization.</p>
                   </div>
                </div>
              </motion.div>
            )}

            {/* Simple Placeholders for other tabs */}
            {(activeTab === 'pods' || activeTab === 'awards') && (
              <motion.div 
                key={activeTab}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="flex items-center justify-center min-h-[300px] border border-dashed border-border rounded-[32px] bg-white"
              >
                <div className="text-center">
                  <h3 className="font-serif text-2xl text-primary mb-2 capitalize">{activeTab} Info</h3>
                  <p className="text-muted">More details being finalized by the WFC Strategy team.</p>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
