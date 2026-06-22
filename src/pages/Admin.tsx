import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ZONES } from '../lib/constants';
import Papa from 'papaparse';

type SubcategoryItem = { id: number; name: string };
type CategoryItem = { id: number; name: string; subcategories: SubcategoryItem[] };

type Member = {
  id: number;
  business_name: string;
  founder_name: string;
  email: string;
  whatsapp: string;
  category: string;
  subcategory?: string;
  zone: string;
  area?: string;
  pincode?: string;
  website?: string;
  social_link?: string;
  description?: string;
  nature?: string;
  payment_status: string;
  image_url: string;
};

export default function Admin() {
  useDocumentTitle({
    title: 'Admin Dashboard',
    description: 'Admin dashboard to manage members, categories, and site data for the Women Founder Circle platform.',
    keywords: 'Admin, Dashboard, Member Management, Women Founders Circle'
  });
  const [token, setToken] = useState(localStorage.getItem('admin_token') || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const [members, setMembers] = useState<Member[]>([]);
  const [categoriesList, setCategoriesList] = useState<CategoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<'members' | 'categories' | 'settings'>('members');
  const [loading, setLoading] = useState(false);
  const [editingMember, setEditingMember] = useState<Partial<Member> | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const categoriesFileInputRef = useRef<HTMLInputElement>(null);

  // Categories CRUD state
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [editingCatName, setEditingCatName] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [expandedCatId, setExpandedCatId] = useState<number | null>(null);
  const [addingSubForCatId, setAddingSubForCatId] = useState<number | null>(null);
  const [newSubName, setNewSubName] = useState('');
  const [editingSubId, setEditingSubId] = useState<number | null>(null);
  const [editingSubName, setEditingSubName] = useState('');

  useEffect(() => {
    if (token) {
      if (activeTab === 'members') {
        fetchMembers();
        fetchCategories();
      }
      if (activeTab === 'categories') fetchCategories();
    }
  }, [token, activeTab]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        setToken(data.token);
        localStorage.setItem('admin_token', data.token);
      } else {
        setError(data.error);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('admin_token');
    setMembers([]);
  };

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/members', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setMembers(await res.json());
        setCurrentPage(1);
      } else {
        handleLogout();
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) setCategoriesList(await res.json());
    } catch (err: any) {
      console.error(err);
    }
  };

  // ── Category CRUD ──────────────────────────────────────────
  const authHeaders = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    const res = await fetch('/api/admin/categories', {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({ name: newCategoryName.trim() })
    });
    if (res.ok) {
      setNewCategoryName('');
      setAddingCategory(false);
      fetchCategories();
    } else {
      const d = await res.json();
      alert(d.error || 'Failed to add category');
    }
  };

  const handleSaveEditCategory = async (id: number) => {
    if (!editingCatName.trim()) return;
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: 'PUT', headers: authHeaders,
      body: JSON.stringify({ name: editingCatName.trim() })
    });
    if (res.ok) {
      setEditingCatId(null);
      fetchCategories();
    } else {
      alert('Failed to rename category');
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!confirm('Delete this category and all its subcategories?')) return;
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
      if (expandedCatId === id) setExpandedCatId(null);
      fetchCategories();
    } else {
      alert('Failed to delete category.');
    }
  };

  const handleAddSubcategory = async (categoryId: number) => {
    if (!newSubName.trim()) return;
    const res = await fetch(`/api/admin/categories/${categoryId}/subcategories`, {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({ name: newSubName.trim() })
    });
    if (res.ok) {
      setNewSubName('');
      setAddingSubForCatId(null);
      fetchCategories();
    } else {
      const d = await res.json();
      alert(d.error || 'Failed to add subcategory');
    }
  };

  const handleSaveEditSubcategory = async (id: number) => {
    if (!editingSubName.trim()) return;
    const res = await fetch(`/api/admin/subcategories/${id}`, {
      method: 'PUT', headers: authHeaders,
      body: JSON.stringify({ name: editingSubName.trim() })
    });
    if (res.ok) {
      setEditingSubId(null);
      fetchCategories();
    } else {
      alert('Failed to rename subcategory');
    }
  };

  const handleDeleteSubcategory = async (id: number) => {
    if (!confirm('Delete this subcategory?')) return;
    const res = await fetch(`/api/admin/subcategories/${id}`, {
      method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) fetchCategories();
    else alert('Failed to delete subcategory.');
  };

  // ── Member CRUD ────────────────────────────────────────────
  const toggleSelectMember = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === members.length && members.length > 0) setSelectedIds([]);
    else setSelectedIds(members.map(m => m.id!));
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selectedIds.length} members?`)) return;
    const res = await fetch('/api/admin/members/bulk-delete', {
      method: 'POST', headers: authHeaders,
      body: JSON.stringify({ ids: selectedIds })
    });
    if (res.ok) { setSelectedIds([]); fetchMembers(); }
    else alert('Failed to delete members.');
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    const url = isAdding ? '/api/admin/members' : `/api/admin/members/${editingMember.id}`;
    const method = isAdding ? 'POST' : 'PUT';
    const res = await fetch(url, { method, headers: authHeaders, body: JSON.stringify(editingMember) });
    if (res.ok) { setEditingMember(null); setIsAdding(false); fetchMembers(); }
    else alert('Failed to save member.');
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this member?')) return;
    const res = await fetch(`/api/admin/members/${id}`, {
      method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) fetchMembers();
    else alert('Failed to delete.');
  };

  // ── CSV helpers ────────────────────────────────────────────
  const downloadCSV = () => {
    if (members.length === 0) return;
    const headersList = Array.from(new Set(members.flatMap(m => Object.keys(m))));
    const csvContent = [
      headersList.join(','),
      ...members.map(m => headersList.map(h => {
        let val = (m as any)[h] ?? '';
        if (typeof val === 'string') {
          val = val.replace(/"/g, '""');
          if (val.includes(',') || val.includes('\n') || val.includes('"')) return `"${val}"`;
        }
        return val;
      }).join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'members_export.csv';
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadMemberSampleCSV = () => {
    const headers = [
      'founder_name', 'business_name', 'whatsapp', 'email', 'address',
      'social_link', 'website', 'zone', 'area', 'pincode',
      'category', 'subcategory', 'description', 'nature', 'has_gst',
      'gst_number', 'ticket_size', 'unique_pitch', 'want_to_lead', 'lead_reason',
      'goals', 'can_dedicate_time', 'payment_status', 'image_url'
    ];
    const sampleRow = [
      'Priya Sharma', 'Priya Designs', '9876543210', 'priya@example.com', '123 MG Road Bengaluru',
      'https://instagram.com/priyadesigns', 'https://priyadesigns.com', 'South', 'JP Nagar', '560078',
      'CLOTHING (Dresses, Ethnic Wear, Sarees, Shawls, Lingerie, Nightwear, Shirts, Tops)', 'Sarees',
      'We specialize in handloom sarees', 'Product', 'no',
      '', '', '', 'no', '',
      '', '', 'paid', 'https://drive.google.com/file/d/FILEID/view'
    ];
    const csvContent = [headers.join(','), sampleRow.map(v => v.includes(',') ? `"${v}"` : v).join(',')].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'members_sample_format.csv';
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadCategorySampleCSV = () => {
    const headers = ['category', 'subcategory'];
    const sampleRows = [
      ['CLOTHING (Dresses, Ethnic Wear, Sarees, Shawls, Lingerie, Nightwear, Shirts, Tops)', 'Sarees'],
      ['CLOTHING (Dresses, Ethnic Wear, Sarees, Shawls, Lingerie, Nightwear, Shirts, Tops)', 'Kurtis'],
      ['EDUCATION (Schools, Tuition Teachers, Academies, Activity Centres, Workshops)', 'Tuition'],
      ['EDUCATION (Schools, Tuition Teachers, Academies, Activity Centres, Workshops)', ''],
    ];
    const csvContent = [
      headers.join(','),
      ...sampleRows.map(r => r.map(v => v.includes(',') ? `"${v}"` : v).join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'categories_sample_format.csv';
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (header) => header.replace(/^\uFEFF/, '').toLowerCase().trim().replace(/\s+/g, '_'),
      complete: async (results) => {
        const validRows = (results.data as any[]).filter((row: any) => {
          const name = (row.founder_name || row['founder name'] || '').toString().trim();
          const biz = (row.business_name || row['business name'] || '').toString().trim();
          return name.length > 0 || biz.length > 0;
        });
        if (validRows.length === 0) {
          alert('No valid member rows found. Please check the CSV format.');
          if (fileInputRef.current) fileInputRef.current.value = '';
          return;
        }
        const res = await fetch('/api/admin/members/bulk', {
          method: 'POST', headers: authHeaders,
          body: JSON.stringify({ members: validRows })
        });
        const data = await res.json();
        if (res.ok) { alert(`Successfully uploaded ${data.count} members.`); fetchMembers(); }
        else alert(`Failed to upload members: ${data.error}`);
      }
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCategoriesFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (header) => header.replace(/^\uFEFF/, '').toLowerCase().trim(),
      complete: async (results) => {
        const validRows = (results.data as any[]).filter((row: any) => (row.category || '').toString().trim().length > 0);
        if (validRows.length === 0) {
          alert('No valid category rows found. CSV must have a "category" column.');
          if (categoriesFileInputRef.current) categoriesFileInputRef.current.value = '';
          return;
        }
        const res = await fetch('/api/admin/categories/bulk', {
          method: 'POST', headers: authHeaders,
          body: JSON.stringify({ categories: validRows })
        });
        const data = await res.json();
        if (res.ok) { alert(`Successfully uploaded ${data.count} categories/subcategories.`); fetchCategories(); }
        else alert(`Failed to upload categories: ${data.error}`);
      }
    });
    if (categoriesFileInputRef.current) categoriesFileInputRef.current.value = '';
  };

  // ── Login screen ───────────────────────────────────────────
  if (!token) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex items-center justify-center bg-bg">
        <form onSubmit={handleLogin} className="bg-white p-8 rounded-2xl shadow-sm border border-border w-full max-w-md">
          <h1 className="font-serif text-3xl mb-6 text-primary text-center">Admin Login</h1>
          {error && <div className="bg-coral/10 text-coral p-3 rounded mb-4 text-sm">{error}</div>}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg border-border focus:border-gold outline-none" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg border-border focus:border-gold outline-none" required />
            </div>
            <button type="submit" className="w-full py-3 bg-gold text-primary rounded-xl font-bold font-serif hover:bg-[#E6B762] transition-colors">Login</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-24 bg-bg px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="font-serif text-4xl text-primary">Admin Dashboard</h1>
            <p className="text-muted">Manage members and categories.</p>
          </div>
          <div className="space-x-4">
            <button onClick={() => setActiveTab('members')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${activeTab === 'members' ? 'bg-gold text-primary' : 'bg-white border border-border'}`}>Members</button>
            <button onClick={() => setActiveTab('categories')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${activeTab === 'categories' ? 'bg-gold text-primary' : 'bg-white border border-border'}`}>Categories</button>
            <button onClick={() => setActiveTab('settings')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${activeTab === 'settings' ? 'bg-gold text-primary' : 'bg-white border border-border'}`}>Settings</button>
            <button onClick={handleLogout} className="text-sm border-b border-muted text-muted hover:text-charcoal transition-colors ml-4">Logout</button>
          </div>
        </div>

        {/* ── MEMBERS TAB ── */}
        {activeTab === 'members' && (
          <>
            <div className="flex flex-wrap justify-end mb-4 gap-3">
              <input type="file" accept=".csv,.xlsx,.xls" onChange={handleFileUpload} ref={fileInputRef} className="hidden" />
              <button onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-white border border-border rounded-lg text-sm hover:border-gold transition-colors">Upload Members CSV</button>
              <button onClick={downloadMemberSampleCSV} className="px-4 py-2 bg-white border border-border rounded-lg text-sm hover:border-gold transition-colors">↓ Sample CSV Format</button>
              <button onClick={downloadCSV} className="px-4 py-2 bg-white border border-border rounded-lg text-sm hover:border-gold transition-colors">↓ Export Members</button>
              <button onClick={() => { setIsAdding(true); setEditingMember({}); }} className="px-4 py-2 bg-gold text-primary rounded-lg text-sm font-bold hover:bg-[#E6B762] transition-colors">+ Add Member</button>
            </div>

            {selectedIds.length > 0 && (
              <div className="bg-coral/10 border border-coral/20 rounded-xl p-4 mb-4 flex justify-between items-center">
                <span className="text-sm font-medium text-coral">{selectedIds.length} members selected</span>
                <button onClick={handleBulkDelete} className="px-4 py-2 bg-coral text-white rounded-lg text-sm font-bold hover:bg-red-600 transition-colors">Delete Selected</button>
              </div>
            )}

            {editingMember ? (
              <div className="bg-white p-6 rounded-2xl border border-border mb-8">
                <h2 className="font-serif text-2xl mb-6">{isAdding ? 'Add Member' : 'Edit Member'}</h2>
                <form onSubmit={handleSaveMember} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-muted mb-1">Founder Name *</label>
                    <input required type="text" value={editingMember.founder_name || ''} onChange={e => setEditingMember({ ...editingMember, founder_name: e.target.value })} className="w-full border p-2 rounded" />
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1">Business Name *</label>
                    <input required type="text" value={editingMember.business_name || ''} onChange={e => setEditingMember({ ...editingMember, business_name: e.target.value })} className="w-full border p-2 rounded" />
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1">Email</label>
                    <input type="email" value={editingMember.email || ''} onChange={e => setEditingMember({ ...editingMember, email: e.target.value })} className="w-full border p-2 rounded" />
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1">WhatsApp</label>
                    <input type="text" value={editingMember.whatsapp || ''} onChange={e => setEditingMember({ ...editingMember, whatsapp: e.target.value })} className="w-full border p-2 rounded" />
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1">Zone</label>
                    <select value={editingMember.zone || ''} onChange={e => setEditingMember({ ...editingMember, zone: e.target.value })} className="w-full border p-2 rounded">
                      <option value="">Select Zone</option>
                      {ZONES.map(z => <option key={z.id} value={z.name}>{z.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1">Area</label>
                    <input type="text" value={editingMember.area || ''} onChange={e => setEditingMember({ ...editingMember, area: e.target.value })} className="w-full border p-2 rounded" placeholder="e.g. JP Nagar" />
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1">Pincode</label>
                    <input type="text" value={editingMember.pincode || ''} onChange={e => setEditingMember({ ...editingMember, pincode: e.target.value })} className="w-full border p-2 rounded" />
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1">Category</label>
                    <select value={editingMember.category || ''} onChange={e => setEditingMember({ ...editingMember, category: e.target.value, subcategory: '' })} className="w-full border p-2 rounded">
                      <option value="">Select Category</option>
                      {categoriesList.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1">Subcategory</label>
                    <select value={editingMember.subcategory || ''} onChange={e => setEditingMember({ ...editingMember, subcategory: e.target.value })} className="w-full border p-2 rounded">
                      <option value="">Select Subcategory (Optional)</option>
                      {categoriesList.find(c => c.name === editingMember.category)?.subcategories.map(sub => (
                        <option key={sub.id} value={sub.name}>{sub.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1">Payment Status</label>
                    <select value={editingMember.payment_status || 'wip'} onChange={e => setEditingMember({ ...editingMember, payment_status: e.target.value })} className="w-full border p-2 rounded">
                      <option value="wip">WIP</option>
                      <option value="paid">Paid</option>
                      <option value="failed">Failed</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1">Website</label>
                    <input type="text" value={editingMember.website || ''} onChange={e => setEditingMember({ ...editingMember, website: e.target.value })} className="w-full border p-2 rounded" placeholder="https://..." />
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1">Social Link (Instagram/LinkedIn)</label>
                    <input type="text" value={editingMember.social_link || ''} onChange={e => setEditingMember({ ...editingMember, social_link: e.target.value })} className="w-full border p-2 rounded" placeholder="https://instagram.com/..." />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs text-muted mb-1">Description</label>
                    <textarea rows={3} value={editingMember.description || ''} onChange={e => setEditingMember({ ...editingMember, description: e.target.value })} className="w-full border p-2 rounded" placeholder="About the business..." />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs text-muted mb-1">Image URL (Google Drive link or direct URL)</label>
                    <textarea rows={2} value={editingMember.image_url || ''} onChange={e => setEditingMember({ ...editingMember, image_url: e.target.value })} className="w-full border p-2 rounded" placeholder="https://drive.google.com/file/d/... or https://..." />
                  </div>
                  <div className="md:col-span-2 flex justify-end gap-3 mt-4">
                    <button type="button" onClick={() => { setEditingMember(null); setIsAdding(false); }} className="px-4 py-2 border rounded">Cancel</button>
                    <button type="submit" className="px-4 py-2 bg-primary text-white rounded">Save Member</button>
                  </div>
                </form>
              </div>
            ) : null}

            <div className="bg-white rounded-2xl border border-border overflow-x-auto">
              {loading ? (
                <div className="p-8 text-center text-muted">Loading...</div>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="bg-trust text-charcoal border-b border-border">
                    <tr>
                      <th className="p-4 w-12">
                        <input type="checkbox" onChange={toggleSelectAll} checked={members.length > 0 && selectedIds.length === members.length} className="w-4 h-4 accent-gold cursor-pointer rounded" />
                      </th>
                      <th className="p-4 font-bold">Name</th>
                      <th className="p-4 font-bold">Business</th>
                      <th className="p-4 font-bold">Contact</th>
                      <th className="p-4 font-bold">Zone & Category</th>
                      <th className="p-4 font-bold">Status</th>
                      <th className="p-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map(member => (
                      <tr key={member.id} className="border-b border-border/50 hover:bg-trust/10">
                        <td className="p-4">
                          <input type="checkbox" checked={selectedIds.includes(member.id!)} onChange={() => toggleSelectMember(member.id!)} className="w-4 h-4 accent-gold cursor-pointer rounded" />
                        </td>
                        <td className="p-4 font-medium">{member.founder_name}</td>
                        <td className="p-4">{member.business_name}</td>
                        <td className="p-4">
                          <div className="text-xs break-all">{member.email}</div>
                          <div className="text-xs text-muted">{member.whatsapp}</div>
                        </td>
                        <td className="p-4">
                          <div className="text-xs truncate max-w-[200px]">{member.zone}</div>
                          <div className="text-[10px] text-muted truncate max-w-[200px]">{member.category}{member.subcategory ? ` > ${member.subcategory}` : ''}</div>
                        </td>
                        <td className="p-4">
                          {member.payment_status === 'paid' ?
                            <span className="text-xs bg-[#E6B762]/20 text-primary px-2 py-1 rounded font-medium">Paid</span> :
                            member.payment_status === 'failed' ?
                              <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded font-medium">Failed</span> :
                              <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded font-medium">WIP</span>
                          }
                        </td>
                        <td className="p-4 text-right space-x-3">
                          <button onClick={() => { setIsAdding(false); setEditingMember(member); }} className="text-blue-600 hover:underline">Edit</button>
                          <button onClick={() => handleDelete(member.id)} className="text-red-500 hover:underline">Delete</button>
                        </td>
                      </tr>
                    ))}
                    {members.length === 0 && (
                      <tr><td colSpan={7} className="p-8 text-center text-muted">No members found.</td></tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>

            {members.length > itemsPerPage && (
              <div className="flex justify-center items-center gap-4 mt-6">
                <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50">Previous</button>
                <span className="text-sm">Page {currentPage} of {Math.ceil(members.length / itemsPerPage)}</span>
                <button onClick={() => setCurrentPage(p => Math.min(Math.ceil(members.length / itemsPerPage), p + 1))} disabled={currentPage === Math.ceil(members.length / itemsPerPage)} className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50">Next</button>
              </div>
            )}
          </>
        )}

        {/* ── CATEGORIES TAB ── */}
        {activeTab === 'categories' && (
          <>
            <div className="flex flex-wrap justify-end mb-4 gap-3">
              <input type="file" accept=".csv" onChange={handleCategoriesFileUpload} ref={categoriesFileInputRef} className="hidden" />
              <button onClick={() => categoriesFileInputRef.current?.click()} className="px-4 py-2 bg-white border border-border rounded-lg text-sm hover:border-gold transition-colors">Upload CSV</button>
              <button onClick={downloadCategorySampleCSV} className="px-4 py-2 bg-white border border-border rounded-lg text-sm hover:border-gold transition-colors">↓ Sample CSV Format</button>
              <button onClick={() => { setAddingCategory(true); setNewCategoryName(''); }} className="px-4 py-2 bg-gold text-primary rounded-lg text-sm font-bold hover:bg-[#E6B762] transition-colors">+ Add Category</button>
            </div>

            {/* Add new category inline form */}
            {addingCategory && (
              <div className="bg-white rounded-2xl border border-border p-4 mb-4 flex items-center gap-3">
                <input
                  autoFocus
                  type="text"
                  value={newCategoryName}
                  onChange={e => setNewCategoryName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleAddCategory(); if (e.key === 'Escape') setAddingCategory(false); }}
                  placeholder="Category name (e.g. EDUCATION)"
                  className="flex-1 border border-border rounded-lg px-3 py-2 text-sm focus:border-gold outline-none"
                />
                <button onClick={handleAddCategory} className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold">Save</button>
                <button onClick={() => setAddingCategory(false)} className="px-4 py-2 border border-border rounded-lg text-sm">Cancel</button>
              </div>
            )}

            <div className="space-y-3">
              {categoriesList.length === 0 && !addingCategory && (
                <div className="bg-white rounded-2xl border border-border p-8 text-center text-muted">
                  No categories yet. Click "+ Add Category" or upload a CSV.
                </div>
              )}

              {categoriesList.map(cat => (
                <div key={cat.id} className="bg-white rounded-2xl border border-border overflow-hidden">
                  {/* Category row */}
                  <div className="flex items-center gap-3 p-4">
                    <button
                      onClick={() => setExpandedCatId(expandedCatId === cat.id ? null : cat.id)}
                      className="text-muted hover:text-primary transition-colors flex-shrink-0"
                      title={expandedCatId === cat.id ? 'Collapse' : 'Expand subcategories'}
                    >
                      <span className="text-lg leading-none">{expandedCatId === cat.id ? '▼' : '▶'}</span>
                    </button>

                    {editingCatId === cat.id ? (
                      <>
                        <input
                          autoFocus
                          type="text"
                          value={editingCatName}
                          onChange={e => setEditingCatName(e.target.value)}
                          onKeyDown={e => { if (e.key === 'Enter') handleSaveEditCategory(cat.id); if (e.key === 'Escape') setEditingCatId(null); }}
                          className="flex-1 border border-border rounded-lg px-3 py-1.5 text-sm focus:border-gold outline-none font-medium"
                        />
                        <button onClick={() => handleSaveEditCategory(cat.id)} className="px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-bold">Save</button>
                        <button onClick={() => setEditingCatId(null)} className="px-3 py-1.5 border border-border rounded-lg text-xs">Cancel</button>
                      </>
                    ) : (
                      <>
                        <div className="flex-1">
                          <span className="font-semibold text-charcoal">{cat.name}</span>
                          <span className="ml-2 text-xs text-muted">({cat.subcategories.length} subcategories)</span>
                        </div>
                        <button
                          onClick={() => { setEditingCatId(cat.id); setEditingCatName(cat.name); }}
                          className="text-xs text-blue-600 hover:underline px-2"
                        >Edit</button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="text-xs text-red-500 hover:underline px-2"
                        >Delete</button>
                      </>
                    )}
                  </div>

                  {/* Subcategories panel */}
                  {expandedCatId === cat.id && (
                    <div className="border-t border-border/50 bg-gray-50 p-4">
                      <div className="flex flex-wrap gap-2 mb-3">
                        {cat.subcategories.map(sub => (
                          <div key={sub.id} className="flex items-center gap-1 bg-white border border-border rounded-full px-3 py-1">
                            {editingSubId === sub.id ? (
                              <>
                                <input
                                  autoFocus
                                  type="text"
                                  value={editingSubName}
                                  onChange={e => setEditingSubName(e.target.value)}
                                  onKeyDown={e => { if (e.key === 'Enter') handleSaveEditSubcategory(sub.id); if (e.key === 'Escape') setEditingSubId(null); }}
                                  className="text-xs border-b border-gold outline-none bg-transparent w-28"
                                />
                                <button onClick={() => handleSaveEditSubcategory(sub.id)} className="text-green-600 text-xs font-bold ml-1">✓</button>
                                <button onClick={() => setEditingSubId(null)} className="text-muted text-xs ml-1">✕</button>
                              </>
                            ) : (
                              <>
                                <span className="text-xs text-charcoal">{sub.name}</span>
                                <button onClick={() => { setEditingSubId(sub.id); setEditingSubName(sub.name); }} className="text-blue-500 text-xs ml-1 hover:text-blue-700" title="Edit">✎</button>
                                <button onClick={() => handleDeleteSubcategory(sub.id)} className="text-red-400 text-xs ml-0.5 hover:text-red-600" title="Delete">✕</button>
                              </>
                            )}
                          </div>
                        ))}

                        {/* Add subcategory inline */}
                        {addingSubForCatId === cat.id ? (
                          <div className="flex items-center gap-1 bg-white border border-gold rounded-full px-3 py-1">
                            <input
                              autoFocus
                              type="text"
                              value={newSubName}
                              onChange={e => setNewSubName(e.target.value)}
                              onKeyDown={e => { if (e.key === 'Enter') handleAddSubcategory(cat.id); if (e.key === 'Escape') { setAddingSubForCatId(null); setNewSubName(''); } }}
                              placeholder="Subcategory name"
                              className="text-xs outline-none bg-transparent w-32"
                            />
                            <button onClick={() => handleAddSubcategory(cat.id)} className="text-green-600 text-xs font-bold ml-1">✓</button>
                            <button onClick={() => { setAddingSubForCatId(null); setNewSubName(''); }} className="text-muted text-xs ml-0.5">✕</button>
                          </div>
                        ) : (
                          <button
                            onClick={() => { setAddingSubForCatId(cat.id); setNewSubName(''); }}
                            className="flex items-center gap-1 text-xs text-gold border border-dashed border-gold rounded-full px-3 py-1 hover:bg-gold/5 transition-colors"
                          >
                            + Add Subcategory
                          </button>
                        )}
                      </div>

                      {cat.subcategories.length === 0 && addingSubForCatId !== cat.id && (
                        <p className="text-xs text-muted">No subcategories yet. Click "+ Add Subcategory" above.</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── SETTINGS TAB ── */}
        {activeTab === 'settings' && (
          <SettingsTab token={token} />
        )}
      </div>
    </div>
  );
}

function SettingsTab({ token }: { token: string }) {
  const [price, setPrice] = React.useState<number | ''>('');
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState('');
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    fetch('/api/settings/price')
      .then(r => r.json())
      .then(d => { setPrice(d.price || 4500); setLoaded(true); })
      .catch(() => { setPrice(4500); setLoaded(true); });
  }, []);

  const save = async () => {
    if (!price || Number(price) < 1) { setMessage('Please enter a valid price.'); return; }
    setSaving(true);
    setMessage('');
    try {
      const res = await fetch('/api/admin/settings/price', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ price: Number(price) }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage(`✓ Membership price updated to ₹${Number(price).toLocaleString('en-IN')}`);
      } else {
        setMessage('Error: ' + (data.error || 'Unknown error'));
      }
    } catch (e: any) {
      setMessage('Error: ' + e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-lg">
      <h2 className="font-serif text-2xl text-primary mb-2">Settings</h2>
      <p className="text-muted text-sm mb-8">Configure platform-wide settings.</p>

      <div className="bg-white rounded-2xl border border-border p-6 shadow-sm">
        <h3 className="font-medium text-charcoal mb-1">Membership Price</h3>
        <p className="text-sm text-muted mb-4">This price is charged to founders applying via the Apply page. Changes apply immediately to all new applications.</p>
        <div className="flex items-center gap-3">
          <span className="text-xl font-serif text-primary">₹</span>
          <input
            type="number"
            min="1"
            value={price}
            onChange={e => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
            className="flex-1 border border-border rounded-lg px-4 py-2 text-lg font-medium focus:outline-none focus:ring-2 focus:ring-gold/40"
            placeholder={loaded ? '' : 'Loading...'}
          />
          <button
            onClick={save}
            disabled={saving}
            className="px-5 py-2 bg-gold text-primary rounded-lg font-bold hover:bg-[#E6B762] transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
        {message && (
          <p className={`mt-3 text-sm ${message.startsWith('✓') ? 'text-green-600' : 'text-red-500'}`}>{message}</p>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-border p-6 shadow-sm mt-4">
        <h3 className="font-medium text-charcoal mb-1">Confirmation Email</h3>
        <p className="text-sm text-muted mb-2">After a successful payment, an automated confirmation email is sent to the founder with their payment receipt.</p>
        <div className="flex items-center gap-2 mt-3">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span className="text-sm text-green-700 font-medium">Email confirmation active via Resend</span>
        </div>
        <p className="text-xs text-muted mt-1">Sender: <span className="font-mono">onboarding@resend.dev</span></p>
      </div>
    </div>
  );
}
