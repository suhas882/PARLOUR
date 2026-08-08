import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { CalendarRange, Eye, Phone, Share2, Sparkles, HelpCircle, Check, Clock } from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/analytics/dashboard', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const stats = await res.json();
          setData(stats);
        }
      } catch (err) {
        console.error("Error loading dashboard metrics:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="animate-spin text-[#D4A373] text-xl">⏳ Loading Analytics...</div>
      </div>
    );
  }

  if (!data) return <div>Failed to load dashboard data.</div>;

  const { summary, popular_services, traffic_sources, monthly_bookings } = data;

  const cardItems = [
    { name: 'Total Bookings', val: summary.total_bookings, desc: `${summary.pending_bookings} pending approval`, icon: <CalendarRange className="text-[#D4A373]" /> },
    { name: 'Page Views', val: summary.page_views, desc: 'Total visitor views', icon: <Eye className="text-blue-400" /> },
    { name: 'WhatsApp & Call Clicks', val: summary.call_clicks + summary.instagram_clicks, desc: 'Direct actions click count', icon: <Phone className="text-green-500" /> },
    { name: 'Google Profile Clicks', val: summary.google_clicks, desc: 'Google Map review clicks', icon: <Share2 className="text-[#D4A373]" /> }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="font-serif text-[#D4A373] text-2xl md:text-3xl font-bold">Dashboard Summary</h2>
        <p className="text-text-muted text-xs mt-1">Real-time statistics on page traffic, customer bookings, and direct clicks.</p>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cardItems.map((item, idx) => (
          <div key={idx} className="bg-[#121214] border border-white/5 p-6 rounded-lg flex items-center justify-between shadow-md">
            <div className="space-y-1">
              <span className="text-[10px] text-text-muted uppercase tracking-wider block">{item.name}</span>
              <strong className="text-2xl text-white font-serif">{item.val}</strong>
              <span className="text-[10px] text-text-muted block mt-1">{item.desc}</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shadow-inner">
              {item.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Bookings Trend Chart */}
        <div className="lg:col-span-8 bg-[#121214] border border-white/5 p-6 rounded-lg space-y-4">
          <div>
            <h4 className="font-serif text-[#D4A373] text-sm font-semibold">Appointment Requests (Last 30 Days)</h4>
            <span className="text-[10px] text-text-muted">Daily volume trend of customer requests</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly_bookings.length > 0 ? monthly_bookings : [{date: 'No Data', count: 0}]}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4A373" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#D4A373" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" stroke="#a1a1aa" fontSize={9} />
                <YAxis stroke="#a1a1aa" fontSize={9} />
                <Tooltip contentStyle={{ backgroundColor: '#1c1c1f', border: '1px solid rgba(255,255,255,0.1)', color: '#f4f4f5', fontSize: 11 }} />
                <Area type="monotone" dataKey="count" stroke="#D4A373" strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" name="Bookings" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Popular Services Chart */}
        <div className="lg:col-span-4 bg-[#121214] border border-white/5 p-6 rounded-lg space-y-4">
          <div>
            <h4 className="font-serif text-[#D4A373] text-sm font-semibold">Popular Services</h4>
            <span className="text-[10px] text-text-muted">Category rankings based on bookings</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={popular_services.slice(0, 5)}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="service" stroke="#a1a1aa" fontSize={8} />
                <YAxis stroke="#a1a1aa" fontSize={9} />
                <Tooltip contentStyle={{ backgroundColor: '#1c1c1f', border: '1px solid rgba(255,255,255,0.1)', color: '#f4f4f5', fontSize: 11 }} />
                <Bar dataKey="count" fill="#D4A373" radius={[4, 4, 0, 0]} name="Requests" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Traffic Sources list */}
      <div className="bg-[#121214] border border-white/5 p-6 rounded-lg">
        <h4 className="font-serif text-[#D4A373] text-sm font-semibold mb-4">Device Traffic & Referral Sources</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {traffic_sources.map((src, i) => (
            <div key={i} className="border-l-2 border-[#D4A373] pl-3 py-1">
              <span className="text-[10px] text-text-muted uppercase block">{src.source}</span>
              <strong className="text-lg text-white font-serif">{src.count}</strong>
              <span className="text-[10px] text-text-muted block">Visitors</span>
            </div>
          ))}
          {traffic_sources.length === 0 && (
            <div className="col-span-full text-xs text-text-muted">No referral logs loaded yet.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
