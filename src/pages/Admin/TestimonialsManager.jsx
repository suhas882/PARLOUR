import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Star, Loader, X } from 'lucide-react';

const TestimonialsManager = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form states
  const [quote, setQuote] = useState('');
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('Bride');
  const [isFeatured, setIsFeatured] = useState(true);

  const fetchTestimonials = async () => {
    try {
      const res = await fetch('/api/testimonials');
      if (res.ok) {
        const data = await res.json();
        setTestimonials(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    const token = localStorage.getItem('token');
    const payload = { quote, author, role, is_featured: isFeatured };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/testimonials/${editingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch('/api/testimonials/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        setEditingId(null);
        setQuote('');
        setAuthor('');
        setRole('Bride');
        setIsFeatured(true);
        await fetchTestimonials();
      } else {
        alert("Failed to save testimonial.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleEditClick = (testi) => {
    setEditingId(testi.id);
    setQuote(testi.quote);
    setAuthor(testi.author);
    setRole(testi.role || 'Bride');
    setIsFeatured(testi.is_featured);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this testimonial?")) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/testimonials/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setTestimonials(prev => prev.filter(t => t.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader className="animate-spin text-[#D4A373] w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
      {/* List reviews */}
      <div className="lg:col-span-7 space-y-6">
        <div>
          <h2 className="font-serif text-[#D4A373] text-2xl font-bold">Client Reviews Manager</h2>
          <p className="text-text-muted text-xs mt-1">Review testimonials and set featured lists.</p>
        </div>

        <div className="space-y-4">
          {testimonials.map(testi => (
            <div key={testi.id} className="bg-[#121214] border border-white/5 p-4 rounded space-y-3">
              <p className="text-xs text-text-main italic">"{testi.quote}"</p>
              <div className="flex justify-between items-center border-t border-white/5 pt-2">
                <span className="text-[10px] text-[#D4A373] font-medium">{testi.author} - {testi.role}</span>
                
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleEditClick(testi)}
                    className="p-1 rounded bg-white/5 hover:bg-[#D4A373] text-text-muted hover:text-black transition-colors"
                  >
                    <Edit2 size={12} />
                  </button>
                  <button 
                    onClick={() => handleDelete(testi.id)}
                    className="p-1 rounded bg-white/5 hover:bg-red-600 text-text-muted hover:text-white transition-colors"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit form */}
      <div className="lg:col-span-5 bg-[#121214] border border-white/5 p-6 rounded-lg h-fit space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-serif text-[#D4A373] text-base font-semibold">
            {editingId ? 'Edit Review' : 'Add Testimonial'}
          </h3>
          {editingId && (
            <button 
              onClick={() => {
                setEditingId(null);
                setQuote('');
                setAuthor('');
                setRole('Bride');
                setIsFeatured(true);
              }}
              className="text-[10px] text-red-400 flex items-center gap-0.5"
            >
              <X size={10} /> Cancel
            </button>
          )}
        </div>

        <form onSubmit={handleCreateOrUpdate} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase">Client Quote *</label>
            <textarea 
              rows="4" 
              required
              placeholder="Ranjitha did an outstanding job..."
              value={quote}
              onChange={e => setQuote(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            ></textarea>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase">Client Name *</label>
              <input 
                type="text" 
                required
                placeholder="Siri Latha"
                value={author}
                onChange={e => setAuthor(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase">Client Role (Label)</label>
              <input 
                type="text" 
                placeholder="Bride"
                value={role}
                onChange={e => setRole(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={saving}
            className="w-full bg-[#D4A373] hover:bg-[#b88656] text-black font-semibold py-2 rounded transition-colors flex items-center justify-center gap-1.5"
          >
            {saving ? (
              <Loader className="animate-spin w-3.5 h-3.5 text-black" />
            ) : (
              <>
                <Plus size={14} />
                <span>{editingId ? 'Save Testimonial' : 'Publish Testimonial'}</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TestimonialsManager;
