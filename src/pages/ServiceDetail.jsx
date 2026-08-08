import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, ArrowLeft, Loader } from 'lucide-react';
import { useApp } from '../AppContext';
import confetti from 'canvas-confetti';

const ServiceDetail = ({ onOpenBooking }) => {
  const { slug } = useParams();
  const { services } = useApp();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const fetchServiceData = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/services/${slug}`);
        if (res.ok) {
          const data = await res.json();
          setService(data);
          
          // Track analytics event
          fetch('/api/analytics/track', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ event_type: 'page_view', path: `/services/${slug}` })
          });
        }
      } catch (err) {
        console.error("Error loading service details:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchServiceData();
    window.scrollTo(0, 0);
  }, [slug]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!service) return;
    try {
      setFormLoading(true);
      const res = await fetch('/api/bookings/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email: email || null,
          service: service.name,
          date,
          time,
          notes
        })
      });

      if (res.ok) {
        setSuccess(true);
        confetti({ particleCount: 120, spread: 60 });
        setName('');
        setEmail('');
        setPhone('');
        setDate('');
        setNotes('');
        
        fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event_type: 'booking_request' })
        });
      } else {
        const data = await res.json();
        alert(data.detail || "Failed to make booking.");
      }
    } catch (err) {
      console.error(err);
      alert("A connection error occurred.");
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b]">
        <Loader className="animate-spin text-[#D4A373] w-10 h-10" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#09090b] text-center space-y-4">
        <h3 className="font-serif text-[#D4A373] text-xl">Service Not Found</h3>
        <p className="text-text-muted text-sm max-w-xs">We could not locate the details for this service category in our catalog.</p>
        <Link to="/" className="text-sm border border-white/10 px-4 py-2 rounded hover:border-[#D4A373] transition-colors">
          Return Home
        </Link>
      </div>
    );
  }

  // Parse bullet items
  let parsedList = [];
  try {
    parsedList = JSON.parse(service.list_items);
  } catch (e) {
    parsedList = service.list_items ? [service.list_items] : [];
  }

  // Banner image selection
  const bannerImage = service.image_url || (service.slug === 'hair-styling' 
    ? '/images/hair_hero.png' 
    : service.slug === 'manicure-pedicure'
      ? '/images/nails_hero.png'
      : service.slug === 'facials-skincare'
        ? '/images/skincare_hero.png'
        : '/images/hero_bridal.png');

  // Schema structured markup for single service
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": service.name,
    "serviceType": "BeautySalonService",
    "provider": {
      "@type": "BeautySalon",
      "name": "Varshini Beauty Parlour Chirala"
    },
    "description": service.short_desc,
    "offers": {
      "@type": "Offer",
      "price": "0.00",
      "priceCurrency": "INR",
      "description": service.price || "Call for Pricing"
    }
  };

  return (
    <div className="service-detail-wrapper bg-[#09090b] text-text-main min-h-screen font-sans">
      {/* Dynamic service JSON-LD script */}
      <script 
        type="application/ld+json" 
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />

      {/* Subpage Hero banner */}
      <section 
        className="subpage-hero h-[40vh] relative flex items-center justify-center bg-cover bg-center"
        style={{ backgroundImage: `url('${bannerImage}')` }}
      >
        <div className="absolute inset-0 bg-black/60 z-1" />
        <div className="relative z-10 text-center">
          <Link to="/" className="inline-flex items-center gap-1 text-xs text-[#D4A373] hover:text-white transition-colors mb-3">
            <ArrowLeft size={12} /> Back to Home
          </Link>
          <h1 className="text-3xl md:text-5xl font-serif text-white">{service.name}</h1>
        </div>
      </section>

      {/* Main content grid */}
      <main className="max-w-5xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-12 gap-12">
        {/* Left column: Portfolio, pricing & details */}
        <section className="md:col-span-7 space-y-8">
          <div className="space-y-4">
            <h2 className="font-serif text-[#D4A373] text-2xl md:text-3xl">Artistry & Details</h2>
            <p className="text-text-muted text-sm leading-relaxed">{service.short_desc}</p>
            {service.long_desc && (
              <p className="text-text-muted text-sm leading-relaxed">{service.long_desc}</p>
            )}
          </div>

          {parsedList.length > 0 && (
            <div className="bg-[#121214] border border-white/5 p-6 rounded-lg space-y-4">
              <h4 className="font-serif text-[#D4A373] text-base font-semibold">Specialties Included</h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-text-muted">
                {parsedList.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <Check size={14} className="text-[#D4A373] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="border border-[#D4A373]/20 bg-[#D4A373]/5 p-4 rounded flex items-center justify-between">
            <div>
              <span className="text-xs text-[#D4A373] font-medium block uppercase tracking-wider">Service Fee</span>
              <strong className="text-lg text-white font-serif">{service.price || 'Call for Pricing'}</strong>
            </div>
            <button 
              onClick={onOpenBooking} 
              className="bg-[#D4A373] hover:bg-[#b88656] text-black text-xs font-semibold px-4 py-2 rounded transition-colors"
            >
              Consult Artistry
            </button>
          </div>
        </section>

        {/* Right column: service specific booking request form */}
        <aside className="md:col-span-5">
          <div className="bg-[#121214] border border-white/5 p-6 rounded-lg sticky top-24 space-y-6">
            <div>
              <h3 className="font-serif text-[#D4A373] text-lg">Request Service Session</h3>
              <p className="text-[10px] text-text-muted mt-1">Book your desired appointment date below.</p>
            </div>

            {!success ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Your Name" 
                  required 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  className="w-full bg-white/5 border border-white/10 focus:border-[#D4A373] rounded p-2.5 text-xs text-white outline-none"
                />
                
                <input 
                  type="tel" 
                  placeholder="Phone Number" 
                  required 
                  value={phone} 
                  onChange={e => setPhone(e.target.value)} 
                  className="w-full bg-white/5 border border-white/10 focus:border-[#D4A373] rounded p-2.5 text-xs text-white outline-none"
                />

                <input 
                  type="email" 
                  placeholder="Email Address" 
                  required
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  className="w-full bg-white/5 border border-white/10 focus:border-[#D4A373] rounded p-2.5 text-xs text-white outline-none"
                />

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-text-muted mb-1 block">Preferred Date</label>
                    <input 
                      type="date" 
                      required 
                      min={new Date().toISOString().split('T')[0]}
                      value={date} 
                      onChange={e => setDate(e.target.value)} 
                      className="w-full bg-white/5 border border-white/10 focus:border-[#D4A373] rounded p-2.5 text-xs text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-text-muted mb-1 block">Preferred Time</label>
                    <select
                      value={time}
                      onChange={e => setTime(e.target.value)}
                      className="w-full bg-[#121214] border border-white/10 focus:border-[#D4A373] rounded p-2.5 text-xs text-white outline-none"
                    >
                      <option value="09:00">9:00 AM</option>
                      <option value="10:00">10:00 AM</option>
                      <option value="11:00">11:00 AM</option>
                      <option value="12:00">12:00 PM</option>
                      <option value="13:00">1:00 PM</option>
                      <option value="14:00">2:00 PM</option>
                      <option value="15:00">3:00 PM</option>
                      <option value="16:00">4:00 PM</option>
                      <option value="17:00">5:00 PM</option>
                      <option value="18:00">6:00 PM</option>
                      <option value="19:00">7:00 PM</option>
                      <option value="20:00">8:00 PM</option>
                    </select>
                  </div>
                </div>

                <textarea 
                  rows="3" 
                  placeholder="Wedding theme details, preferences, skin type details..."
                  value={notes} 
                  onChange={e => setNotes(e.target.value)} 
                  className="w-full bg-white/5 border border-white/10 focus:border-[#D4A373] rounded p-2.5 text-xs text-white outline-none animate-custom"
                ></textarea>

                <button 
                  type="submit" 
                  disabled={formLoading}
                  className="w-full bg-[#D4A373] hover:bg-[#b88656] text-black font-bold py-2.5 rounded text-xs transition-colors"
                >
                  {formLoading ? 'Submitting Request...' : 'Request Appointment'}
                </button>
              </form>
            ) : (
              <div className="bg-white/5 border border-[#D4A373]/20 p-6 rounded text-center space-y-4">
                <div className="w-10 h-10 rounded-full bg-[#D4A373]/10 flex items-center justify-center text-[#D4A373] text-base mx-auto">
                  ✓
                </div>
                <h4 className="font-serif text-[#D4A373] text-sm font-bold">Booking Submitted!</h4>
                <p className="text-[11px] text-text-muted max-w-xs mx-auto">
                  We have registered your session request for <strong>{service.name}</strong> on <strong>{date}</strong>. Our artist will contact you shortly.
                </p>
                <button 
                  onClick={() => setSuccess(false)}
                  className="bg-white/10 hover:bg-white/20 border border-white/10 text-white px-4 py-1.5 rounded text-[10px] transition-colors"
                >
                  Book Another session
                </button>
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
};

export default ServiceDetail;
