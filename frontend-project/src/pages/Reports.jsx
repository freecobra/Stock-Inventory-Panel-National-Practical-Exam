import { useState, useEffect } from 'react';
import api from '../api/axios';

/* ── Tab Button ──────────────────────────────────────────────────── */
function TabButton({ active, onClick, icon, label, count }) {
    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wide transition-all ${active
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                : 'bg-white border border-slate-200 text-slate-500 hover:text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                }`}
        >
            <span className={active ? 'text-indigo-200' : 'text-slate-400'}>{icon}</span>
            {label}
            {count != null && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500 border border-slate-200'}`}>
                    {count}
                </span>
            )}
        </button>
    );
}

/* ── Summary Stat Card ───────────────────────────────────────────── */
function StatCard({ label, value, color, icon }) {
    const styles = {
        blue:   { card: 'stat-blue border-blue-200',     icon: 'from-blue-500 to-indigo-600',   text: 'text-blue-700' },
        green:  { card: 'stat-green border-emerald-200',  icon: 'from-emerald-500 to-teal-600',  text: 'text-emerald-700' },
        orange: { card: 'stat-amber border-amber-200',    icon: 'from-amber-500 to-orange-600',  text: 'text-amber-700' },
        purple: { card: 'stat-purple border-violet-200',  icon: 'from-violet-500 to-purple-600', text: 'text-violet-700' },
    };
    const s = styles[color];
    return (
        <div className={`rounded-2xl border p-5 card-hover ${s.card}`}>
            <div className={`mb-4 w-11 h-11 rounded-xl bg-gradient-to-br ${s.icon} flex items-center justify-center shadow-md`}>
                <span className="text-white">{icon}</span>
            </div>
            <p className={`text-3xl font-extrabold tracking-tight tabular-nums ${s.text}`}>{value}</p>
            <p className="text-slate-500 text-xs font-bold mt-1.5 uppercase tracking-wider">{label}</p>
        </div>
    );
}

/* ── Mini Stock Bar ──────────────────────────────────────────────── */
function MiniBar({ value, max }) {
    const pct = max > 0 ? Math.min(Math.round((value / max) * 100), 100) : 0;
    const barColor = value === 0 ? 'bg-red-500' : value < 5 ? 'bg-amber-500' : 'bg-indigo-500';
    return (
        <div className="flex items-center gap-3">
            <div className="flex-1 h-2 bg-slate-100 border border-slate-200 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${pct}%` }} />
            </div>
            <span className="text-xs font-bold text-slate-700 w-6 text-right tabular-nums">{value}</span>
        </div>
    );
}

/* ── Shared table head cell ──────────────────────────────────────── */
const Th = ({ children, right, center }) => (
    <th className={`px-6 py-3.5 ${right ? 'text-right' : center ? 'text-center' : ''}`}>
        {children}
    </th>
);

/* ── Category pill ───────────────────────────────────────────────── */
const CatPill = ({ label }) => (
    <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold group-hover:border-slate-300 transition-colors">
        {label}
    </span>
);

