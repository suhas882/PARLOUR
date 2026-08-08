import React from 'react';
import { MessageSquare, Phone } from 'lucide-react';
import { useApp } from '../AppContext';

const FloatingActions = ({ onToggleChat }) => {
  const { settings } = useApp();
  
  const whatsappUrl = `https://wa.me/${settings.whatsapp_phone}?text=Hi%20there!%20I%20would%20like%20to%20book%20an%20appointment.`;
  const callUrl = `tel:${settings.contact_phone}`;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      {/* WhatsApp Button */}
      <a 
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-12 h-12 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-110"
        title="Chat on WhatsApp"
        onClick={() => {
          // Track event
          fetch('/api/analytics/track', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event_type: 'whatsapp_click' })
          });
        }}
      >
        <span className="text-white text-xl">💬</span>
      </a>

      {/* Call Button */}
      <a 
        href={callUrl}
        className="w-12 h-12 bg-blue-500 hover:bg-blue-600 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-110"
        title="Call Us Now"
        onClick={() => {
          fetch('/api/analytics/track', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event_type: 'call_click' })
          });
        }}
      >
        <Phone className="text-white w-5 h-5" />
      </a>

      {/* AI Assistant Button */}
      <button 
        onClick={onToggleChat}
        className="w-12 h-12 bg-[#D4A373] hover:bg-[#b88656] rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-110 text-black font-bold"
        title="AI Assistant Chat"
      >
        <MessageSquare className="w-5 h-5 text-black" />
      </button>
    </div>
  );
};

export default FloatingActions;
