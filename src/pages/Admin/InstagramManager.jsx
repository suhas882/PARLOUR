import React, { useState, useEffect } from 'react';
import { Instagram, Trash2, Pin, Eye, EyeOff, Plus, Loader, RefreshCw } from 'lucide-react';

const InstagramManager = () => {
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Form states
  const [url, setUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [isPinned, setIsPinned] = useState(false);

  const fetchReels = async () => {
    try {
      const res = await fetch('/api/instagram/reels');
      if (res.ok) {
        const data = await res.json();
        setReels(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReels();
  }, []);

  const handleAddReel = async (e) => {
    e.preventDefault();
    if (!url.includes('instagram.com/reel/')) {
      alert("Please enter a valid Instagram Reel URL (e.g. https://www.instagram.com/reel/code/)");
      return;
    }

    try {
      setAdding(true);
      const token = localStorage.getItem('token');
      const res = await fetch('/api/instagram/custom-reel', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          url,
          caption: caption || null,
          thumbnail_url: thumbnailUrl || null,
          is_pinned: isPinned
        })
      });

      if (res.ok) {
        setUrl('');
        setCaption('');
        setThumbnailUrl('');
        setIsPinned(false);
        await fetchReels();
      } else {
        const err = await res.json();
        alert(err.detail || "Failed to add reel.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAdding(false);
    }
  };

  const handleToggleVisibility = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/instagram/${id}/toggle-visibility`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setReels(prev => prev.map(r => r.id === id ? { ...r, is_visible: !r.is_visible } : r));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePin = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/instagram/${id}/pin`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setReels(prev => prev.map(r => r.id === id ? { ...r, is_pinned: !r.is_pinned } : r));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this reel from the website?")) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/instagram/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setReels(prev => prev.filter(r => r.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSyncGraphApi = async () => {
    try {
      setSyncing(true);
      // Wait for mock sync response
      await new Promise(resolve => setTimeout(resolve, 1500));
      alert("Instagram Graph API is not fully configured with production access tokens. Direct database override is active.");
    } finally {
      setSyncing(false);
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
      {/* List section */}
      <div className="lg:col-span-8 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="font-serif text-[#D4A373] text-2xl font-bold flex items-center gap-2">
              <Instagram className="text-[#D4A373]" /> Instagram Feed Management
            </h2>
            <p className="text-text-muted text-xs mt-1">Configure reels displayed in the homepage carousel portfolio.</p>
          </div>
          <button 
            onClick={handleSyncGraphApi}
            disabled={syncing}
            className="flex items-center gap-1.5 border border-white/10 hover:border-[#D4A373] text-text-muted hover:text-white px-3 py-1.5 rounded text-xs transition-colors"
          >
            <RefreshCw size={12} className={syncing ? 'animate-spin' : ''} />
            <span>Sync Feed</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {reels.map(reel => (
            <div 
              key={reel.id} 
              className={`bg-[#121214] border rounded-lg overflow-hidden flex flex-col justify-between transition-colors ${
                reel.is_pinned ? 'border-[#D4A373]' : 'border-white/5'
              }`}
            >
              <div className="relative aspect-[9/16] bg-black">
                <img 
                  src={reel.thumbnail_url || "/images/hero_bridal.png"} 
                  alt={reel.caption} 
                  className="w-full h-full object-cover opacity-80"
                />
                
                {/* Actions overlay */}
                <div className="absolute top-2 right-2 flex flex-col gap-1.5">
                  <button 
                    onClick={() => handleTogglePin(reel.id)}
                    className={`p-1.5 rounded-full ${reel.is_pinned ? 'bg-[#D4A373] text-black' : 'bg-black/60 text-white'} hover:scale-105 transition-transform`}
                    title={reel.is_pinned ? 'Unpin reel' : 'Pin reel'}
                  >
                    <Pin size={12} className={reel.is_pinned ? 'fill-black' : ''} />
                  </button>
                  <button 
                    onClick={() => handleToggleVisibility(reel.id)}
                    className={`p-1.5 rounded-full bg-black/60 text-white hover:scale-105 transition-transform`}
                    title={reel.is_visible ? 'Hide from website' : 'Show on website'}
                  >
                    {reel.is_visible ? <Eye size={12} /> : <EyeOff size={12} className="text-red-400" />}
                  </button>
                </div>
              </div>

              <div className="p-3 flex-grow flex flex-col justify-between space-y-3">
                <p className="text-[10px] text-text-main line-clamp-2">{reel.caption}</p>
                <div className="flex justify-between items-center border-t border-white/5 pt-2">
                  <span className="text-[8px] text-text-muted">{reel.publish_date}</span>
                  <button 
                    onClick={() => handleDelete(reel.id)}
                    className="text-text-muted hover:text-red-400 p-1"
                    title="Remove Reel log"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Manual Input form */}
      <div className="lg:col-span-4 bg-[#121214] border border-white/5 p-6 rounded-lg h-fit space-y-4">
        <div>
          <h3 className="font-serif text-[#D4A373] text-base font-semibold">Embed Custom Reel</h3>
          <p className="text-[10px] text-text-muted mt-1">Paste standard Instagram Reel links to embed them instantly.</p>
        </div>

        <form onSubmit={handleAddReel} className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase">Reel URL *</label>
            <input 
              type="url" 
              required
              placeholder="https://www.instagram.com/reel/C8rM1tKyX6Z/"
              value={url}
              onChange={e => setUrl(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase">Caption (Optional)</label>
            <textarea 
              rows="3"
              placeholder="Enter a brief social caption description..."
              value={caption}
              onChange={e => setCaption(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            ></textarea>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase">Custom Thumbnail Image URL (Optional)</label>
            <input 
              type="text" 
              placeholder="/images/hero_bridal.png or web URL"
              value={thumbnailUrl}
              onChange={e => setThumbnailUrl(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input 
              type="checkbox" 
              id="pinNewReelCheckbox"
              checked={isPinned}
              onChange={e => setIsPinned(e.target.checked)}
              className="accent-[#D4A373]"
            />
            <label htmlFor="pinNewReelCheckbox" className="text-[10px] text-text-muted cursor-pointer uppercase">
              Pin to beginning of feed
            </label>
          </div>

          <button 
            type="submit"
            disabled={adding}
            className="w-full bg-[#D4A373] hover:bg-[#b88656] text-black font-semibold py-2 rounded transition-colors flex items-center justify-center gap-1.5"
          >
            {adding ? (
              <Loader className="animate-spin w-3.5 h-3.5 text-black" />
            ) : (
              <>
                <Plus size={14} />
                <span>Save to Feed</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default InstagramManager;
