import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, ShieldAlert, KeyRound, ArrowLeft, CheckCircle } from 'lucide-react';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState(1); // 1 = Request OTP, 2 = Verify & Reset
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      if (res.ok) {
        setStep(2);
        setMessage("OTP has been sent to your email. (Note: in development mode, check your server console log if SMTP credentials are empty)");
      } else {
        const data = await res.json();
        setError(data.detail || "Verification failed. Check the entered email address.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to communicate with authentication services.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          otp,
          new_password: newPassword
        })
      });

      if (res.ok) {
        setStep(3);
        setMessage("Password updated successfully. You can now login with your new credentials.");
      } else {
        const data = await res.json();
        setError(data.detail || "Failed to reset password. Verify the OTP entered.");
      }
    } catch (err) {
      console.error(err);
      setError("Reset connection error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center px-6 font-sans">
      <div className="w-full max-w-md bg-[#121214] border border-white/5 p-8 rounded-xl shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <Link to="/admin/login" className="inline-flex items-center gap-1 text-xs text-[#D4A373] hover:text-white transition-colors mb-2">
            <ArrowLeft size={12} /> Back to Sign In
          </Link>
          <h2 className="font-serif text-[#D4A373] text-2xl font-bold">Account Recovery</h2>
          <p className="text-xs text-text-muted">Recover administrative panel password</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded text-xs flex items-center gap-2">
            <ShieldAlert size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {message && step !== 3 && (
          <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-3 rounded text-xs">
            <span>{message}</span>
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase tracking-wider block">Registered Email Address</label>
              <div className="relative">
                <span className="absolute left-3 top-3.5 text-text-muted">
                  <Mail size={14} />
                </span>
                <input 
                  type="email" 
                  required 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full bg-white/5 border border-white/10 rounded pl-9 pr-3 py-2.5 text-sm text-white focus:border-[#D4A373] outline-none"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#D4A373] hover:bg-[#b88656] text-black font-bold py-2.5 rounded text-xs transition-colors mt-2"
            >
              {loading ? 'Sending OTP...' : 'Send Verification OTP'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase tracking-wider block">Verification OTP (6-digits)</label>
              <div className="relative">
                <span className="absolute left-3 top-3.5 text-text-muted">
                  <KeyRound size={14} />
                </span>
                <input 
                  type="text" 
                  required 
                  maxLength={6}
                  value={otp}
                  onChange={e => setOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  className="w-full bg-white/5 border border-white/10 rounded pl-9 pr-3 py-2.5 text-sm text-white focus:border-[#D4A373] outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-text-muted uppercase tracking-wider block">New Password</label>
              <input 
                type="password" 
                required 
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full bg-white/5 border border-white/10 rounded p-2.5 text-sm text-white focus:border-[#D4A373] outline-none"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#D4A373] hover:bg-[#b88656] text-black font-bold py-2.5 rounded text-xs transition-colors mt-2"
            >
              {loading ? 'Resetting Password...' : 'Reset & Save Password'}
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="text-center py-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-green-500/10 text-green-400 flex items-center justify-center mx-auto">
              <CheckCircle size={28} />
            </div>
            <p className="text-xs text-text-muted">{message}</p>
            <button 
              onClick={() => navigate('/admin/login')}
              className="bg-[#D4A373] text-black font-bold px-6 py-2 rounded text-xs hover:bg-[#b88656] transition-colors"
            >
              Go to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
