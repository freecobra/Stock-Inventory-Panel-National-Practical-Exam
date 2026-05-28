import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

/* ─── Stat Card ──────────────────────────────────────────────────── */
const CARD_THEME = {
    blue:   { bg: '#eff6ff', border: '#bfdbfe', icon: 'linear-gradient(135deg,#3b82f6,#6366f1)', text: '#1d4ed8' },
    green:  { bg: '#f0fdf4', border: '#bbf7d0', icon: 'linear-gradient(135deg,#10b981,#14b8a6)', text: '#065f46' },
    amber:  { bg: '#fffbeb', border: '#fde68a', icon: 'linear-gradient(135deg,#f59e0b,#ea580c)', text: '#92400e' },
    purple: { bg: '#f5f3ff', border: '#ddd6fe', icon: 'linear-gradient(135deg,#8b5cf6,#7c3aed)', text: '#4c1d95' },
};

function StatCard({ label, value, icon, color, to }) {
    const t = CARD_THEME[color];
    const inner = (
        <div
            className="flex items-center gap-4 p-5 rounded-2xl border transition-all hover:shadow-md hover:-translate-y-0.5 duration-200"
            style={{ background: t.bg, borderColor: t.border }}
        >
            <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-md"
                style={{ background: t.icon }}
            >
                <span className="text-white">{icon}</span>
            </div>
            <div className="min-w-0">
                <p className="text-2xl font-extrabold tracking-tight leading-none" style={{ color: t.text }}>{value}</p>
                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wide mt-1.5">{label}</p>
            </div>
        </div>
    );
    return to ? <Link to={to} className="block">{inner}</Link> : inner;
}

