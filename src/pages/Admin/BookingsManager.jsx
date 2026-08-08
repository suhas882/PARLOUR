import React, { useEffect, useState } from 'react';
import { Trash2, Check, X, Clock, Loader } from 'lucide-react';

const BookingsManager = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch('/api/bookings/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (err) {
      console.error("Error loading bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/bookings/${id}/status`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));
      } else {
        alert("Failed to update status.");
      }
    } catch (err) {
      console.error(err);
      alert("A connection error occurred.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this booking record?")) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        setBookings(prev => prev.filter(b => b.id !== id));
      } else {
        alert("Failed to delete booking.");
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
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-[#D4A373] text-2xl font-bold">Appointment Bookings</h2>
        <p className="text-text-muted text-xs mt-1">Review requests, modify status details, and handle clients logs.</p>
      </div>

      <div className="bg-[#121214] border border-white/5 rounded-lg overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-[10px] text-text-muted uppercase tracking-wider border-b border-white/5">
                <th className="p-4 font-semibold">Client Name</th>
                <th className="p-4 font-semibold">Contact Info</th>
                <th className="p-4 font-semibold">Service</th>
                <th className="p-4 font-semibold">Date & Time</th>
                <th className="p-4 font-semibold">Notes</th>
                <th className="p-4 font-semibold text-center">Status</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-text-main">
              {bookings.map(b => (
                <tr key={b.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-medium">{b.name}</td>
                  <td className="p-4">
                    <div>{b.phone}</div>
                    <div className="text-[10px] text-text-muted">{b.email || 'No email'}</div>
                  </td>
                  <td className="p-4">{b.service}</td>
                  <td className="p-4">
                    <div>{b.date}</div>
                    <div className="text-[10px] text-text-muted">{b.time}</div>
                  </td>
                  <td className="p-4 max-w-[200px] truncate" title={b.notes}>{b.notes || <span className="text-text-muted/30 italic">None</span>}</td>
                  <td className="p-4">
                    <div className="flex justify-center">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-wider flex items-center gap-1 ${
                        b.status === 'confirmed' 
                          ? 'bg-green-500/10 text-green-400 border border-green-500/20' 
                          : b.status === 'cancelled'
                            ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                            : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                      }`}>
                        {b.status === 'confirmed' && <Check size={10} />}
                        {b.status === 'cancelled' && <X size={10} />}
                        {b.status === 'pending' && <Clock size={10} />}
                        {b.status}
                      </span>
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end items-center gap-2">
                      {b.status === 'pending' && (
                        <>
                          <button 
                            onClick={() => handleUpdateStatus(b.id, 'confirmed')}
                            className="p-1 rounded bg-green-500/10 hover:bg-green-500 text-green-400 hover:text-black transition-colors"
                            title="Confirm Booking"
                          >
                            <Check size={14} />
                          </button>
                          <button 
                            onClick={() => handleUpdateStatus(b.id, 'cancelled')}
                            className="p-1 rounded bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white transition-colors"
                            title="Cancel Booking"
                          >
                            <X size={14} />
                          </button>
                        </>
                      )}
                      <button 
                        onClick={() => handleDelete(b.id)}
                        className="p-1 rounded bg-white/5 hover:bg-red-600 text-text-muted hover:text-white transition-colors"
                        title="Delete record"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center p-8 text-text-muted italic">
                    No booking records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BookingsManager;
