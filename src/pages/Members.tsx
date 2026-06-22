import { useState, useEffect, useMemo } from 'react';
import { Reveal, StaggerReveal } from '../components/shared/RevealOnScroll';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ZONES } from '../lib/constants';
import { formatCategoryDisplay } from '../lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Generate some mock members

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

const ITEMS_PER_PAGE = 50;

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

export default function Members() {
  useDocumentTitle({ 
    title: 'Member Directory', 
    description: 'Explore our diverse directory of verified women business owners, founders, and industry leaders.',
    keywords: 'Member Directory, Women Founders, Verified Businesses, Business Owners, Network'
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterZone, setFilterZone] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterSubCategory, setFilterSubCategory] = useState('');
  const [members, setMembers] = useState<any[]>([]);
  const [apiCategories, setApiCategories] = useState<{name: string, subcategories: {id: number, name: string}[]}[] | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [errorData, setErrorData] = useState('');

  useEffect(() => {
    fetch('/api/categories')
      .then(r => r.json())
      .then(d => {
        if (Array.isArray(d)) setApiCategories(d);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    fetch('/api/members')
      .then(res => res.json().then(data => ({ status: res.status, data })))
      .then(({ status, data }) => {
        if (status !== 200) {
          setErrorData(JSON.stringify(data));
          return;
        }
        if (data && Array.isArray(data)) {
          const validMembers = [];
          for (const m of data) {
            try {
              validMembers.push({
                id: m.id,
                name: m.founder_name || 'Unknown',
                business: m.business_name || 'Unknown Business',
                category: m.category || '',
                subcategory: m.subcategory || m.sub_category || '',
                zone: m.zone || '',
                verified: true,
                imageUrl: getDirectImageUrl(m.image_url)
              });
            } catch (err) {
              console.warn("Skipping malformed member data", m, err);
            }
          }
          setMembers(validMembers);
        } else {
          setMembers([]);
          setErrorData('Invalid response format: ' + JSON.stringify(data));
        }
      })
      .catch((e) => setErrorData(e.message))
      .finally(() => setIsLoading(false));
  }, []);

  const { categories, subcategories } = useMemo(() => {
    if (apiCategories && apiCategories.length > 0) {
       const selectedCatObj = apiCategories.find(c => c.name === filterCategory);
       return {
         categories: apiCategories.map(c => c.name),
         subcategories: selectedCatObj ? selectedCatObj.subcategories.map(s => s.name) : []
       };
    }
    
    // Fallback logic
    const catsAndSubs = new Map<string, Set<string>>();
    members.forEach(m => {
      const cat = typeof m.category === 'string' ? m.category : '';
      const sub = typeof m.subcategory === 'string' ? m.subcategory : '';
      if (cat) {
        if (!catsAndSubs.has(cat)) catsAndSubs.set(cat, new Set());
        if (sub) catsAndSubs.get(cat)!.add(sub);
      }
    });

    return {
      categories: Array.from(catsAndSubs.keys()).sort(),
      subcategories: filterCategory && catsAndSubs.has(filterCategory)
        ? Array.from(catsAndSubs.get(filterCategory)!).sort()
        : []
    };
  }, [members, filterCategory, apiCategories]);

  const filteredMembers = useMemo(() => {
    if (!Array.isArray(members)) return [];
    
    return members.filter((member) => {
      // Search Term Filter
      const name = (member.founder_name || member.founderName || member.name || '').toLowerCase();
      const business = (member.business_name || member.businessName || member.business || '').toLowerCase();
      const searchLower = searchTerm.toLowerCase().trim();
      const matchesSearch = !searchLower || name.includes(searchLower) || business.includes(searchLower);

      // Zone Filter
      const matchesZone = !filterZone || filterZone === 'All Zones' || 
        (member.zone && member.zone.toLowerCase().trim() === filterZone.toLowerCase().trim());

      // Category Filter (Bulletproof Fallback)
      let matchesCategory = false;
      if (!filterCategory || filterCategory === 'All Categories') {
        matchesCategory = true;
      } else if (member.category) {
        const selectCatClean = filterCategory.toLowerCase().replace(/[^a-z0-9]/g, '');
        const memberCatClean = member.category.toLowerCase().replace(/[^a-z0-9]/g, '');
        matchesCategory = memberCatClean.includes(selectCatClean) || selectCatClean.includes(memberCatClean);
      }

      // Subcategory Filter
      let matchesSubCategory = false;
      if (!filterSubCategory || filterSubCategory === 'All Subcategories') {
        matchesSubCategory = true;
      } else {
        const sub = member.subcategory || member.sub_category || '';
        if (!sub) {
          matchesSubCategory = true;
        } else {
          const selectSubClean = filterSubCategory.toLowerCase().replace(/[^a-z0-9]/g, '');
          const memberSubClean = sub.toLowerCase().replace(/[^a-z0-9]/g, '');
          matchesSubCategory = memberSubClean.includes(selectSubClean) || selectSubClean.includes(memberSubClean);
        }
      }

      return matchesSearch && matchesZone && matchesCategory && matchesSubCategory;
    });
  }, [members, searchTerm, filterZone, filterCategory, filterSubCategory]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterZone, filterCategory, filterSubCategory]);

  useEffect(() => {
    // Reset subcategory when category changes
    setFilterSubCategory('');
  }, [filterCategory]);

  const totalPages = Math.ceil(filteredMembers.length / ITEMS_PER_PAGE);
  const currentMembers = filteredMembers.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const Pagination = () => {
    if (totalPages === 0) return null;
    
    const pageNumbers = [];
    for (let i = 1; i <= Math.max(1, totalPages); i++) {
        pageNumbers.push(i);
    }

    return (
      <div className="flex justify-center items-center gap-2 py-8">
        <button 
          onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
          disabled={currentPage === 1}
          className="p-2 rounded-full border border-border bg-white text-charcoal hover:bg-trust disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        
        <div className="flex gap-2 mx-2">
          {pageNumbers.map(page => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium transition-colors ${
                currentPage === page 
                  ? "bg-gold text-primary border-gold shadow-sm" 
                  : "bg-white text-charcoal border border-border hover:bg-trust"
              }`}
            >
              {page}
            </button>
          ))}
        </div>

        <button 
          onClick={() => setCurrentPage(p => Math.max(1, Math.min(totalPages, p + 1)))}
          disabled={currentPage === totalPages}
          className="p-2 rounded-full border border-border bg-white text-charcoal hover:bg-trust disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    );
  };

  return (
    <div className="pt-32 pb-24 bg-bg min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <Reveal className="mb-16">
          <h1 className="font-serif text-5xl md:text-6xl text-primary tracking-tight mb-6">Directory</h1>
          <p className="text-lg text-muted max-w-2xl">
            Meet the founding core of the Women Founders Circle across Bangalore.
          </p>
        </Reveal>

        {/* Filters */}
        <Reveal className="mb-12 space-y-4">
          <input 
            type="text" 
            placeholder="Search by name or business..." 
            className="w-full md:w-96 px-5 py-3 rounded-xl border border-border focus:border-gold outline-none transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="flex flex-wrap gap-3">
            <select 
              className="px-4 py-2 rounded-full border border-border bg-white text-sm outline-none appearance-none cursor-pointer hover:border-gold transition-colors"
              value={filterZone}
              onChange={(e) => setFilterZone(e.target.value)}
            >
              <option value="">All Zones</option>
              {ZONES.map(z => <option key={z.id} value={z.name}>{z.name}</option>)}
            </select>
            <select 
              className="px-4 py-2 rounded-full border border-border bg-white text-sm outline-none appearance-none cursor-pointer hover:border-gold transition-colors flex-1 min-w-[200px]"
              value={filterCategory}
              onChange={(e) => {
                setFilterCategory(e.target.value);
                setFilterSubCategory('');
              }}
            >
              <option value="">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{formatCategoryDisplay(c)}</option>)}
            </select>
            {subcategories.length > 0 && (
              <select 
                className="px-4 py-2 rounded-full border border-border bg-white text-sm outline-none appearance-none cursor-pointer hover:border-gold transition-colors flex-1 min-w-[200px]"
                value={filterSubCategory}
                onChange={(e) => setFilterSubCategory(e.target.value)}
              >
                <option value="">All Subcategories</option>
                {subcategories.map(s => <option key={s} value={s}>{formatCategoryDisplay(s)}</option>)}
              </select>
            )}
          </div>
        </Reveal>

        <Pagination />

        {/* Directory Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.isArray(currentMembers) && currentMembers.map((member) => {
            const nameSafely = member.founder_name || member.founderName || member.name || 'Unknown Founder';
            const businessSafely = member.business_name || member.businessName || member.business || 'Unknown Business';
            const imageSafely = member.image_url || member.imageUrl || member.image;
            const zoneSafely = member.zone;
            const categorySafely = member.category;
            
            return (
            <div key={member.id} className="bg-white rounded-2xl border border-border overflow-hidden hover:border-gold transition-colors hover:scale-[1.02] transform duration-300 flex flex-col h-full">
              <div className="aspect-square bg-trust relative p-4 overflow-hidden shrink-0">
                 {imageSafely && (
                   <img 
                     src={imageSafely} 
                     alt={nameSafely} 
                     referrerPolicy="no-referrer" 
                     className="absolute inset-0 w-full h-full object-cover z-0"
                   />
                 )}
                 <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm text-gold px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest shadow-sm flex items-center gap-1 z-10">
                   ✓ Verified
                 </div>
              </div>
              <div className="p-6 flex-grow flex flex-col">
                <h3 className="font-serif text-xl text-primary mb-1">{nameSafely}</h3>
                <p className="text-charcoal font-medium text-sm mb-4 line-clamp-2">{businessSafely}</p>
                
                <div className="space-y-2 mt-auto">
                  <p className="text-xs text-muted flex justify-between items-start gap-2">
                    <span className="shrink-0">Category:</span>
                    <span className="text-charcoal font-medium text-right break-words">{formatCategoryDisplay(categorySafely)}</span>
                  </p>
                  <p className="text-xs text-muted flex justify-between items-start gap-2">
                    <span className="shrink-0">Zone:</span>
                    <span className="text-charcoal font-medium text-right truncate">{zoneSafely}</span>
                  </p>
                </div>
              </div>
            </div>
            );
          })}
        </div>

        <Pagination />

        {errorData && (
          <div className="text-center py-20 bg-red-50 rounded-3xl border border-red-200">
            <p className="text-red-500 font-bold mb-2">Error Loading Members</p>
            <p className="text-red-400 text-sm">{errorData}</p>
          </div>
        )}

        {!isLoading && !errorData && filteredMembers.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border border-border">
            <p className="text-muted">No members found matching your search.</p>
          </div>
        )}
        
        {isLoading && (
          <div className="flex justify-center items-center py-20">
             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
          </div>
        )}
      </div>
    </div>
  );
}
