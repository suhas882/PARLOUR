import React, { useEffect, useState } from 'react';
import { useNavigate, Link, Outlet, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, CalendarRange, Image, Instagram, Settings, 
  BookOpen, Star, FileText, LogOut, ArrowLeft, Menu, X, Sparkles
} from 'lucide-react';

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/admin/login');
        return;
      }
      try {
        const res = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          setAuthenticated(true);
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('admin_user');
          navigate('/admin/login');
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        // Fallback for network issues: assume authenticated if token is locally stored
        setAuthenticated(true);
      }
    };
    checkAuth();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('admin_user');
    navigate('/');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={16} /> },
    { name: 'Bookings', path: '/admin/bookings', icon: <CalendarRange size={16} /> },
    { name: 'Gallery/Media', path: '/admin/media', icon: <Image size={16} /> },
    { name: 'Instagram', path: '/admin/instagram', icon: <Instagram size={16} /> },
    { name: 'Services', path: '/admin/services', icon: <Sparkles size={16} /> },
    { name: 'Testimonials', path: '/admin/testimonials', icon: <Star size={16} /> },
    { name: 'Blogs', path: '/admin/blogs', icon: <BookOpen size={16} /> },
    { name: 'Settings', path: '/admin/settings', icon: <Settings size={16} /> },
  ];

  if (!authenticated) return null;

  return (
    <div className="min-h-screen bg-bg-dark text-text-main flex font-sans text-left">
      {/* Sidebar - Desktop */}
      <aside className="w-64 bg-[#121214] border-r border-white/5 flex flex-col justify-between hidden md:flex shrink-0">
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-2 border-b border-white/5 pb-4">
            <div className="w-8 h-8 rounded-full bg-[#D4A373]/20 flex items-center justify-center text-[#D4A373]">
              ★
            </div>
            <div>
              <h1 className="font-serif text-[#D4A373] text-sm font-bold tracking-wide">Varshini Parlour</h1>
              <span className="text-[10px] text-text-muted">Administrator</span>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map(item => (
              <Link 
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2 rounded text-xs transition-colors ${
                  location.pathname === item.path 
                    ? 'bg-[#D4A373] text-black font-semibold' 
                    : 'text-text-muted hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="p-6 border-t border-white/5 space-y-3">
          <Link to="/" className="flex items-center gap-2 text-xs text-text-muted hover:text-white transition-colors">
            <ArrowLeft size={14} /> Back to Website
          </Link>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2 rounded text-xs text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <div className="md:hidden fixed top-0 left-0 w-full z-40 bg-[#121214] border-b border-white/5 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">★</span>
          <h1 className="font-serif text-[#D4A373] text-sm font-bold">Admin Console</h1>
        </div>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="text-text-muted hover:text-white">
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-35 bg-black/80 flex" onClick={() => setMobileOpen(false)}>
          <aside className="w-64 bg-[#121214] h-full p-6 flex flex-col justify-between pt-20" onClick={e => e.stopPropagation()}>
            <nav className="space-y-1">
              {navItems.map(item => (
                <Link 
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded text-xs transition-colors ${
                    location.pathname === item.path 
                      ? 'bg-[#D4A373] text-black font-semibold' 
                      : 'text-text-muted hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </Link>
              ))}
            </nav>
            <div className="border-t border-white/5 pt-4 space-y-3">
              <Link to="/" className="flex items-center gap-2 text-xs text-text-muted">
                <ArrowLeft size={14} /> Home Page
              </Link>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded text-xs text-red-400 hover:bg-red-500/10"
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 min-h-screen pt-20 md:pt-0 overflow-y-auto bg-bg-dark">
        <div className="p-6 md:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
