import { useState, useEffect } from 'react';
import api from '../api/axios';

const emptyForm = { SparePartID: '', StockOutQuantity: '', StockOutUnitPrice: '', StockOutDate: '' };

const inputCls = "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all";
const labelCls = "block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2";

export default function StockOut() {
    const [form, setForm] = useState(emptyForm);
    const [spareParts, setSpareParts] = useState([]);
    const [records, setRecords] = useState([]);
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const totalPreview =
        form.StockOutQuantity && form.StockOutUnitPrice
            ? (parseFloat(form.StockOutQuantity) * parseFloat(form.StockOutUnitPrice)).toFixed(2)
            : '0.00';

    const loadData = async () => {
        try {
            const [partsRes, recordsRes] = await Promise.all([
                api.get('/reports/spareparts'),
                api.get('/stockout'),
            ]);
            setSpareParts(partsRes.data);
            setRecords(recordsRes.data);
        } catch {
            console.error('Error loading data');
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
            if (editingId) {
                const res = await api.put(`/stockout/${editingId}`, form);
                setMessage({ type: 'success', text: res.data.message });
            } else {
                const res = await api.post('/stockout', form);
                setMessage({ type: 'success', text: res.data.message });
            }
            setForm(emptyForm);
            setEditingId(null);
            await loadData();
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Operation failed.' });
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (rec) => {
        setEditingId(rec.StockOutID);
        setForm({
            SparePartID: rec.SparePartID,
            StockOutQuantity: rec.StockOutQuantity,
            StockOutUnitPrice: rec.StockOutUnitPrice,
            StockOutDate: rec.StockOutDate?.split('T')[0],
        });
        setMessage(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this stock-out record?')) return;
        try {
            const res = await api.delete(`/stockout/${id}`);
            setMessage({ type: 'success', text: res.data.message });
            await loadData();
        } catch {
            setMessage({ type: 'error', text: 'Failed to delete record.' });
        }
    };

    const handleCancel = () => {
        setEditingId(null);
        setForm(emptyForm);
        setMessage(null);
    };

    return (
        <div className="w-full max-w-5xl mx-auto space-y-6 page-in">

            {/* Header */}
            <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/25">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                </div>
                <div>
                    <h2 className="text-slate-900 text-xl font-extrabold tracking-tight">Stock Out Management</h2>
                    <p className="text-slate-500 text-sm mt-1">Record and manage parts dispatched from inventory.</p>
                </div>
            </div>

            {/* Form Card */}
            <div className={`bg-white border rounded-2xl shadow-sm p-6 md:p-8 transition-all ${editingId ? 'border-amber-300 ring-2 ring-amber-400/25' : 'border-slate-200'}`}>
                {/* Edit mode banner */}
                {editingId && (
                    <div className="mb-5 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3">
                        <svg className="w-4 h-4 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        <p className="text-amber-800 text-sm font-semibold">Editing dispatch record — make changes below</p>
                    </div>
                )}

                <div className="flex items-center gap-2 mb-6">
                    <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center">
                        <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            {editingId
                                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />}
                        </svg>
                    </div>
                    <h3 className="text-slate-800 font-bold text-sm">
                        {editingId ? 'Edit Dispatch Record' : 'New Dispatch Entry'}
                    </h3>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className={labelCls}>Spare Part <span className="text-red-500 normal-case tracking-normal">*</span></label>
                        <select
                            name="SparePartID" value={form.SparePartID} onChange={handleChange} required
                            className={inputCls}
                        >
                            <option value="">— Select Spare Part —</option>
                            {spareParts.map(p => (
                                <option key={p.SparePartID} value={p.SparePartID}>
                                    {p.Name} ({p.Category}) — Available: {p.Quantity}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                        <div>
                            <label className={labelCls}>Quantity <span className="text-red-500 normal-case tracking-normal">*</span></label>
                            <input type="number" name="StockOutQuantity" value={form.StockOutQuantity}
                                onChange={handleChange} required min="1" placeholder="e.g., 5"
                                className={inputCls} />
                        </div>
                        <div>
                            <label className={labelCls}>Unit Price (RWF) <span className="text-red-500 normal-case tracking-normal">*</span></label>
                            <input type="number" name="StockOutUnitPrice" value={form.StockOutUnitPrice}
                                onChange={handleChange} required min="0" step="0.01" placeholder="e.g., 5000"
                                className={inputCls} />
                        </div>
                        <div>
                            <label className={labelCls}>Date <span className="text-red-500 normal-case tracking-normal">*</span></label>
                            <input type="date" name="StockOutDate" value={form.StockOutDate}
                                onChange={handleChange} required
                                className={inputCls} />
                        </div>
                    </div>

                    {/* Total preview */}
                    <div className="flex justify-between items-center rounded-xl px-5 py-4 border border-amber-100 stat-amber">
                        <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 19h16a1 1 0 001-1V6a1 1 0 00-1-1H4a1 1 0 00-1 1v12a1 1 0 001 1z" />
                            </svg>
                            <span className="text-amber-800 font-bold text-sm">Calculated Total Price</span>
                        </div>
                        <span className="text-amber-900 font-extrabold text-lg">RWF {Number(totalPreview).toLocaleString()}</span>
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

                    <div className="flex gap-3">
                        <button
                            type="submit" disabled={loading}
                            className="flex-1 py-3.5 rounded-xl font-bold text-sm text-white transition-all flex items-center justify-center gap-2 disabled:opacity-60 shadow-md"
                            style={{ background: editingId ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'linear-gradient(135deg, #f59e0b, #ea580c)' }}
                        >
                            {loading ? (
                                <>
                                    <svg className="w-4 h-4 spinner" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Saving...
                                </>
                            ) : editingId ? '✓ Update Record' : '+ Record Dispatch'}
                        </button>
                        {editingId && (
                            <button type="button" onClick={handleCancel}
                                className="px-6 py-3.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-semibold text-sm transition-all shadow-sm">
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Records Table */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <div>
                        <h3 className="text-slate-900 font-bold text-sm">Stock-Out Records</h3>
                        <p className="text-slate-400 text-xs font-medium mt-0.5">{records.length} operations recorded</p>
                    </div>
                    <span className="bg-amber-50 border border-amber-100 text-amber-700 text-xs font-bold px-3 py-1.5 rounded-full">
                        {records.length} entries
                    </span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead>
                            <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-widest font-bold border-b border-slate-200">
                                <th className="px-6 py-3.5">#</th>
                                <th className="px-6 py-3.5">Part Name</th>
                                <th className="px-6 py-3.5 text-right">Qty</th>
                                <th className="px-6 py-3.5 text-right">Unit Price</th>
                                <th className="px-6 py-3.5 text-right">Total Price</th>
                                <th className="px-6 py-3.5 text-center">Date</th>
                                <th className="px-6 py-3.5 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {records.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-14 text-center text-slate-400 text-sm font-medium">No records found.</td>
                                </tr>
                            ) : (
                                records.map((rec, i) => (
                                    <tr key={rec.StockOutID} className="bg-white hover:bg-slate-50/70 transition-colors group">
                                        <td className="px-6 py-4 text-slate-400 font-semibold text-xs">{i + 1}</td>
                                        <td className="px-6 py-4 text-slate-900 font-bold">{rec.SparePartName}</td>
                                        <td className="px-6 py-4 text-right font-bold text-slate-800">
                                            <span className="bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg text-xs">-{rec.StockOutQuantity}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right text-slate-500 font-medium">{Number(rec.StockOutUnitPrice).toLocaleString()} RWF</td>
                                        <td className="px-6 py-4 text-right text-amber-700 font-extrabold">{Number(rec.StockOutTotalPrice).toLocaleString()} RWF</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="text-slate-500 text-xs font-medium bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-lg">
                                                {rec.StockOutDate?.split('T')[0]}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => handleEdit(rec)}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-200"
                                                    title="Edit">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                    </svg>
                                                </button>
                                                <button onClick={() => handleDelete(rec.StockOutID)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-200"
                                                    title="Delete">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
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
