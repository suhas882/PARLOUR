import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, User, ArrowLeft, AlertCircle } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('token', data.access_token);
        localStorage.setItem('admin_user', username);
        navigate('/admin/dashboard');
      } else {
        const data = await res.json();
        setError(data.detail || "Invalid login credentials.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to connect to authentication server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center px-6 font-sans">
      <div className="w-full max-w-md bg-[#121214] border border-white/5 p-8 rounded-xl shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-1 text-xs text-[#D4A373] hover:text-white transition-colors mb-2">
            <ArrowLeft size={12} /> Back to website
          </Link>
          <h2 className="font-serif text-[#D4A373] text-2xl font-bold">Admin Portal</h2>
          <p className="text-xs text-text-muted">Varshini Beauty Parlour Chirala Control Panel</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded text-xs flex items-center gap-2">
            <AlertCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] text-text-muted uppercase tracking-wider block">Username</label>
            <div className="relative">
              <span className="absolute left-3 top-3.5 text-text-muted">
                <User size={14} />
              </span>
              <input 
                type="text" 
                required 
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Enter admin username"
                className="w-full bg-white/5 border border-white/10 rounded pl-9 pr-3 py-2.5 text-sm text-white focus:border-[#D4A373] outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] text-text-muted uppercase tracking-wider block">Password</label>
              <Link to="/admin/forgot-password" className="text-[10px] text-[#D4A373] hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <span className="absolute left-3 top-3.5 text-text-muted">
                <Lock size={14} />
              </span>
              <input 
                type="password" 
                required 
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-white/5 border border-white/10 rounded pl-9 pr-3 py-2.5 text-sm text-white focus:border-[#D4A373] outline-none"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#D4A373] hover:bg-[#b88656] disabled:bg-[#D4A373]/50 text-black font-bold py-2.5 rounded text-xs transition-colors mt-2"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
