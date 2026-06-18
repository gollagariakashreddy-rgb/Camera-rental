import React, { useState } from "react";
import { Camera, ShieldCheck, Mail, Lock, User as UserIcon, Keyboard } from "lucide-react";
import { api } from "../api";

interface AuthPageProps {
  mode: 'login' | 'register';
  onSuccess: (user: any) => void;
  onNavigateMode: (m: 'login' | 'register') => void;
}

export default function AuthPage({ mode, onSuccess, onNavigateMode }: AuthPageProps) {
  const [email, setEmail] = useState("customer@sddigitals.com");
  const [password, setPassword] = useState("sddigitals123");
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [role, setRole] = useState<'customer' | 'admin'>('customer');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleShortcut = (preset: 'cust' | 'adm') => {
    if (preset === 'cust') {
      setEmail("customer@sddigitals.com");
      setPassword("sddigitals123");
      setRole('customer');
    } else {
      setEmail("admin@sddigitals.com");
      setPassword("sddigitals123");
      setRole('admin');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      if (mode === 'login') {
        const data = await api.login(email, password);
        onSuccess(data.user);
      } else {
        const data = await api.register({
          email,
          password,
          name,
          mobile,
          address,
          role
        });
        onSuccess(data.user);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Operation failed, please check inputs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Background decoration blur */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-650/10 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 space-y-4">
        
        {/* SD Digitals Brand Banner */}
        <div className="flex items-center gap-2 justify-center select-none">
          <div className="bg-blue-600 rounded-xl p-2.5 text-white shadow-lg shadow-blue-500/25 animate-pulse">
            <Camera className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white leading-none tracking-tight">SD DIGITALS</h1>
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold block mt-1">Rental Terminal Portal</span>
          </div>
        </div>

        <h2 className="text-center text-2xl font-black tracking-tight text-white leading-tight">
          {mode === 'login' ? 'Sign in to Rental Station' : 'Create Customer Record'}
        </h2>
        <p className="text-center text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
          Log in instantly! Type <strong className="text-blue-400">any random username or email</strong> and password to enter the portal.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 animate-in zoom-in-95 duration-200">
        <div className="bg-slate-900/40 border border-white/10 backdrop-blur-xl py-8 px-6 shadow-2xl rounded-3xl space-y-6">
          
          <form className="space-y-4" onSubmit={handleSubmit}>
            
            {errorMsg && (
              <div className="bg-red-500/15 border border-red-500/30 rounded-xl p-3.5 flex items-start gap-2 text-red-300 text-xs">
                <ShieldCheck className="h-4.5 w-4.5 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {mode === 'register' && (
              <>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Full Name</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="e.g. Vijay Kumar"
                      className="w-full bg-slate-950/50 border border-white/5 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-650 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Mobile</label>
                    <input
                      type="text"
                      required
                      value={mobile}
                      onChange={e => setMobile(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="w-full bg-slate-950/50 border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-650 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">System Role</label>
                    <select
                      value={role}
                      onChange={e => setRole(e.target.value as any)}
                      className="w-full bg-slate-950/50 border border-white/5 rounded-xl px-2 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500 cursor-pointer font-semibold"
                    >
                      <option value="customer" className="bg-slate-950 text-white">Customer</option>
                      <option value="admin" className="bg-slate-950 text-white">Admin / Agent</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Physical Address</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="Provide full studio or residential address..."
                    className="w-full bg-slate-950/50 border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-650 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-semibold"
                  />
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Email Address / Username</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="e.g. vijay or customer@sddigitals.com"
                  className="w-full bg-slate-950/50 border border-white/5 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-650 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-semibold"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Password Sec</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-950/50 border border-white/5 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-650 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white font-mono font-bold py-3.5 px-4 rounded-full text-xs transition-all shadow-lg shadow-blue-600/20 tracking-widest uppercase cursor-pointer"
            >
              {loading ? "Verifying Keys..." : mode === 'login' ? 'Secured Sign In' : 'Approve Registry & Sign Up'}
            </button>

          </form>

          {/* Quick preset credentials matching simulated seeds */}
          <div className="bg-slate-950/60 rounded-2xl p-3.5 border border-white/5 space-y-2 text-xs">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block mb-1 font-mono">🔥 Quick Testing preset Credentials</span>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => handleShortcut('cust')}
                className="bg-white/5 border border-white/5 hover:bg-white/10 text-[10px] font-mono font-bold p-2 rounded-xl text-slate-300 transition-all block text-center cursor-pointer"
              >
                📝 Customer Preset
              </button>
              <button 
                onClick={() => handleShortcut('adm')}
                className="bg-blue-500/10 border border-blue-500/10 hover:bg-blue-500/20 text-[10px] font-mono font-bold p-2 rounded-xl text-blue-300 transition-all block text-center cursor-pointer"
              >
                🔐 Admin Preset
              </button>
            </div>
            <p className="text-[9px] text-slate-500 leading-normal text-center pt-1 font-medium font-sans">Auto-prefills login boxes with credentials seeded in JSON simulator.</p>
          </div>

          {/* Router switch text */}
          <div className="text-center">
            {mode === 'login' ? (
              <p className="text-xs text-slate-400">
                Are you a new customer?{" "}
                <button 
                  onClick={() => onNavigateMode('register')}
                  className="text-blue-400 hover:text-blue-350 hover:underline font-bold bg-transparent cursor-pointer transition-colors"
                >
                  Create standard record
                </button>
              </p>
            ) : (
              <p className="text-xs text-slate-400">
                Already registered with us?{" "}
                <button 
                  onClick={() => onNavigateMode('login')}
                  className="text-blue-400 hover:text-blue-350 hover:underline font-bold bg-transparent cursor-pointer transition-colors"
                >
                  Secured portal login
                </button>
              </p>
            )}
          </div>

        </div>
      </div>

    </div>
  );
}
