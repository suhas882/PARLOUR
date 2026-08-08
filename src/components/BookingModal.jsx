import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { X, Phone, MessageCircle, Instagram, Mail, Calendar, Sparkles } from 'lucide-react';
import { useApp } from '../AppContext';

const BookingModal = ({ isOpen, onClose, initialService = "" }) => {
  const { settings, services } = useApp();
  const [showForm, setShowForm] = useState(true);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(initialService);
  const [date, setDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');

  const [notes, setNotes] = useState('');

  // Time Slots
  const allSlots = [
    { value: '09:00', label: '9:00 AM' },
    { value: '10:00', label: '10:00 AM' },
    { value: '11:00', label: '11:00 AM' },
    { value: '12:00', label: '12:00 PM' },
    { value: '13:00', label: '1:00 PM' },
    { value: '14:00', label: '2:00 PM' },
    { value: '15:00', label: '3:00 PM' },
    { value: '16:00', label: '4:00 PM' },
    { value: '17:00', label: '5:00 PM' },
    { value: '18:00', label: '6:00 PM' },
    { value: '19:00', label: '7:00 PM' },
    { value: '20:00', label: '8:00 PM' }
  ];

  const [availableSlots, setAvailableSlots] = useState([]);

  useEffect(() => {
    if (initialService) {
      setService(initialService);
    }
  }, [initialService, isOpen]);

  // Update available slots based on date
  useEffect(() => {
    if (!date) {
      setAvailableSlots([]);
      return;
    }

    const selectedDate = new Date(date);
    const today = new Date();
    
    // Check if selected date is today
    const isToday = selectedDate.toDateString() === today.toDateString();
    
    if (isToday) {
      const curHour = today.getHours();
      const curMin = today.getMinutes();
      
      const filtered = allSlots.map(slot => {
        const [h, m] = slot.value.split(':').map(Number);
        const isPast = h < curHour || (h === curHour && m <= curMin);
        return { ...slot, disabled: isPast };
      });
      setAvailableSlots(filtered);
    } else {
      setAvailableSlots(allSlots.map(slot => ({ ...slot, disabled: false })));
    }
  }, [date]);

  // Reset form
  const handleClose = () => {
    setShowForm(false);
    setSuccess(false);
    setName('');
    setPhone('');
    setEmail('');
    setDate('');
    setSelectedTime('');
    setNotes('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTime) {
      alert("Please select a time slot.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/bookings/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email: email || null,
          service,
          date,
          time: selectedTime,
          notes
        })
      });

      if (res.ok) {
        setSuccess(true);
        // Trigger celebratory confetti
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
        
        // Track analytics
        fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event_type: 'booking_request' })
        });
      } else {
        const data = await res.json();
        alert(data.detail || "Failed to make booking. Please try again.");
      }
    } catch (err) {
      console.error(err);
      alert("A connection error occurred.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Min date string (local YYYY-MM-DD)
  const getMinDate = () => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  return (
    <div className="modal-backdrop open" onClick={handleClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header border-b border-white/5 pb-4">
          <div>
            <h3 className="modal-title font-serif text-[#D4A373] text-xl">Book with VARSHINI BEAUTY PARLOUR</h3>
            <p className="text-xs text-text-muted mt-1">Connect instantly or fill in an online request.</p>
          </div>
          <button className="modal-close text-text-muted hover:text-white" onClick={handleClose}>
            <X size={20} />
          </button>
        </div>

        {!success ? (
          <>
            <div className="modal-grid grid grid-cols-2 md:grid-cols-3 gap-3 my-6">
              <a className="book-option flex flex-col items-center p-4 rounded bg-white/5 border border-white/10 hover:border-[#D4A373] transition-all" href={`tel:${settings.contact_phone}`}>
                <div className="icon text-xl mb-2">📞</div>
                <strong className="text-sm">Call Now</strong>
                <span className="text-[10px] text-text-muted mt-1">Direct Voice Booking</span>
              </a>

              <a className="book-option flex flex-col items-center p-4 rounded bg-white/5 border border-white/10 hover:border-[#D4A373] transition-all" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${settings.whatsapp_phone}?text=Hi%20there!%20I%20would%20like%20to%20book%20an%20appointment.`}>
                <div className="icon text-xl mb-2">💬</div>
                <strong className="text-sm">WhatsApp</strong>
                <span className="text-[10px] text-text-muted mt-1">Quick Chat Support</span>
              </a>

              <a className="book-option flex flex-col items-center p-4 rounded bg-white/5 border border-white/10 hover:border-[#D4A373] transition-all" target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/ranjitha_chirala_makeup_artist">
                <div className="icon text-xl mb-2">📸</div>
                <strong className="text-sm">Instagram</strong>
                <span className="text-[10px] text-text-muted mt-1">DM Portfolio Page</span>
              </a>

              <a className="book-option flex flex-col items-center p-4 rounded bg-white/5 border border-white/10 hover:border-[#D4A373] transition-all" href={`mailto:majetiranjitha@gmail.com`}>
                <div className="icon text-xl mb-2">✉️</div>
                <strong className="text-sm">Email Us</strong>
                <span className="text-[10px] text-text-muted mt-1">Detailed Queries</span>
              </a>

              <div 
                className="book-option flex flex-col items-center p-4 rounded bg-white/5 border border-white/10 hover:border-[#D4A373] transition-all cursor-pointer"
                onClick={() => setShowForm(!showForm)}
              >
                <div className="icon text-xl mb-2">📝</div>
                <strong className="text-sm">{showForm ? 'Hide Form' : 'Request Form'}</strong>
                <span className="text-[10px] text-text-muted mt-1">Book Online Direct</span>
              </div>
            </div>

            {showForm && (
              <form onSubmit={handleSubmit} className="modal-form bg-[#121214] p-4 rounded border border-[#D4A373]/20 space-y-4 max-h-[350px] overflow-y-auto">
                <div>
                  <input 
                    type="text" 
                    placeholder="Your Name" 
                    required 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                    className="w-full bg-white/5 border border-white/10 focus:border-[#D4A373] rounded p-2 text-sm text-white outline-none"
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input 
                    type="tel" 
                    placeholder="Phone Number" 
                    required 
                    value={phone} 
                    onChange={e => setPhone(e.target.value)} 
                    className="w-full bg-white/5 border border-white/10 focus:border-[#D4A373] rounded p-2 text-sm text-white outline-none"
                  />
                  <input 
                    type="email" 
                    placeholder="Email Address" 
                    required
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                    className="w-full bg-white/5 border border-white/10 focus:border-[#D4A373] rounded p-2 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <select 
                    value={service} 
                    onChange={e => setService(e.target.value)} 
                    required
                    className="w-full bg-[#121214] border border-white/10 focus:border-[#D4A373] rounded p-2 text-sm text-white outline-none"
                  >
                    <option value="" disabled>Select Desired Service</option>
                    {services.map(s => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                    {services.length === 0 && (
                      <>
                        <option value="Hair Styling">Hair Styling</option>
                        <option value="Facials & Skincare">Facials & Skincare</option>
                        <option value="Bridal Makeup">Bridal Makeup</option>
                        <option value="Manicure & Pedicure">Manicure & Pedicure</option>
                        <option value="Spa Packages">Spa Packages</option>
                        <option value="Events">Events</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <input 
                    type="date" 
                    required 
                    min={getMinDate()}
                    value={date} 
                    onChange={e => setDate(e.target.value)} 
                    className="w-full bg-white/5 border border-white/10 focus:border-[#D4A373] rounded p-2 text-sm text-white outline-none"
                  />
                </div>

                {date && (
                  <div className="space-y-2">
                    <label className="text-xs text-[#D4A373] font-medium block">Select Available Time Slot:</label>
                    <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                      {availableSlots.map(slot => (
                        <button
                          key={slot.value}
                          type="button"
                          disabled={slot.disabled}
                          onClick={() => setSelectedTime(slot.value)}
                          className={`p-2 text-xs rounded border transition-all ${
                            selectedTime === slot.value
                              ? 'bg-[#D4A373] text-black border-[#D4A373]'
                              : slot.disabled
                                ? 'bg-white/5 text-text-muted/30 border-white/5 cursor-not-allowed'
                                : 'bg-white/5 text-white border-white/10 hover:border-[#D4A373]/50'
                          }`}
                        >
                          {slot.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <textarea 
                    rows="3" 
                    placeholder="Desired service, package details, or notes..."
                    value={notes} 
                    onChange={e => setNotes(e.target.value)} 
                    className="w-full bg-white/5 border border-white/10 focus:border-[#D4A373] rounded p-2 text-sm text-white outline-none"
                  ></textarea>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-[#D4A373] hover:bg-[#b88656] text-black font-semibold py-2 rounded text-sm transition-all"
                >
                  {loading ? 'Submitting Request...' : 'Submit Request'}
                </button>
              </form>
            )}
          </>
        ) : (
          <div className="text-center py-10 space-y-4">
            <div className="w-16 h-16 bg-[#D4A373]/20 rounded-full flex items-center justify-center mx-auto text-[#D4A373] text-3xl">
              ✨
            </div>
            <h4 className="font-serif text-[#D4A373] text-lg font-bold">Booking Request Received!</h4>
            <p className="text-sm text-text-muted max-w-sm mx-auto">
              Thank you, <strong>{name}</strong>! We have received your request for <strong>{service}</strong> on <strong>{date}</strong> at <strong>{selectedTime}</strong>. 
              Our team will review availability and contact you shortly.
            </p>
            <button 
              onClick={handleClose}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-6 py-2 rounded text-sm transition-all mt-4"
            >
              Close Window
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingModal;