/* ─── Section card wrapper ───────────────────────────────────────── */
function Panel({ children, className = '' }) {
    return (
        <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden ${className}`}>
            {children}
        </div>
    );
}

function PanelHeader({ title, icon, iconBg, action }) {
    return (
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
                    {icon}
                </div>
                <h3 className="text-slate-800 font-bold text-sm">{title}</h3>
            </div>
            {action}
        </div>
    );
}

/* ─── Skeleton loader ────────────────────────────────────────────── */
function SkeletonCards() {
    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
                <div key={i} className="h-[88px] rounded-2xl skeleton" />
            ))}
        </div>
    );
}

/* ─── Dashboard ──────────────────────────────────────────────────── */
export default function Dashboard() {
    const [stats, setStats]       = useState(null);
    const [recentOut, setRecentOut] = useState([]);
    const [recentIn,  setRecentIn]  = useState([]);
    const [loading, setLoading]   = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [statsRes, soRes, siRes] = await Promise.all([
                    api.get('/dashboard/stats'),
                    api.get('/stockout'),
                    api.get('/reports/stockin'),
                ]);
                setStats(statsRes.data);
                setRecentOut(soRes.data.slice(0, 5));
                setRecentIn(siRes.data.slice(0, 5));
            } catch {
                setStats({ totalParts: 0, totalStockIn: 0, totalStockOut: 0, totalValue: 0, lowStock: 0 });
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const user = sessionStorage.getItem('sims_user') || 'Admin';
    const date = new Date().toLocaleDateString('en-RW', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });

    return (
        <div className="w-full space-y-5 page-in">

            {/* ── Welcome Banner ─────────────────────────────────── */}
            <div
                className="relative rounded-2xl overflow-hidden px-6 py-6 md:px-8 md:py-7"
                style={{ background: 'linear-gradient(135deg,#1e1b4b 0%,#312e81 55%,#4338ca 100%)' }}
            >
                {/* subtle radial shine */}
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ background: 'radial-gradient(ellipse at 85% 0%,rgba(129,140,248,.25),transparent 65%)' }}
                />
                <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-300 bg-indigo-500/10 border border-indigo-400/20 px-2.5 py-1 rounded-full mb-3">
                            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                            System Online
                        </div>
                        <h1 className="text-white text-xl md:text-2xl font-extrabold tracking-tight leading-tight">
                            Dashboard Overview
                        </h1>
                        <p className="text-indigo-300 text-sm mt-1">
                            SmartPark SIMS — Rubavu District Inventory
                        </p>
                    </div>
                    <div className="hidden sm:block text-right shrink-0">
                        <p className="text-indigo-300 text-xs">{date}</p>
                        <p className="text-white text-sm font-semibold mt-0.5">
                            Welcome, <span className="capitalize text-indigo-200">{user}</span> 👋
                        </p>
                    </div>
                </div>
            </div>

            {/* ── Stat Cards ─────────────────────────────────────── */}
            {loading ? <SkeletonCards /> : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                    <StatCard
                        label="Total Part Types" color="blue" to="/sparepart"
                        value={stats?.totalParts ?? 0}
                        icon={
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        }
                    />
                    <StatCard
                        label="Stock-In Operations" color="green" to="/stockin"
                        value={stats?.totalStockIn ?? 0}
                        icon={
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                                    d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                            </svg>
                        }
                    />
                    <StatCard
                        label="Stock-Out Operations" color="amber" to="/stockout"
                        value={stats?.totalStockOut ?? 0}
                        icon={
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                        }
                    />
                    <StatCard
                        label="Net Inventory Value" color="purple"
                        value={`${Number(stats?.totalValue ?? 0).toLocaleString()} RWF`}
                        icon={
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        }
                    />
                </div>
            )}

            {/* ── Low-Stock Alert ─────────────────────────────────── */}
            {!loading && stats?.lowStock > 0 && (
                <div
                    className="flex items-center gap-4 px-5 py-4 rounded-2xl border border-amber-200 fade-in"
                    style={{ background: 'linear-gradient(135deg,#fffbeb,#fef3c7)' }}
                >
                    <div className="w-9 h-9 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd"
                                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                clipRule="evenodd" />
                        </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-amber-900 font-bold text-sm">Low Inventory Alert</p>
                        <p className="text-amber-700 text-sm mt-0.5">
                            <strong>{stats.lowStock}</strong> part(s) below 5 units — restocking recommended.
                        </p>
                    </div>
                    <Link
                        to="/reports"
                        className="shrink-0 px-4 py-2 rounded-lg text-xs font-bold text-white transition-colors"
                        style={{ background: '#d97706' }}
                    >
                        Review →
                    </Link>
                </div>
            )}

            {/* ── Main Grid ───────────────────────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left — Recent Dispatches (2/3) */}
                <Panel className="lg:col-span-2">
                    <PanelHeader
                        title="Recent Dispatches"
                        iconBg="bg-amber-50 border border-amber-100"
                        icon={
                            <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                                    d="M5 10l7-7m0 0l7 7m-7-7v18" />
                            </svg>
                        }
                        action={
                            <Link to="/stockout"
                                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors">
                                View All →
                            </Link>
                        }
                    />
                    <div className="p-5">
                        {recentOut.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-10 gap-2 text-slate-400">
                                <svg className="w-8 h-8 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5" />
                                </svg>
                                <p className="text-sm font-medium">No recent dispatch activity</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {recentOut.map(r => (
                                    <div key={r.StockOutID}
                                        className="flex items-center gap-3 py-3 px-2 rounded-xl hover:bg-slate-50 transition-colors group">
                                        <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
                                            <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                    d="M5 10l7-7m0 0l7 7m-7-7v18" />
                                            </svg>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-slate-800 text-sm font-semibold truncate">{r.SparePartName}</p>
                                            <p className="text-slate-400 text-xs mt-0.5">{r.StockOutDate?.split('T')[0]}</p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <p className="text-slate-700 text-sm font-bold">-{r.StockOutQuantity} <span className="text-slate-400 font-normal text-xs">units</span></p>
                                            <p className="text-amber-600 text-xs font-semibold mt-0.5">{Number(r.StockOutTotalPrice).toLocaleString()} RWF</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </Panel>

                {/* Right column (1/3) */}
                <div className="flex flex-col gap-5">

                    {/* Quick Operations */}
                    <Panel className="">
                        <PanelHeader
                            title="Quick Operations"
                            iconBg="bg-indigo-50 border border-indigo-100"
                            icon={
                                <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                                        d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            }
                        />
                        <div className="p-5 space-y-2.5">
                            {[
                                { to: '/stockout', label: 'Dispatch Parts',       emoji: '📤' },
                                { to: '/stockin',  label: 'Receive Inventory',    emoji: '📥' },
                                { to: '/sparepart',label: 'Register Spare Part',  emoji: '🔧' },
                                { to: '/reports',  label: 'View Reports',         emoji: '📊' },
                            ].map(({ to, label, emoji }) => (
                                <Link key={to} to={to}
                                    className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all group">
                                    <span className="text-base">{emoji}</span>
                                    <span className="flex-1 text-slate-700 text-sm font-semibold group-hover:text-indigo-700 transition-colors">{label}</span>
                                    <svg className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                                    </svg>
                                </Link>
                            ))}
                        </div>
                    </Panel>

                    {/* Latest Inbounds */}
                    <Panel className="flex-1">
                        <PanelHeader
                            title="Latest Inbounds"
                            iconBg="bg-emerald-50 border border-emerald-100"
                            icon={
                                <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                                        d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                                </svg>
                            }
                        />
                        <div className="p-5">
                            {recentIn.length === 0 ? (
                                <div className="flex items-center justify-center py-8 text-slate-400">
                                    <p className="text-sm font-medium">No recent inbounds</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-slate-100">
                                    {recentIn.map(r => (
                                        <div key={r.StockInID}
                                            className="flex items-center gap-3 py-3 px-2 rounded-xl hover:bg-slate-50 transition-colors">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-slate-800 text-sm font-semibold truncate">{r.SparePartName}</p>
                                                <p className="text-slate-400 text-xs mt-0.5">{r.StockInDate?.split('T')[0]}</p>
                                            </div>
                                            <span className="shrink-0 text-emerald-700 font-bold text-xs bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
                                                +{r.StockInQuantity}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </Panel>
                </div>
            </div>
        </div>
    );
}
