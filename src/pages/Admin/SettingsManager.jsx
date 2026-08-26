import React, { useState, useEffect } from 'react';
import { Settings, Save, Loader, AlertCircle } from 'lucide-react';
import { useApp } from '../../AppContext';

const SettingsManager = () => {
  const { settings, refreshData } = useApp();
  const [saving, setSaving] = useState(false);

  // Form states
  const [adminEmail, setAdminEmail] = useState('');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [businessHours, setBusinessHours] = useState('');
  const [mapsIframe, setMapsIframe] = useState('');
  const [reviewsLink, setReviewsLink] = useState('');
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDesc, setMetaDesc] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');

  useEffect(() => {
    if (settings) {
      setAdminEmail(settings.admin_email || '');
      setWhatsappPhone(settings.whatsapp_phone || '');
      setContactPhone(settings.contact_phone || '');
      setBusinessHours(settings.business_hours || '');
      setMapsIframe(settings.google_maps_iframe || '');
      setReviewsLink(settings.google_reviews_link || '');
      setMetaTitle(settings.meta_title_general || '');
      setMetaDesc(settings.meta_description_general || '');
      setGeminiApiKey(settings.gemini_api_key || '');
    }
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const token = localStorage.getItem('token');

    try {
      const res = await fetch('/api/settings/', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          settings: {
            admin_email: adminEmail,
            whatsapp_phone: whatsappPhone,
            contact_phone: contactPhone,
            business_hours: businessHours,
            google_maps_iframe: mapsIframe,
            google_reviews_link: reviewsLink,
            meta_title_general: metaTitle,
            meta_description_general: metaDesc,
            gemini_api_key: geminiApiKey
          }
        })
      });

      if (res.ok) {
        alert("Salon configuration updated successfully.");
        await refreshData();
      } else {
        alert("Failed to update configurations.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 text-left max-w-2xl">
      <div>
        <h2 className="font-serif text-[#D4A373] text-2xl font-bold flex items-center gap-2">
          <Settings className="text-[#D4A373]" /> General Salon Settings
        </h2>
        <p className="text-text-muted text-xs mt-1">Configure global details including WhatsApp contacts, SEO headers, and Maps.</p>
      </div>

      <div className="bg-[#121214] border border-white/5 p-6 rounded-lg shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase block">Admin Notification Email *</label>
              <input 
                type="email" 
                required
                value={adminEmail}
                onChange={e => setAdminEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase block">Business Hours *</label>
              <input 
                type="text" 
                required
                value={businessHours}
                onChange={e => setBusinessHours(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase block">WhatsApp Phone Number *</label>
              <input 
                type="text" 
                required
                placeholder="e.g. 919703384758"
                value={whatsappPhone}
                onChange={e => setWhatsappPhone(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
              />
              <span className="text-[9px] text-text-muted block">Include country code without special characters.</span>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase block">Voice Call Phone Number *</label>
              <input 
                type="text" 
                required
                value={contactPhone}
                onChange={e => setContactPhone(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase block">Google Maps Embed URL (iframe src)</label>
            <input 
              type="text" 
              value={mapsIframe}
              onChange={e => setMapsIframe(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase block">Google Reviews Link</label>
            <input 
              type="url" 
              value={reviewsLink}
              onChange={e => setReviewsLink(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase block">Gemini API Key (Chatbot & AI Features)</label>
            <input 
              type="password" 
              placeholder="Enter Gemini API Key"
              value={geminiApiKey}
              onChange={e => setGeminiApiKey(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
            />
          </div>

          <div className="border-t border-white/5 my-4 pt-4 space-y-4">
            <h4 className="font-serif text-[#D4A373] text-sm font-semibold">General Homepage SEO Meta</h4>
            
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase block">SEO Meta Page Title</label>
              <input 
                type="text" 
                value={metaTitle}
                onChange={e => setMetaTitle(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase block">SEO Meta Page Description</label>
              <textarea 
                rows="3"
                value={metaDesc}
                onChange={e => setMetaDesc(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-2 text-white outline-none focus:border-[#D4A373]"
              ></textarea>
            </div>
          </div>

          <button 
            type="submit"
            disabled={saving}
            className="bg-[#D4A373] hover:bg-[#b88656] text-black font-semibold py-2.5 px-6 rounded transition-colors flex items-center justify-center gap-1.5 ml-auto"
          >
            {saving ? (
              <Loader className="animate-spin w-3.5 h-3.5 text-black" />
            ) : (
              <>
                <Save size={14} />
                <span>Save Configurations</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SettingsManager;
