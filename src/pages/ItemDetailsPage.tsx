import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useInventoryStore } from '../store/inventoryStore';
import { ArrowLeft, Calendar, History, Trash2, Box, Layers, Clock, Plus, Minus, TrendingUp, TrendingDown } from 'lucide-react';
import { ImageUploader } from '../components/ImageUploader';
import { SupplierSelector } from '../components/SupplierSelector';
import { format } from 'date-fns';

export default function ItemDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { getItemById, updateItem, deleteItem, getAuditHistory } = useInventoryStore();
    const item = getItemById(id || '');

    const [activeTab, setActiveTab] = useState<'overview' | 'batch' | 'history'>('overview');

    if (!item) {
        return (
            <div className="text-center py-12">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Item Not Found</h2>
                <button
                    onClick={() => navigate('/inventory')}
                    className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    Back to Inventory
                </button>
            </div>
        );
    }

    const auditLogs = getAuditHistory(item.id);

    const handleUpdate = (field: string, value: any) => {
        updateItem(item.id, { [field]: value });
    };

    const handleDelete = () => {
        if (window.confirm('Are you sure you want to delete this item? This action cannot be undone.')) {
            deleteItem(item.id);
            navigate('/inventory');
        }
    };

    const [qtyDelta, setQtyDelta] = useState(0);
    const [qtyInput, setQtyInput] = useState('');
    const [qtyFeedback, setQtyFeedback] = useState<{ delta: number; direction: 'up' | 'down' } | null>(null);

    const applyDelta = (delta: number) => {
        if (delta === 0) return;
        const newQty = Math.max(0, item.quantity + delta);
        handleUpdate('quantity', newQty);
        setQtyFeedback({ delta, direction: delta > 0 ? 'up' : 'down' });
        setTimeout(() => setQtyFeedback(null), 1500);
        setQtyDelta(0);
    };

    const applyInput = () => {
        const val = parseInt(qtyInput, 10);
        if (!isNaN(val) && val >= 0) {
            const delta = val - item.quantity;
            handleUpdate('quantity', val);
            setQtyFeedback({ delta, direction: delta >= 0 ? 'up' : 'down' });
            setTimeout(() => setQtyFeedback(null), 1500);
        }
        setQtyInput('');
    };

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/inventory')}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                    <ArrowLeft size={24} className="text-slate-600 dark:text-slate-300" />
                </button>

                <div className="flex-1">
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{item.name}</h1>
                        <span className="px-2 py-1 text-sm bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded font-mono">
                            {item.sku}
                        </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">{item.category}</p>
                </div>

                <button
                    onClick={handleDelete}
                    className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                >
                    <Trash2 size={18} />
                    Delete
                </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-700">
                <button
                    onClick={() => setActiveTab('overview')}
                    className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'overview'
                        ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                        }`}
                >
                    Overview
                </button>
                <button
                    onClick={() => setActiveTab('batch')}
                    className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'batch'
                        ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                        }`}
                >
                    Batch & Expiry
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'history'
                        ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                        }`}
                >
                    History
                </button>
            </div>

            {/* Content */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Column (Image & Main Actions) */}
                <div className="md:col-span-1 space-y-6">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Item Image</h3>
                        <ImageUploader
                            currentImage={item.imageUrl}
                            onImageChange={(base64) => handleUpdate('imageUrl', base64)}
                        />
                    </div>

                    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Stock Status</h3>
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-slate-600 dark:text-slate-400">Current Stock</span>
                            <div className="flex items-center gap-2">
                                <span className={`text-2xl font-bold ${item.quantity <= item.lowStockThreshold ? 'text-amber-600' : 'text-slate-900 dark:text-white'}`}>
                                    {item.quantity}
                                </span>
                                <span className="text-sm font-normal text-slate-500">{item.unit}</span>
                                {/* Animated feedback badge */}
                                {qtyFeedback && (
                                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5 animate-in fade-in duration-200 ${qtyFeedback.direction === 'up'
                                        ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                                        : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                                        }`}>
                                        {qtyFeedback.direction === 'up' ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                                        {qtyFeedback.delta > 0 ? '+' : ''}{qtyFeedback.delta}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 mb-1">
                            <div
                                className={`h-2 rounded-full transition-all duration-500 ${item.quantity <= item.lowStockThreshold ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                style={{ width: `${Math.min((item.quantity / Math.max(item.lowStockThreshold * 3, 1)) * 100, 100)}%` }}
                            />
                        </div>
                        <p className="text-xs text-slate-500 text-right mb-5">Low stock at {item.lowStockThreshold} {item.unit}</p>

                        {/* Quick adjust */}
                        <div className="border-t border-slate-100 dark:border-slate-700 pt-4 space-y-3">
                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Quick Adjust</p>
                            {/* ± Stepper */}
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setQtyDelta(d => d - 1)}
                                    className="w-9 h-9 flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                                >
                                    <Minus size={16} />
                                </button>
                                <div className={`flex-1 text-center text-lg font-bold rounded-lg px-3 py-1 transition-colors ${qtyDelta > 0 ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20'
                                    : qtyDelta < 0 ? 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20'
                                        : 'text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900'
                                    }`}>
                                    {qtyDelta > 0 ? `+${qtyDelta}` : qtyDelta}
                                </div>
                                <button
                                    onClick={() => setQtyDelta(d => d + 1)}
                                    className="w-9 h-9 flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                                >
                                    <Plus size={16} />
                                </button>
                                <button
                                    onClick={() => applyDelta(qtyDelta)}
                                    disabled={qtyDelta === 0}
                                    className="px-3 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold rounded-lg transition-colors"
                                >
                                    Apply
                                </button>
                            </div>
                            {/* Set exact value */}
                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    min="0"
                                    value={qtyInput}
                                    onChange={(e) => setQtyInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && applyInput()}
                                    placeholder={`Set to exact value…`}
                                    className="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                                <button
                                    onClick={applyInput}
                                    className="px-3 py-2 border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-300 transition-colors"
                                >
                                    Set
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column (Tab Content) */}
                <div className="md:col-span-2">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 min-h-[400px]">
                        {activeTab === 'overview' && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Price</label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
                                            <input
                                                type="number"
                                                value={item.price}
                                                onChange={(e) => handleUpdate('price', parseFloat(e.target.value))}
                                                className="w-full pl-8 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Location</label>
                                        <input
                                            type="text"
                                            value={item.location || ''}
                                            onChange={(e) => handleUpdate('location', e.target.value)}
                                            placeholder="e.g. A-12"
                                            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                    </div>
                                </div>

                                <SupplierSelector
                                    currentSupplier={item.supplier}
                                    onSupplierChange={(val) => handleUpdate('supplier', val)}
                                />

                                <div>
                                    <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Description / Notes</label>
                                    <textarea
                                        rows={4}
                                        value={item.notes || ''}
                                        onChange={(e) => handleUpdate('notes', e.target.value)}
                                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                                        placeholder="Add detailed notes here..."
                                    />
                                </div>
                            </div>
                        )}

                        {activeTab === 'batch' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-800 dark:text-blue-300 mb-6">
                                    <Box size={24} />
                                    <div>
                                        <h4 className="font-bold">Batch Tracking</h4>
                                        <p className="text-sm">Manage lot numbers and expiration dates for compliance.</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Batch / Lot Number</label>
                                        <div className="relative">
                                            <Layers className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input
                                                type="text"
                                                value={item.batchNumber || ''}
                                                onChange={(e) => handleUpdate('batchNumber', e.target.value)}
                                                placeholder="e.g. LOT-2024-X"
                                                className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Expiry Date</label>
                                        <div className="relative">
                                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                            <input
                                                type="date"
                                                value={item.expiryDate ? item.expiryDate.split('T')[0] : ''}
                                                onChange={(e) => handleUpdate('expiryDate', e.target.value)}
                                                className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'history' && (
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg text-slate-600 dark:text-slate-400 mb-6">
                                    <History size={24} />
                                    <div>
                                        <h4 className="font-bold">Audit Log</h4>
                                        <p className="text-sm">Track all changes made to this item.</p>
                                    </div>
                                </div>

                                <div className="relative border-l-2 border-slate-200 dark:border-slate-700 ml-3 space-y-6">
                                    {auditLogs.length === 0 ? (
                                        <p className="text-slate-500 dark:text-slate-400 italic pl-6">No history available yet.</p>
                                    ) : (
                                        auditLogs.map((log) => (
                                            <div key={log.id} className="relative pl-6">
                                                <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-white dark:border-slate-800 ${log.action === 'created' ? 'bg-green-500' :
                                                    log.action === 'deleted' ? 'bg-red-500' : 'bg-blue-500'
                                                    }`}></div>

                                                <div className="flex items-center justify-between">
                                                    <p className="font-medium text-slate-900 dark:text-white flex items-center gap-2">
                                                        <span className="capitalize">{log.action}</span>
                                                        {log.field && <span className="text-slate-500 font-normal">({log.field})</span>}
                                                    </p>
                                                    <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                                        <Clock size={12} />
                                                        {item.createdAt && !isNaN(new Date(item.createdAt).getTime())
                                                            ? format(new Date(log.timestamp), 'MMM d, yyyy HH:mm')
                                                            : 'Invalid Date'}
                                                    </span>
                                                </div>

                                                <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                                    {log.action === 'updated' && log.oldValue !== undefined ? (
                                                        <div className="flex items-center gap-2">
                                                            <span className="line-through opacity-70">{String(log.oldValue)}</span>
                                                            <span>→</span>
                                                            <span className="font-medium text-slate-700 dark:text-slate-300">{String(log.newValue)}</span>
                                                        </div>
                                                    ) : (
                                                        <p>Item {log.action} by {log.user}</p>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
