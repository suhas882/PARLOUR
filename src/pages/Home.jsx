import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../AppContext';
import { Calendar, Phone, Instagram, MapPin, Star, ChevronDown, ChevronUp, Check, AlertCircle, Play } from 'lucide-react';
import confetti from 'canvas-confetti';

const Home = ({ onOpenBooking }) => {
  const { settings, services } = useApp();
  const [reels, setReels] = useState([]);
  const [media, setMedia] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [faqOpen, setFaqOpen] = useState({});
  const [formSuccess, setFormSuccess] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [notes, setNotes] = useState('');
  const [serviceSelect, setServiceSelect] = useState('Bridal Makeup');

  // Active testimonial slider index
  const [testiIndex, setTestiIndex] = useState(0);

  // Fetch Page Data
  useEffect(() => {
    // 1. Fetch Instagram Reels
    fetch('/api/instagram/reels')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data)) {
          setReels(data);
        } else {
          setReels([]);
        }
      })
      .catch(err => {
        console.error("Error loading Instagram reels:", err);
        setReels([]);
      });

    // 2. Fetch Media Gallery
    fetch('/api/media/list?section=gallery')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data)) {
          setMedia(data);
        } else {
          setMedia([]);
        }
      })
      .catch(err => {
        console.error("Error loading gallery media:", err);
        setMedia([]);
      });

    // 3. Fetch Testimonials
    fetch('/api/testimonials')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        if (Array.isArray(data)) {
          setTestimonials(data);
        } else {
          setTestimonials([]);
        }
      })
      .catch(err => {
        console.error("Error loading testimonials:", err);
        setTestimonials([]);
      });
      
    // Record page view event
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_type: 'page_view', path: '/' })
    });
  }, []);

  // Auto-slide testimonials
  useEffect(() => {
    if (testimonials.length === 0) return;
    const timer = setInterval(() => {
      setTestiIndex(prev => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [testimonials]);

  const toggleFaq = (index) => {
    setFaqOpen(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      const res = await fetch('/api/bookings/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email: email || null,
          service: serviceSelect,
          date,
          time,
          notes
        })
      });

      if (res.ok) {
        setFormSuccess(true);
        confetti({ particleCount: 100, spread: 60 });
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
        alert(data.detail || "Failed to submit request.");
      }
    } catch (err) {
      console.error(err);
      alert("A connection error occurred.");
    } finally {
      setFormLoading(false);
    }
  };

  const faqs = [
    { q: "Do you travel to wedding venues for makeup services?", a: "Yes, Ranjitha Majeti and her styling team travel directly to wedding venues, hotels, and homes across Chirala and nearby regions for bridal makeovers and family functions." },
    { q: "What makeup brands do you use?", a: "We use strictly premium, professional-grade, and skin-friendly HD/Airbrush makeup products from international luxury brands like MAC, Huda Beauty, Kryolan, Estée Lauder, and Bobbi Brown." },
    { q: "Do you offer makeup trial sessions?", a: "Yes! Bridal packages can include a customized consultation and makeup trial session to align on the perfect look, saree draping style, and hair ornaments prior to the big day." }
  ];

  return (
    <div className="home-wrapper">
      {/* 1. Hero Section */}
      <section 
        className="hero min-h-screen relative flex items-center justify-center bg-cover bg-center"
        style={{ backgroundImage: `url('/images/hero_bridal.png')` }}
      >
        <div className="hero-content relative z-10 text-center max-w-4xl px-6">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-6xl font-serif text-white mb-6 leading-tight"
          >
            Reveal Your Inner Radiance
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg text-text-muted mb-8 max-w-2xl mx-auto"
          >
            Experience world-class hair, skin, and spa treatments in a sanctuary of luxury and relaxation.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex justify-center gap-4 flex-wrap"
          >
            <button 
              className="btn-book"
              onClick={() => document.getElementById('services').scrollIntoView({ behavior: 'smooth' })}
            >
              Explore Menu
            </button>
            <button 
              className="btn-secondary border border-white/20 hover:border-[#D4A373] text-white px-6 py-2 rounded transition-all"
              onClick={onOpenBooking}
            >
              Request Appointment
            </button>
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 bg-bg-dark border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div 
            whileInView={{ opacity: 1, x: 0 }}
            initial={{ opacity: 0, x: -30 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <h2 className="font-serif text-[#D4A373] text-3xl md:text-4xl">About Ranjitha Majeti</h2>
            <p className="text-text-muted leading-relaxed">
              At **Varshini Beauty Parlour Chirala**, we represent elegance, premium care, and professional makeup artistry. Owned and managed by **Ranjitha Majeti**, a certified luxury makeup artist in Andhra Pradesh, we specialize in high-definition bridal makeovers, traditional styling, saree pleat adjustments, and complete guest arrangements.
            </p>
            <p className="text-text-muted leading-relaxed">
              Our salon features sterile, high-end tools, custom spa treatments, and premium skincare therapies to bring out a natural, healthy glow. Let us elevate your occasion with signature hair and skincare routines.
            </p>
            <div className="pt-4">
              <Link to="/services/bridal-makeup" className="text-[#D4A373] hover:text-white font-medium underline flex items-center gap-2">
                Discover Bridal Artistry &rarr;
              </Link>
            </div>
          </motion.div>
          
          <motion.div 
            whileInView={{ opacity: 1, x: 0 }}
            initial={{ opacity: 0, x: 30 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <img 
              src="/images/bridal_saree_look.png" 
              alt="Ranjitha Majeti bridal art portfolio" 
              className="rounded-lg shadow-2xl border border-white/5 max-h-[450px] object-cover mx-auto"
            />
            <div className="absolute -bottom-6 -right-6 bg-[#121214] border border-[#D4A373] p-4 rounded shadow-lg hidden md:block">
              <span className="text-xl block text-[#D4A373] font-bold">10+ Years</span>
              <span className="text-xs text-text-muted">Artistry Experience</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Services Menu Grid */}
      <section id="services" className="services py-20 bg-[#121214]">
        <div className="section-title text-center max-w-2xl mx-auto mb-16 px-6">
          <h2 className="font-serif text-[#D4A373] text-3xl md:text-4xl mb-4">Our Menu</h2>
          <p className="text-text-muted">Curated treatments for the modern you</p>
        </div>

        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((srv, idx) => (
            <motion.div 
              key={srv.id}
              whileInView={{ opacity: 1, y: 0 }}
              initial={{ opacity: 0, y: 20 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.05 }}
            >
              <Link to={`/services/${srv.slug}`} className="service-card flex flex-col p-6 rounded bg-white/5 border border-white/5 hover:border-[#D4A373] transition-all h-full group">
                {srv.image_url ? (
                  <div className="w-full h-40 overflow-hidden rounded mb-4 bg-bg-dark">
                    <img 
                      src={srv.image_url} 
                      alt={srv.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="service-icon text-3xl mb-4">{srv.icon || '✨'}</div>
                )}
                <h3 className="font-serif text-lg text-white group-hover:text-[#D4A373] transition-colors mb-2">{srv.name}</h3>
                <p className="text-xs text-text-muted line-clamp-3 mb-6 flex-grow">{srv.short_desc}</p>
                <span className="service-card-link text-xs text-[#D4A373] font-semibold flex items-center gap-1 mt-auto">
                  View Details &rarr;
                </span>
              </Link>
            </motion.div>
          ))}
          {services.length === 0 && (
            <div className="col-span-full text-center py-10 text-text-muted">
              Loading service catalog...
            </div>
          )}
        </div>
      </section>

      {/* 3. Bridal Packages Section */}
      <section className="py-20 bg-bg-dark relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <h2 className="font-serif text-[#D4A373] text-3xl md:text-4xl">Bridal Packages</h2>
              <p className="text-text-muted">
                Every detail of our bridal packages is designed to create a stress-free and magical transformation. We match hair decorations (Poola Jada) and assist in jewelry fitting.
              </p>
              <ul className="space-y-3 text-sm text-text-muted">
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-[#D4A373]" /> Complete Muhurtham & Reception Looks
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-[#D4A373]" /> Traditional South Indian Saree Draping
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-[#D4A373]" /> HD Makeup with Skin-prep Primer
                </li>
                <li className="flex items-center gap-2">
                  <Check size={16} className="text-[#D4A373]" /> Family/Bridesmaid Custom Styling
                </li>
              </ul>
              <div className="pt-4">
                <button className="btn-book" onClick={onOpenBooking}>
                  Book Bridal Consultation
                </button>
              </div>
            </div>
            
            <div className="lg:col-span-7 grid grid-cols-2 gap-4">
              <img src="/images/engagement_look.png" alt="Bridal engagement styling" className="rounded border border-white/5 shadow" />
              <img src="/images/party_makeup.png" alt="Bridal reception glam" className="rounded border border-white/5 shadow mt-8" />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Gallery Section */}
      <section className="py-20 bg-[#121214]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="font-serif text-[#D4A373] text-3xl md:text-4xl mb-4">Our Gallery Portfolio</h2>
            <p className="text-text-muted text-sm">Visual highlights of our latest styles and makeovers</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.isArray(media) && media.slice(0, 8).map(item => (
              <div key={item.id} className="relative group overflow-hidden rounded border border-white/5 aspect-square bg-[#09090b]">
                <img 
                  src={item.image_url} 
                  alt={item.filename} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            ))}
            {(!Array.isArray(media) || media.length === 0) && (
              // Default Fallback
              <>
                <div className="rounded overflow-hidden"><img src="/images/hair_style_braid.png" alt="Traditional Braid" className="w-full h-full object-cover" /></div>
                <div className="rounded overflow-hidden"><img src="/images/hair_braid_flowers.png" alt="Floral styling" className="w-full h-full object-cover" /></div>
                <div className="rounded overflow-hidden"><img src="/images/hair_updo_bun.png" alt="Royal Bun" className="w-full h-full object-cover" /></div>
                <div className="rounded overflow-hidden"><img src="/images/skincare_facial.png" alt="Facial glowing treatment" className="w-full h-full object-cover" /></div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 5. Instagram Reels Section */}
      <section className="py-20 bg-bg-dark border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center mb-12">
            <div>
              <h2 className="font-serif text-[#D4A373] text-3xl md:text-4xl mb-2 flex items-center gap-2">
                <Instagram size={28} className="text-[#D4A373]" /> Latest Instagram Reels
              </h2>
              <p className="text-text-muted text-sm">See us in action - follow our portfolio online</p>
            </div>
            <a 
              href="https://www.instagram.com/ranjitha_chirala_makeup_artist" 
              target="_blank" 
              rel="noopener noreferrer"
              className="mt-4 md:mt-0 flex items-center gap-2 border border-[#D4A373] text-[#D4A373] hover:bg-[#D4A373] hover:text-black transition-all px-4 py-2 rounded text-sm"
              onClick={() => {
                fetch('/api/analytics/track', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ event_type: 'instagram_click' })
                });
              }}
            >
              Follow on Instagram
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {Array.isArray(reels) && reels.map(reel => (
              <div 
                key={reel.id}
                className="bg-[#121214] border border-white/5 rounded-lg overflow-hidden flex flex-col group hover:border-[#D4A373] transition-all"
              >
                <div className="relative aspect-[9/16] bg-black overflow-hidden flex items-center justify-center">
                  <img 
                    src={reel.thumbnail_url || "/images/hero_bridal.png"} 
                    alt={reel.caption} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                  />
                  <a 
                    href={reel.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="absolute w-12 h-12 rounded-full bg-[#D4A373] text-black flex items-center justify-center shadow-lg transition-transform hover:scale-110"
                    onClick={() => {
                      fetch('/api/analytics/track', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ event_type: 'instagram_click' })
                      });
                    }}
                  >
                    <Play className="fill-black text-black ml-1 w-5 h-5" />
                  </a>
                </div>
                <div className="p-4 space-y-2 flex-grow flex flex-col justify-between">
                  <p className="text-xs text-text-main line-clamp-3">{reel.caption}</p>
                  <span className="text-[10px] text-text-muted block mt-2">Published: {reel.publish_date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Testimonials Section */}
      <section className="py-20 bg-[#121214] border-t border-white/5">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="section-title mb-12">
            <h2 className="font-serif text-[#D4A373] text-3xl md:text-4xl mb-4">Client Experiences</h2>
            <p className="text-text-muted text-sm">Hear from our beautiful clients</p>
          </div>

          <div className="h-[200px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {testimonials.length > 0 && (
                <motion.div 
                  key={testiIndex}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-4"
                >
                  <p className="font-serif text-lg md:text-xl text-text-main italic max-w-2xl mx-auto">
                    "{testimonials[testiIndex].quote}"
                  </p>
                  <div className="flex justify-center items-center gap-1 text-yellow-500">
                    <Star size={14} className="fill-yellow-500" />
                    <Star size={14} className="fill-yellow-500" />
                    <Star size={14} className="fill-yellow-500" />
                    <Star size={14} className="fill-yellow-500" />
                    <Star size={14} className="fill-yellow-500" />
                  </div>
                  <h5 className="font-medium text-[#D4A373] text-sm">
                    {testimonials[testiIndex].author} - <span className="text-text-muted text-xs font-normal">{testimonials[testiIndex].role}</span>
                  </h5>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Dots Indicator */}
          <div className="flex justify-center gap-2 mt-8">
            {testimonials.map((_, i) => (
              <button 
                key={i}
                onClick={() => setTestiIndex(i)}
                className={`w-2 h-2 rounded-full transition-all ${testiIndex === i ? 'bg-[#D4A373] w-4' : 'bg-white/10'}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQs Section */}
      <section className="py-20 bg-bg-dark border-t border-white/5">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="font-serif text-[#D4A373] text-3xl md:text-4xl mb-4">Frequently Asked Questions</h2>
            <p className="text-text-muted text-sm">Everything you need to know about our luxury services</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div 
                key={i}
                className="border-b border-white/5 pb-4 cursor-pointer"
                onClick={() => toggleFaq(i)}
              >
                <div className="flex items-center justify-between py-2 text-left">
                  <h4 className="font-medium text-[#f4f4f5] text-sm md:text-base">{faq.q}</h4>
                  {faqOpen[i] ? <ChevronUp size={16} className="text-[#D4A373]" /> : <ChevronDown size={16} className="text-text-muted" />}
                </div>
                {faqOpen[i] && (
                  <p className="text-xs md:text-sm text-text-muted mt-2 leading-relaxed text-left">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Contact Booking Request Section */}
      <section id="contact" className="contact py-20 bg-[#121214] border-t border-white/5">
        <div className="max-w-xl mx-auto px-6 text-center">
          <div className="mb-10">
            <h2 className="font-serif text-[#D4A373] text-3xl md:text-4xl mb-4">Book Your Appointment</h2>
            <p className="text-text-muted text-sm">
              Fill out the request form below or call us directly at{' '}
              <a 
                href={`tel:${settings.contact_phone}`} 
                className="text-[#D4A373] underline"
                onClick={() => {
                  fetch('/api/analytics/track', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ event_type: 'call_click' })
                  });
                }}
              >
                {settings.contact_phone}
              </a>
            </p>
          </div>

          {!formSuccess ? (
            <form onSubmit={handleContactSubmit} className="space-y-4 text-left">
              <input 
                name="name" 
                type="text" 
                placeholder="Your Name" 
                required 
                value={name} 
                onChange={e => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-3 text-sm text-white focus:border-[#D4A373] outline-none"
              />
              <input 
                name="email" 
                type="email" 
                placeholder="Email Address" 
                required
                value={email} 
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-3 text-sm text-white focus:border-[#D4A373] outline-none"
              />
              <input 
                name="phone" 
                type="tel" 
                placeholder="Phone Number" 
                required 
                value={phone} 
                onChange={e => setPhone(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-3 text-sm text-white focus:border-[#D4A373] outline-none"
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-text-muted mb-1 block">Preferred Date</label>
                  <input 
                    name="date" 
                    type="date" 
                    required 
                    min={new Date().toISOString().split('T')[0]}
                    value={date} 
                    onChange={e => setDate(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded p-3 text-sm text-white focus:border-[#D4A373] outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-text-muted mb-1 block">Preferred Time</label>
                  <select
                    value={time}
                    onChange={e => setTime(e.target.value)}
                    className="w-full bg-[#121214] border border-white/10 rounded p-3 text-sm text-white focus:border-[#D4A373] outline-none"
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

              <div>
                <label className="text-xs text-text-muted mb-1 block">Service Required</label>
                <select 
                  value={serviceSelect} 
                  onChange={e => setServiceSelect(e.target.value)}
                  className="w-full bg-[#121214] border border-white/10 rounded p-3 text-sm text-white focus:border-[#D4A373] outline-none"
                >
                  {services.map(s => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                  {services.length === 0 && (
                    <>
                      <option value="Hair Styling">Hair Styling</option>
                      <option value="Facials & Skincare">Facials & Skincare</option>
                      <option value="Bridal Makeup">Bridal Makeup</option>
                      <option value="Manicure & Pedicure">Manicure & Pedicure</option>
                    </>
                  )}
                </select>
              </div>

              <textarea 
                name="message" 
                rows="4" 
                placeholder="Desired service details, saree preferences, or package specifications..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded p-3 text-sm text-white focus:border-[#D4A373] outline-none"
              ></textarea>
              
              <button 
                type="submit" 
                disabled={formLoading}
                className="w-full bg-[#D4A373] hover:bg-[#b88656] text-black font-bold py-3 rounded transition-colors text-sm"
              >
                {formLoading ? 'Requesting Appointment...' : 'Request Appointment'}
              </button>
            </form>
          ) : (
            <div className="bg-white/5 border border-[#D4A373]/20 p-8 rounded text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#D4A373]/10 flex items-center justify-center text-[#D4A373] text-xl mx-auto">
                ✓
              </div>
              <h4 className="font-serif text-[#D4A373] text-lg font-bold">Request Successfully Submitted!</h4>
              <p className="text-xs text-text-muted max-w-md mx-auto">
                Thank you for choosing Varshini Beauty Parlour. We have sent a notification details to our admin desk. We will reach back to confirm your session details.
              </p>
              <button 
                onClick={() => setFormSuccess(false)}
                className="bg-white/10 hover:bg-white/20 border border-white/10 text-white px-4 py-1.5 rounded text-xs transition-colors"
              >
                Book Another Appointment
              </button>
            </div>
          )}

          <div className="mt-12 text-xs text-text-muted">
            Help us grow! Leave us a 5-star{' '}
            <a 
              href={settings.google_reviews_link} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-[#D4A373] font-semibold underline"
              onClick={() => {
                fetch('/api/analytics/track', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ event_type: 'google_click' })
                });
              }}
            >
              Google Review ⭐⭐⭐⭐⭐
            </a>
          </div>
        </div>
      </section>

      {/* 9. Google Map Section */}
      {settings.google_maps_iframe && (
        <section className="h-[350px] relative w-full border-t border-white/5">
          <iframe 
            src={settings.google_maps_iframe}
            className="w-full h-full border-0 grayscale invert opacity-70"
            allowFullScreen="" 
            loading="lazy" 
            referrerPolicy="no-referrer-when-downgrade"
            title="Varshini Beauty Parlour Chirala Location Map"
          ></iframe>
          <div className="absolute bottom-4 left-4 bg-[#121214] border border-white/10 px-4 py-3 rounded shadow-lg text-left hidden md:block">
            <h5 className="font-serif text-sm text-[#D4A373] font-bold flex items-center gap-1"><MapPin size={12} /> Chirala Salon Location</h5>
            <p className="text-[10px] text-text-muted mt-1">Chirala Main Road, AP, India</p>
            <a 
              href="https://maps.google.com/?q=Varshini+Beauty+Parlour+Chirala" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-[10px] text-[#D4A373] underline block mt-1"
            >
              Get Directions
            </a>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
