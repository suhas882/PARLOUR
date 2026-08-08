import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Check, X, Loader } from 'lucide-react';
import { useApp } from '../../AppContext';

const ServicesManager = () => {
  const { services, setServices, refreshData } = useApp();
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  // Form inputs
  const [slug, setSlug] = useState('');
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('✨');
  const [shortDesc, setShortDesc] = useState('');
  const [price, setPrice] = useState('Call for Pricing');
  const [bulletText, setBulletText] = useState(''); // comma separated bullets
  const [imageUrl, setImageUrl] = useState('');

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    const token = localStorage.getItem('token');
    const bulletList = bulletText.split(',').map(s => s.trim()).filter(Boolean);
    const payload = {
      slug,
      name,
      icon,
      short_desc: shortDesc,
      list_items: bulletList,
      price,
      image_url: imageUrl
    };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/services/${editingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch('/api/services/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        // Reset
        setEditingId(null);
        setSlug('');
        setName('');
        setIcon('✨');
        setShortDesc('');
        setPrice('Call for Pricing');
        setBulletText('');
        setImageUrl('');
        await refreshData();
      } else {
        const err = await res.json();
        alert(err.detail || "Action failed.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (srv) => {
    setEditingId(srv.id);
    setSlug(srv.slug);
    setName(srv.name);
    setIcon(srv.icon || '✨');
    setShortDesc(srv.short_desc || '');
    setPrice(srv.price || 'Call for Pricing');
    setImageUrl(srv.image_url || '');
    
    // Parse list items
    let listArr = [];
    try {
      listArr = JSON.parse(srv.list_items);
    } catch (e) {
      listArr = srv.list_items ? [srv.list_items] : [];
    }
    setBulletText(listArr.join(', '));
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service?")) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/services/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setServices(prev => prev.filter(s => s.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
      {/* Catalog listing */}
      <div className="lg:col-span-7 space-y-6">
        <div>
          <h2 className="font-serif text-[#D4A373] text-2xl font-bold">Services Catalog Manager</h2>
          <p className="text-text-muted text-xs mt-1">Manage salon categories and details.</p>
        </div>

        <div className="space-y-3">
          {services.map(srv => (
            <div key={srv.id} className="bg-[#121214] border border-white/5 p-4 rounded flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{srv.icon || '✨'}</span>
                <div>
                  <h4 className="font-serif text-sm text-white font-medium">{srv.name}</h4>
                  <span className="text-[10px] text-[#D4A373] block">{srv.price}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleEditClick(srv)}
                  className="p-1.5 rounded bg-white/5 hover:bg-[#D4A373] text-text-muted hover:text-black transition-colors"
                  title="Edit details"
                >
                  <Edit2 size={12} />
                </button>
                <button 
                  onClick={() => handleDelete(srv.id)}
                  className="p-1.5 rounded bg-white/5 hover:bg-red-600 text-text-muted hover:text-white transition-colors"
                  title="Delete category"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Form */}
      <div className="lg:col-span-5 bg-[#121214] border border-white/5 p-6 rounded-lg h-fit space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-serif text-[#D4A373] text-base font-semibold">
            {editingId ? 'Edit Service' : 'Add New Service'}
          </h3>
          {editingId && (
            <button 
              onClick={() => {
                setEditingId(null);
                setSlug('');
                setName('');
                setIcon('✨');
                setShortDesc('');
                setPrice('Call for Pricing');
                setBulletText('');
                setImageUrl('');
              }}
              className="text-[10px] text-red-400 flex items-center gap-0.5"
            >
              <X size={10} /> Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleCreateOrUpdate} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase">Slug (URL string) *</label>
            <input 
              type="text" 
              required
              placeholder="e.g. hair-coloring"
              value={slug}
              onChange={e => setSlug(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase">Service Name *</label>
            <input 
              type="text" 
              required
              placeholder="e.g. Premium Hair Highlights"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase">Icon Emoji</label>
              <input 
                type="text" 
                placeholder="✂️"
                value={icon}
                onChange={e => setIcon(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase">Service Fee</label>
              <input 
                type="text" 
                placeholder="Call for Pricing"
                value={price}
                onChange={e => setPrice(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase">Short Description</label>
            <textarea 
              rows="3"
              placeholder="Enter brief description..."
              value={shortDesc}
              onChange={e => setShortDesc(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            ></textarea>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase">Image URL (e.g. /api/media/file/ID)</label>
            <input 
              type="text" 
              placeholder="e.g. /api/media/file/3"
              value={imageUrl}
              onChange={e => setImageUrl(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase">Specialties Bullet Points (Comma Separated)</label>
            <input 
              type="text" 
              placeholder="Full highlights, deep conditioning, blowout"
              value={bulletText}
              onChange={e => setBulletText(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            />
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-[#D4A373] hover:bg-[#b88656] text-black font-semibold py-2 rounded transition-colors flex items-center justify-center gap-1.5"
          >
            {loading ? (
              <Loader className="animate-spin w-3.5 h-3.5 text-black" />
            ) : (
              <>
                <Plus size={14} />
                <span>{editingId ? 'Save Edits' : 'Add to Menu'}</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ServicesManager;
