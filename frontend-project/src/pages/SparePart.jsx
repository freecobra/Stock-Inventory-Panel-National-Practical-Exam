import { useState, useEffect } from 'react';
import api from '../api/axios';

/* ── Shared field styles ────────────────────────────────────────── */
const inputCls = "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all";
const labelCls = "block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2";

export default function SparePart() {
    const [form, setForm] = useState({ Name: '', Category: '', Quantity: '', UnitPrice: '' });
    const [parts, setParts] = useState([]);
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');

    const totalPreview =
        form.Quantity && form.UnitPrice
            ? (parseFloat(form.Quantity) * parseFloat(form.UnitPrice)).toFixed(2)
            : '0.00';

    const loadParts = async () => {
        try {
            const res = await api.get('/reports/spareparts');
            setParts(res.data);
        } catch {
            console.error('Could not load spare parts');
        }
    };

    useEffect(() => { loadParts(); }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setMessage(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);
        try {
            const payload = {
                Name: form.Name.trim(),
                Category: form.Category,
                Quantity: Number(form.Quantity),
                UnitPrice: Number(form.UnitPrice)
            };
            const res = await api.post('/spareparts', payload);
            setMessage({ type: 'success', text: res.data.message });
            setForm({ Name: '', Category: '', Quantity: '', UnitPrice: '' });
            await loadParts();
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to add spare part.' });
        } finally {
            setLoading(false);
        }
    };

    const filtered = parts.filter(p =>
        p.Name.toLowerCase().includes(search.toLowerCase()) ||
        p.Category.toLowerCase().includes(search.toLowerCase())
    );

    const statusStyle = (qty) => {
        if (qty === 0) return 'bg-red-50 text-red-700 border-red-200';
        if (qty < 5)   return 'bg-amber-50 text-amber-700 border-amber-200';
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    };

    return (
        <div className="w-full max-w-5xl mx-auto space-y-6 page-in">

            {/* Header */}
            <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/25">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                </div>
                <div>
                    <h2 className="text-slate-900 text-xl font-extrabold tracking-tight">Spare Parts Catalog</h2>
                    <p className="text-slate-500 text-sm mt-1">Register new parts and manage the current inventory catalog.</p>
                </div>
            </div>

            {/* Form Card */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 md:p-8">
                <div className="flex items-center gap-2 mb-6">
                    <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                        </svg>
                    </div>
                    <h3 className="text-slate-800 font-bold text-sm">Add New Spare Part</h3>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className={labelCls}>Spare Part Name <span className="text-red-500 normal-case tracking-normal">*</span></label>
                            <input
                                type="text" name="Name" value={form.Name} onChange={handleChange} required
                                placeholder="e.g., Ceramic Brake Pad"
                                className={inputCls}
                            />
                        </div>
                        <div>
                            <label className={labelCls}>Category <span className="text-red-500 normal-case tracking-normal">*</span></label>
                            <select
                                name="Category" value={form.Category} onChange={handleChange} required
                                className={inputCls}
                            >
                                <option value="">— Select Category —</option>
                                {['Engine', 'Body', 'Electrical', 'Brakes', 'Transmission', 'Suspension', 'Tyres', 'Other'].map(c => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className={labelCls}>Initial Quantity <span className="text-red-500 normal-case tracking-normal">*</span></label>
                            <input
                                type="number" name="Quantity" value={form.Quantity} onChange={handleChange} required min="1"
                                placeholder="e.g., 50"
                                className={inputCls}
                            />
                        </div>
                        <div>
                            <label className={labelCls}>Unit Price (RWF) <span className="text-red-500 normal-case tracking-normal">*</span></label>
                            <input
                                type="number" name="UnitPrice" value={form.UnitPrice} onChange={handleChange} required min="0" step="0.01"
                                placeholder="e.g., 15000"
                                className={inputCls}
                            />
                        </div>
                    </div>

                    {/* Value preview */}
                    <div className="flex justify-between items-center rounded-xl px-5 py-4 border border-indigo-100 stat-indigo">
                        <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 19h16a1 1 0 001-1V6a1 1 0 00-1-1H4a1 1 0 00-1 1v12a1 1 0 001 1z" />
                            </svg>
                            <span className="text-indigo-700 font-bold text-sm">Total Inventory Value Preview</span>
                        </div>
                        <span className="text-indigo-900 font-extrabold text-lg">RWF {Number(totalPreview).toLocaleString()}</span>
                    </div>

                    {message && (
                        <div className={`px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-3 border fade-in ${message.type === 'success'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-red-50 border-red-200 text-red-800'
                            }`}>
                            <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                {message.type === 'success'
                                    ? <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    : <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />}
                            </svg>
                            {message.text}
                        </div>
                    )}

                    <button
                        type="submit" disabled={loading}
                        className="w-full py-3.5 rounded-xl font-bold text-sm text-white transition-all flex items-center justify-center gap-2 disabled:opacity-60 shadow-md"
                        style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}
                    >
                        {loading ? (
                            <>
                                <svg className="w-4 h-4 spinner" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Registering...
                            </>
                        ) : '+ Register Spare Part'}
                    </button>
                </form>
            </div>

            {/* Table Card */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                    <div>
                        <h3 className="text-slate-900 font-bold text-sm">Registered Catalog</h3>
                        <p className="text-slate-400 text-xs font-medium mt-0.5">{parts.length} total parts</p>
                    </div>
                    <div className="relative w-full sm:w-64">
                        <svg className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text" value={search} onChange={e => setSearch(e.target.value)}
                            placeholder="Search catalog..."
                            className="text-sm pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 w-full focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all"
                        />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead>
                            <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-widest font-bold border-b border-slate-200">
                                <th className="px-6 py-3.5">#</th>
                                <th className="px-6 py-3.5">Name</th>
                                <th className="px-6 py-3.5">Category</th>
                                <th className="px-6 py-3.5 text-right">Qty</th>
                                <th className="px-6 py-3.5 text-right">Unit Price</th>
                                <th className="px-6 py-3.5 text-right">Total Value</th>
                                <th className="px-6 py-3.5 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-14 text-center text-slate-400 text-sm font-medium">
                                        No parts found matching your search.
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((p, idx) => (
                                    <tr key={p.SparePartID} className="bg-white hover:bg-slate-50/70 transition-colors group">
                                        <td className="px-6 py-4 text-slate-400 font-semibold text-xs">{idx + 1}</td>
                                        <td className="px-6 py-4 text-slate-900 font-bold">{p.Name}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-2.5 py-1 rounded-lg font-semibold bg-slate-100 text-slate-600 text-xs border border-slate-200 group-hover:border-slate-300 transition-colors">{p.Category}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right font-bold text-slate-900">{p.Quantity}</td>
                                        <td className="px-6 py-4 text-right text-slate-500 font-medium">{Number(p.UnitPrice).toLocaleString()} RWF</td>
                                        <td className="px-6 py-4 text-right text-indigo-700 font-bold">{Number(p.TotalPrice).toLocaleString()} RWF</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${statusStyle(p.Quantity)}`}>
                                                {p.Quantity === 0 ? 'Out of Stock' : p.Quantity < 5 ? 'Low Stock' : 'In Stock'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
