import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPass, setShowPass] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        setTimeout(() => {
            if (form.username === 'admin' && form.password === 'sims2025') {
                sessionStorage.setItem('sims_user', form.username);
                navigate('/dashboard');
            } else {
                setError('Invalid username or password. Please try again.');
                setLoading(false);
            }
        }, 700);
    };

    return (
        <div
            className="min-h-screen w-full flex"
            style={{ background: 'linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#0f172a 100%)' }}
        >
            {/* ── Left branding panel (desktop only) ── */}
            <div className="hidden lg:flex flex-col justify-between w-[520px] shrink-0 px-14 py-12 relative overflow-hidden">
                {/* decorative blobs */}
                <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full opacity-20"
                    style={{ background: 'radial-gradient(circle,#6366f1,transparent 70%)' }} />
                <div className="absolute bottom-20 right-0 w-56 h-56 rounded-full opacity-10"
                    style={{ background: 'radial-gradient(circle,#a78bfa,transparent 70%)' }} />

                {/* Brand logo */}
                <div className="flex items-center gap-3 relative z-10">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg"
                        style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-white font-bold text-base leading-none tracking-wide">SmartPark</p>
                        <p className="text-indigo-400 text-[10px] font-bold tracking-widest uppercase mt-0.5">SIMS Portal</p>
                    </div>
                </div>

                {/* Hero text */}
                <div className="relative z-10 space-y-5">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-full">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                        Rubavu District — Inventory System
                    </span>

                    <h1 className="text-4xl font-extrabold text-white leading-tight tracking-tight">
                        Spare Parts<br />
                        <span className="gradient-text">Inventory</span><br />
                        Management
                    </h1>

                    <p className="text-slate-400 text-[15px] leading-relaxed">
                        Centralized platform for tracking, managing and reporting all spare parts movements within SmartPark operations.
                    </p>

                    {/* Feature list */}
                    <ul className="space-y-2.5 pt-2">
                        {[
                            { icon: '📦', text: 'Real-time stock tracking' },
                            { icon: '📊', text: 'Inventory analytics & reports' },
                            { icon: '🔔', text: 'Low stock alerts' },
                            { icon: '🔄', text: 'Full stock in / out management' },
                        ].map(f => (
                            <li key={f.text} className="flex items-center gap-3 text-slate-400 text-sm">
                                <span className="text-base">{f.icon}</span>
                                {f.text}
                            </li>
                        ))}
                    </ul>
                </div>

                <p className="text-slate-600 text-xs relative z-10">
                    © 2025 SmartPark SIMS — Rubavu District
                </p>
            </div>

            {/* ── Right login panel ── */}
            <div className="flex-1 flex items-center justify-center px-6 py-12">
                <div className="w-full max-w-[420px]">

                    {/* Mobile logo */}
                    <div className="lg:hidden flex flex-col items-center gap-3 mb-8">
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-xl"
                            style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
                            </svg>
                        </div>
                        <div className="text-center">
                            <p className="text-white font-bold text-xl">SmartPark SIMS</p>
                            <p className="text-indigo-400 text-xs mt-0.5">Rubavu District Inventory</p>
                        </div>
                    </div>

                    {/* Card */}
                    <div
                        className="rounded-3xl p-8 shadow-2xl"
                        style={{
                            background: 'rgba(255,255,255,0.05)',
                            backdropFilter: 'blur(20px)',
                            WebkitBackdropFilter: 'blur(20px)',
                            border: '1px solid rgba(255,255,255,0.1)',
                        }}
                    >
                        {/* Card header */}
                        <div className="mb-7">
                            <h2 className="text-white text-2xl font-extrabold tracking-tight">Welcome back 👋</h2>
                            <p className="text-slate-400 text-sm mt-1.5">Sign in to access the SIMS dashboard</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">

                            {/* Username field */}
                            <div>
                                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                                    Username
                                </label>
                                <div className="relative">
                                    <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none"
                                        fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    <input
                                        type="text"
                                        name="username"
                                        value={form.username}
                                        onChange={handleChange}
                                        placeholder="Enter your username"
                                        required
                                        autoComplete="username"
                                        style={{
                                            background: 'rgba(255,255,255,0.05)',
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            color: '#fff',
                                        }}
                                        className="w-full pl-10 pr-4 py-3 rounded-xl text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
                                    />
                                </div>
                            </div>

                            {/* Password field */}
                            <div>
                                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none"
                                        fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                    <input
                                        type={showPass ? 'text' : 'password'}
                                        name="password"
                                        value={form.password}
                                        onChange={handleChange}
                                        placeholder="Enter your password"
                                        required
                                        autoComplete="current-password"
                                        style={{
                                            background: 'rgba(255,255,255,0.05)',
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            color: '#fff',
                                        }}
                                        className="w-full pl-10 pr-11 py-3 rounded-xl text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPass(!showPass)}
                                        tabIndex={-1}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-300 transition-colors"
                                    >
                                        {showPass ? (
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                            </svg>
                                        ) : (
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Error */}
                            {error && (
                                <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl fade-in"
                                    style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                                    <svg className="w-4 h-4 text-red-400 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd"
                                            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                                            clipRule="evenodd" />
                                    </svg>
                                    <p className="text-red-300 text-sm font-medium">{error}</p>
                                </div>
                            )}

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3.5 rounded-xl text-white font-bold text-sm transition-all flex items-center justify-center gap-2 mt-2 shadow-lg disabled:opacity-60"
                                style={{ background: loading ? 'rgba(99,102,241,0.5)' : 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}
                            >
                                {loading ? (
                                    <>
                                        <svg className="w-4 h-4 spinner" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                        </svg>
                                        Signing in...
                                    </>
                                ) : (
                                    <>Access Dashboard <span className="ml-1">→</span></>
                                )}
                            </button>
                        </form>

                        {/* Demo credentials hint */}
                        <div className="mt-5 pt-5" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                            <p className="text-center text-slate-500 text-xs">
                                Demo access: &nbsp;
                                <span className="text-slate-400 font-semibold">admin</span>
                                &nbsp;/&nbsp;
                                <span className="text-slate-400 font-semibold">sims2025</span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
