import { useState, useEffect } from 'react';
import api from '../api/axios';

const inputCls = "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all";
const labelCls = "block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2";

export default function StockIn() {
    const [form, setForm] = useState({ SparePartID: '', StockInQuantity: '', StockInDate: '' });
    const [spareParts, setSpareParts] = useState([]);
    const [history, setHistory] = useState([]);
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    const loadData = async () => {
        try {
            const [partsRes, histRes] = await Promise.all([
                api.get('/reports/spareparts'),
                api.get('/reports/stockin')
            ]);
            setSpareParts(partsRes.data);
            setHistory(histRes.data);
        } catch {
            console.error('Could not load data');
        }
    };

    useEffect(() => { loadData(); }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setMessage(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);
        try {
            const res = await api.post('/stockin', form);
            setMessage({ type: 'success', text: res.data.message });
            setForm({ SparePartID: '', StockInQuantity: '', StockInDate: '' });
            await loadData();
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to record stock in.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-5xl mx-auto space-y-6 page-in">

            {/* Header */}
            <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/25">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                </div>
                <div>
                    <h2 className="text-slate-900 text-xl font-extrabold tracking-tight">Record Stock In</h2>
                    <p className="text-slate-500 text-sm mt-1">Log received spare parts into the inventory system.</p>
                </div>
            </div>

            {/* Form Card */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 md:p-8">
                <div className="flex items-center gap-2 mb-6">
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                        <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                        </svg>
                    </div>
                    <h3 className="text-slate-800 font-bold text-sm">New Stock Entry</h3>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className={labelCls}>Select Spare Part <span className="text-red-500 normal-case tracking-normal">*</span></label>
                        <select
                            name="SparePartID" value={form.SparePartID} onChange={handleChange} required
                            className={inputCls}
                        >
                            <option value="">— Select Spare Part —</option>
                            {spareParts.map(p => (
                                <option key={p.SparePartID} value={p.SparePartID}>
                                    {p.Name} ({p.Category}) — Current Stock: {p.Quantity}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className={labelCls}>Quantity Received <span className="text-red-500 normal-case tracking-normal">*</span></label>
                            <input
                                type="number" name="StockInQuantity" value={form.StockInQuantity} onChange={handleChange} required min="1"
                                placeholder="e.g., 20"
                                className={inputCls}
                            />
                        </div>
                        <div>
                            <label className={labelCls}>Date Received <span className="text-red-500 normal-case tracking-normal">*</span></label>
                            <input
                                type="date" name="StockInDate" value={form.StockInDate} onChange={handleChange} required
                                className={inputCls}
                            />
                        </div>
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
                        style={{ background: 'linear-gradient(135deg, #10b981, #14b8a6)' }}
                    >
                        {loading ? (
                            <>
                                <svg className="w-4 h-4 spinner" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Recording...
                            </>
                        ) : '+ Record Stock'}
                    </button>
                </form>
            </div>

            {/* History Table */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <div>
                        <h3 className="text-slate-900 font-bold text-sm">Stock-In History</h3>
                        <p className="text-slate-400 text-xs font-medium mt-0.5">{history.length} operations recorded</p>
                    </div>
                    <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1.5 rounded-full">
                        {history.length} entries
                    </span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead>
                            <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-widest font-bold border-b border-slate-200">
                                <th className="px-6 py-3.5">#</th>
                                <th className="px-6 py-3.5">Part Name</th>
                                <th className="px-6 py-3.5">Category</th>
                                <th className="px-6 py-3.5 text-right">Qty Received</th>
                                <th className="px-6 py-3.5 text-center">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {history.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-14 text-center text-slate-400 text-sm font-medium">No records found.</td>
                                </tr>
                            ) : (
                                history.map((r, i) => (
                                    <tr key={r.StockInID} className="bg-white hover:bg-slate-50/70 transition-colors group">
                                        <td className="px-6 py-4 text-slate-400 font-semibold text-xs">{i + 1}</td>
                                        <td className="px-6 py-4 text-slate-900 font-bold">{r.SparePartName}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-2.5 py-1 rounded-lg font-semibold bg-slate-100 text-slate-600 text-xs border border-slate-200 group-hover:border-slate-300 transition-colors">{r.Category}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="text-emerald-700 font-bold bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-100 text-xs">+{r.StockInQuantity}</span>
                                        </td>
                                        <td className="px-6 py-4 text-center text-slate-500 font-medium">{r.StockInDate?.split('T')[0]}</td>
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
