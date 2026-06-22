import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ZONES } from '../lib/constants';
import Papa from 'papaparse';

type Member = {
  id: number;
  business_name: string;
  founder_name: string;
  email: string;
  whatsapp: string;
  category: string;
  subcategory?: string;
  zone: string;
  payment_status: string;
  image_url: string;
  // ... other fields as needed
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
  const [categoriesList, setCategoriesList] = useState<{id: number, name: string, subcategories: string[]}[]>([]);
  const [activeTab, setActiveTab] = useState<'members' | 'categories'>('members');
  const [loading, setLoading] = useState(false);
  const [editingMember, setEditingMember] = useState<Partial<Member> | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const categoriesFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (token) {
      if (activeTab === 'members') {
        fetchMembers();
        fetchCategories(); // Needed for member editing dropdowns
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
        handleLogout(); // Token might be invalid
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        setCategoriesList(await res.json());
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!confirm('Are you sure you want to delete this category? All its subcategories will be removed.')) return;
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchCategories();
      } else {
        alert('Failed to delete category.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleSelectMember = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === members.length && members.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(members.map(m => m.id!));
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} members?`)) return;
    try {
      const res = await fetch('/api/admin/members/bulk-delete', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ ids: selectedIds })
      });
      if (res.ok) {
        setSelectedIds([]);
        fetchMembers();
      } else {
        alert('Failed to delete members.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    try {
      const url = isAdding ? '/api/admin/members' : `/api/admin/members/${editingMember.id}`;
      const method = isAdding ? 'POST' : 'PUT';
      
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editingMember)
      });
      
      if (res.ok) {
        setEditingMember(null);
        setIsAdding(false);
        fetchMembers();
      } else {
        alert('Failed to save member.');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving member.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this member?')) return;
    try {
      const res = await fetch(`/api/admin/members/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchMembers();
      } else {
        alert('Failed to delete.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const downloadCSV = () => {
    if (members.length === 0) return;
    
    // Get all unique keys from all members to act as headers
    const headersList: string[] = Array.from(new Set(members.flatMap(m => Object.keys(m))));
    
    const csvContent = [
      headersList.join(','),
      ...members.map(m => headersList.map(h => {
        let val = (m as any)[h] || '';
        // Escape quotes and wrap in quotes if there's a comma
        if (typeof val === 'string') {
           val = val.replace(/"/g, '""');
           if (val.includes(',') || val.includes('\n') || val.includes('"')) {
             return `"${val}"`;
           }
        }
        return val;
      }).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'members_export.csv');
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
        // Filter out rows where both founder_name and business_name are empty/missing
        const validRows = (results.data as any[]).filter((row: any) => {
          const name = (row.founder_name || row['founder name'] || '').toString().trim();
          const biz = (row.business_name || row['business name'] || '').toString().trim();
          return name.length > 0 || biz.length > 0;
        });

        if (validRows.length === 0) {
          alert('No valid member rows found in the file. Please check the CSV format.');
          if (fileInputRef.current) fileInputRef.current.value = '';
          return;
        }

        try {
          const res = await fetch('/api/admin/members/bulk', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ members: validRows })
          });
          
          const data = await res.json();
          if (res.ok) {
            alert(`Successfully uploaded ${data.count} members.`);
            fetchMembers();
          } else {
            alert(`Failed to upload members: ${data.error}`);
          }
        } catch (err) {
          console.error(err);
          alert('Error uploading members.');
        }
      }
    });
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCategoriesFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (header) => header.replace(/^\uFEFF/, '').toLowerCase().trim(),
      complete: async (results) => {
        // Filter out rows where category is empty
        const validRows = (results.data as any[]).filter((row: any) => {
          const cat = (row.category || '').toString().trim();
          return cat.length > 0;
        });

        if (validRows.length === 0) {
          alert('No valid category rows found. CSV must have a "category" column.');
          if (categoriesFileInputRef.current) categoriesFileInputRef.current.value = '';
          return;
        }

        try {
          const res = await fetch('/api/admin/categories/bulk', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ categories: validRows })
          });
          
          const data = await res.json();
          if (res.ok) {
            alert(`Successfully uploaded ${data.count} categories/subcategories.`);
            fetchCategories();
          } else {
            alert(`Failed to upload categories: ${data.error}`);
          }
        } catch (err) {
          console.error(err);
          alert('Error uploading categories.');
        }
      }
    });
    
    if (categoriesFileInputRef.current) {
      categoriesFileInputRef.current.value = '';
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex items-center justify-center bg-bg">
        <form onSubmit={handleLogin} className="bg-white p-8 rounded-2xl shadow-sm border border-border w-full max-w-md">
          <h1 className="font-serif text-3xl mb-6 text-primary text-center">Admin Login</h1>
          {error && <div className="bg-coral/10 text-coral p-3 rounded mb-4 text-sm">{error}</div>}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input 
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                className="w-full px-4 py-2 border rounded-lg border-border focus:border-gold outline-none" required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                className="w-full px-4 py-2 border rounded-lg border-border focus:border-gold outline-none" required 
              />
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
            
            <button onClick={handleLogout} className="text-sm border-b border-muted text-muted hover:text-charcoal transition-colors ml-4">Logout</button>
          </div>
        </div>

        {activeTab === 'members' && (
          <>
            <div className="flex justify-end mb-4 space-x-4">
              <input 
                type="file" 
                accept=".csv" 
                onChange={handleFileUpload} 
                ref={fileInputRef} 
                className="hidden" 
              />
              <button onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-white border border-border rounded-lg text-sm hover:border-gold transition-colors">Upload Members CSV</button>
              <button onClick={downloadCSV} className="px-4 py-2 bg-white border border-border rounded-lg text-sm hover:border-gold transition-colors">Download CSV</button>
              <button onClick={() => { setIsAdding(true); setEditingMember({}); }} className="px-4 py-2 bg-gold text-primary rounded-lg text-sm font-bold hover:bg-[#E6B762] transition-colors">Add Member</button>
            </div>

            {selectedIds.length > 0 && (
              <div className="bg-coral/10 border border-coral/20 rounded-xl p-4 mb-4 flex justify-between items-center transition-all">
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
                <input required type="text" value={editingMember.founder_name || ''} onChange={e => setEditingMember({...editingMember, founder_name: e.target.value})} className="w-full border p-2 rounded" />
              </div>
              <div>
                <label className="block text-xs text-muted mb-1">Business Name *</label>
                <input required type="text" value={editingMember.business_name || ''} onChange={e => setEditingMember({...editingMember, business_name: e.target.value})} className="w-full border p-2 rounded" />
              </div>
              <div>
                <label className="block text-xs text-muted mb-1">Email</label>
                <input type="email" value={editingMember.email || ''} onChange={e => setEditingMember({...editingMember, email: e.target.value})} className="w-full border p-2 rounded" />
              </div>
              <div>
                <label className="block text-xs text-muted mb-1">WhatsApp</label>
                <input type="text" value={editingMember.whatsapp || ''} onChange={e => setEditingMember({...editingMember, whatsapp: e.target.value})} className="w-full border p-2 rounded" />
              </div>
              <div>
                <label className="block text-xs text-muted mb-1">Zone</label>
                <select value={editingMember.zone || ''} onChange={e => setEditingMember({...editingMember, zone: e.target.value})} className="w-full border p-2 rounded">
                  <option value="">Select Zone</option>
                  {ZONES.map(z => <option key={z.id} value={z.name}>{z.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-muted mb-1">Category</label>
                <select value={editingMember.category || ''} onChange={e => setEditingMember({...editingMember, category: e.target.value, subcategory: ''})} className="w-full border p-2 rounded">
                  <option value="">Select Category</option>
                  {categoriesList.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-muted mb-1">Subcategory</label>
                <select value={editingMember.subcategory || ''} onChange={e => setEditingMember({...editingMember, subcategory: e.target.value})} className="w-full border p-2 rounded">
                  <option value="">Select Subcategory (Optional)</option>
                  {categoriesList.find(c => c.name === editingMember.category)?.subcategories.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-muted mb-1">Payment Status</label>
                <select value={editingMember.payment_status || 'wip'} onChange={e => setEditingMember({...editingMember, payment_status: e.target.value})} className="w-full border p-2 rounded">
                  <option value="wip">WIP</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-xs text-muted mb-1">Image URL or Base64 (Upload from Apply form uses Base64)</label>
                <textarea rows={2} value={editingMember.image_url || ''} onChange={e => setEditingMember({...editingMember, image_url: e.target.value})} className="w-full border p-2 rounded" placeholder="https:// or data:image/..." />
              </div>
              
              <div className="md:col-span-2 flex justify-end gap-3 mt-4">
                <button type="button" onClick={() => { setEditingMember(null); setIsAdding(false); }} className="px-4 py-2 border rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded">Save</button>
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
                    <input 
                      type="checkbox" 
                      onChange={toggleSelectAll} 
                      checked={members.length > 0 && selectedIds.length === members.length}
                      className="w-4 h-4 accent-gold cursor-pointer rounded"
                    />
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
                      <input 
                        type="checkbox" 
                        checked={selectedIds.includes(member.id!)}
                        onChange={() => toggleSelectMember(member.id!)}
                        className="w-4 h-4 accent-gold cursor-pointer rounded"
                      />
                    </td>
                    <td className="p-4 font-medium">{member.founder_name}</td>
                    <td className="p-4">{member.business_name}</td>
                    <td className="p-4">
                      <div className="text-xs break-all">{member.email}</div>
                      <div className="text-xs text-muted">{member.whatsapp}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-xs truncate max-w-[200px]">{member.zone}</div>
                      <div className="text-[10px] text-muted truncate max-w-[200px]">{member.category} {member.subcategory ? `> ${member.subcategory}` : ''}</div>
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
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted">No members found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
        {members.length > itemsPerPage && (
          <div className="flex justify-center items-center gap-4 mt-6">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm">
              Page {currentPage} of {Math.ceil(members.length / itemsPerPage)}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(Math.ceil(members.length / itemsPerPage), p + 1))}
              disabled={currentPage === Math.ceil(members.length / itemsPerPage)}
              className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
        </>
        )}

        {activeTab === 'categories' && (
          <>
            <div className="flex justify-end mb-4 space-x-4">
              <input 
                type="file" 
                accept=".csv" 
                onChange={handleCategoriesFileUpload} 
                ref={categoriesFileInputRef} 
                className="hidden" 
              />
              <button onClick={() => categoriesFileInputRef.current?.click()} className="px-4 py-2 bg-white border border-border rounded-lg text-sm hover:border-gold transition-colors">Upload Categories CSV</button>
            </div>
            
            <div className="bg-white rounded-2xl border border-border overflow-x-auto">
              {loading ? (
                <div className="p-8 text-center text-muted">Loading...</div>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="bg-trust text-charcoal border-b border-border">
                    <tr>
                      <th className="p-4 font-bold">Category</th>
                      <th className="p-4 font-bold">Subcategories</th>
                      <th className="p-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categoriesList.map(cat => (
                      <tr key={cat.id} className="border-b border-border/50 hover:bg-trust/10">
                        <td className="p-4 font-medium">{cat.name}</td>
                        <td className="p-4">
                          <div className="flex flex-wrap gap-2">
                            {cat.subcategories.map(sub => (
                              <span key={sub} className="text-[10px] bg-gray-100 px-2 py-1 rounded">{sub}</span>
                            ))}
                          </div>
                        </td>
                        <td className="p-4 text-right space-x-3">
                          <button onClick={() => handleDeleteCategory(cat.id)} className="text-red-500 hover:underline">Delete</button>
                        </td>
                      </tr>
                    ))}
                    {categoriesList.length === 0 && (
                      <tr>
                        <td colSpan={3} className="p-8 text-center text-muted">No categories found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