/* ── Health badge ────────────────────────────────────────────────── */
const HealthBadge = ({ stock }) => {
    const s = stock === 0
        ? 'bg-red-50 text-red-700 border-red-200'
        : stock < 5
            ? 'bg-amber-50 text-amber-700 border-amber-200'
            : 'bg-emerald-50 text-emerald-700 border-emerald-200';
    const label = stock === 0 ? 'Out of Stock' : stock < 5 ? 'Low Stock' : 'Optimal';
    return <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${s}`}>{label}</span>;
};

/* ── Main Component ──────────────────────────────────────────────── */
export default function Reports() {
    const [activeTab, setActiveTab] = useState('status');
    const [data, setData] = useState({ status: [], spareparts: [], stockin: [], stockout: [] });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAll = async () => {
            try {
                const [s, sp, si, so] = await Promise.all([
                    api.get('/reports/status'),
                    api.get('/reports/spareparts'),
                    api.get('/reports/stockin'),
                    api.get('/reports/stockout'),
                ]);
                setData({ status: s.data, spareparts: sp.data, stockin: si.data, stockout: so.data });
            } catch {
                console.error('Failed to load report data');
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-5">
                <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center">
                    <svg className="w-7 h-7 text-indigo-500 spinner" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                </div>
                <div className="text-center">
                    <p className="text-slate-700 font-bold text-sm">Gathering report data...</p>
                    <p className="text-slate-400 text-xs mt-1">Please wait a moment</p>
                </div>
            </div>
        );
    }

    const { status, spareparts, stockin, stockout } = data;
    const totalStockValue = status.reduce((sum, s) => sum + parseFloat(s.TotalPrice || 0), 0);
    const maxQty = Math.max(...status.map(s => s.CurrentStock), 1);

    const theadCls = "bg-slate-50 text-slate-400 text-xs uppercase tracking-widest font-bold border-b border-slate-200";
    const rowCls = "bg-white hover:bg-slate-50/70 transition-colors group";

    return (
        <div className="w-full max-w-7xl mx-auto space-y-6 page-in">

            {/* Header */}
            <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-lg shadow-violet-500/25">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                            d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
                <div>
                    <h2 className="text-slate-900 text-xl font-extrabold tracking-tight">Reports &amp; Overview</h2>
                    <p className="text-slate-500 text-sm mt-1">Comprehensive analytics and inventory activity overview.</p>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    label="Spare Part Types" value={spareparts.length} color="blue"
                    icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
                />
                <StatCard
                    label="Stock-In Records" value={stockin.length} color="green"
                    icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>}
                />
                <StatCard
                    label="Stock-Out Records" value={stockout.length} color="orange"
                    icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>}
                />
                <StatCard
                    label="Total Stock Value" value={`${Number(totalStockValue).toLocaleString()} RWF`} color="purple"
                    icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                />
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
                <TabButton active={activeTab === 'status'} onClick={() => setActiveTab('status')} label="Stock Status" count={status.length}
                    icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>} />
                <TabButton active={activeTab === 'spareparts'} onClick={() => setActiveTab('spareparts')} label="Spare Parts" count={spareparts.length}
                    icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>} />
                <TabButton active={activeTab === 'stockin'} onClick={() => setActiveTab('stockin')} label="Stock In" count={stockin.length}
                    icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>} />
                <TabButton active={activeTab === 'stockout'} onClick={() => setActiveTab('stockout')} label="Stock Out" count={stockout.length}
                    icon={<svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>} />
            </div>

            {/* Tab content */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden scale-in">

                {/* STOCK STATUS */}
                {activeTab === 'status' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead>
                                <tr className={theadCls}>
                                    <Th>Part Name</Th>
                                    <Th>Category</Th>
                                    <Th right>Available</Th>
                                    <Th>Stock Bar</Th>
                                    <Th right>Inventory Value</Th>
                                    <Th center>Health</Th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {status.length === 0 ? (
                                    <tr><td colSpan={6} className="px-6 py-14 text-center text-slate-400 text-sm">No data available.</td></tr>
                                ) : status.map(s => (
                                    <tr key={s.SparePartID} className={rowCls}>
                                        <td className="px-6 py-4 text-slate-900 font-bold">{s.Name}</td>
                                        <td className="px-6 py-4"><CatPill label={s.Category} /></td>
                                        <td className="px-6 py-4 text-right font-extrabold text-slate-900 tabular-nums">{s.CurrentStock}</td>
                                        <td className="px-6 py-4 w-44"><MiniBar value={s.CurrentStock} max={maxQty} /></td>
                                        <td className="px-6 py-4 text-right text-indigo-700 font-extrabold">{Number(s.TotalPrice).toLocaleString()} RWF</td>
                                        <td className="px-6 py-4 text-center"><HealthBadge stock={s.CurrentStock} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* SPARE PARTS */}
                {activeTab === 'spareparts' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead>
                                <tr className={theadCls}>
                                    <Th>#</Th>
                                    <Th>Name</Th>
                                    <Th>Category</Th>
                                    <Th right>Base Qty</Th>
                                    <Th right>Unit Price</Th>
                                    <Th right>Base Value</Th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {spareparts.length === 0 ? (
                                    <tr><td colSpan={6} className="px-6 py-14 text-center text-slate-400 text-sm">No data available.</td></tr>
                                ) : spareparts.map((p, i) => (
                                    <tr key={p.SparePartID} className={rowCls}>
                                        <td className="px-6 py-4 text-slate-400 font-semibold text-xs">{i + 1}</td>
                                        <td className="px-6 py-4 text-slate-900 font-bold">{p.Name}</td>
                                        <td className="px-6 py-4"><CatPill label={p.Category} /></td>
                                        <td className="px-6 py-4 text-right text-slate-900 font-bold tabular-nums">{p.Quantity}</td>
                                        <td className="px-6 py-4 text-right text-slate-500 font-medium">{Number(p.UnitPrice).toLocaleString()} RWF</td>
                                        <td className="px-6 py-4 text-right text-blue-700 font-extrabold">{Number(p.TotalPrice).toLocaleString()} RWF</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* STOCK IN */}
                {activeTab === 'stockin' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead>
                                <tr className={theadCls}>
                                    <Th>#</Th>
                                    <Th>Spare Part</Th>
                                    <Th>Category</Th>
                                    <Th right>Qty Received</Th>
                                    <Th center>Date</Th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {stockin.length === 0 ? (
                                    <tr><td colSpan={5} className="px-6 py-14 text-center text-slate-400 text-sm">No data available.</td></tr>
                                ) : stockin.map((s, i) => (
                                    <tr key={s.StockInID} className={rowCls}>
                                        <td className="px-6 py-4 text-slate-400 font-semibold text-xs">{i + 1}</td>
                                        <td className="px-6 py-4 text-slate-900 font-bold">{s.SparePartName}</td>
                                        <td className="px-6 py-4"><CatPill label={s.Category} /></td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 font-bold px-3 py-1 rounded-lg text-xs">
                                                +{s.StockInQuantity}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="text-slate-500 text-xs font-medium bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg">
                                                {s.StockInDate?.split('T')[0]}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* STOCK OUT */}
                {activeTab === 'stockout' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead>
                                <tr className={theadCls}>
                                    <Th>#</Th>
                                    <Th>Spare Part</Th>
                                    <Th>Category</Th>
                                    <Th right>Qty Dispatched</Th>
                                    <Th right>Dispatched Value</Th>
                                    <Th center>Date</Th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {stockout.length === 0 ? (
                                    <tr><td colSpan={6} className="px-6 py-14 text-center text-slate-400 text-sm">No data available.</td></tr>
                                ) : stockout.map((s, i) => (
                                    <tr key={s.StockOutID} className={rowCls}>
                                        <td className="px-6 py-4 text-slate-400 font-semibold text-xs">{i + 1}</td>
                                        <td className="px-6 py-4 text-slate-900 font-bold">{s.SparePartName}</td>
                                        <td className="px-6 py-4"><CatPill label={s.Category} /></td>
                                        <td className="px-6 py-4 text-right font-bold text-slate-800">
                                            <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg text-xs">-{s.StockOutQuantity}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right text-amber-700 font-extrabold">{Number(s.StockOutTotalPrice).toLocaleString()} RWF</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="text-slate-500 text-xs font-medium bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg">
                                                {s.StockOutDate?.split('T')[0]}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
