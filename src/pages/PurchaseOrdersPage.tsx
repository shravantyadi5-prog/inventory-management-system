import React, { useState, useEffect, useMemo } from 'react';
import {
    Plus, ShoppingCart, Package, CheckCircle2, Clock, XCircle,
    ChevronDown, ChevronUp, Truck, Search, X, Trash2
} from 'lucide-react';
import { usePurchaseOrderStore } from '../store/purchaseOrderStore';
import { useInventoryStore } from '../store/inventoryStore';
import type { PurchaseOrder, POLineItem, POStatus } from '../types/purchaseOrder';
import { cn } from '../lib/utils';

// ── Helpers ────────────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<POStatus, { label: string; color: string; icon: React.ReactNode }> = {
    draft: { label: 'Draft', color: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300', icon: <Clock size={13} /> },
    ordered: { label: 'Ordered', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300', icon: <ShoppingCart size={13} /> },
    partial: { label: 'Partial', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300', icon: <Truck size={13} /> },
    received: { label: 'Received', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300', icon: <CheckCircle2 size={13} /> },
    cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300', icon: <XCircle size={13} /> },
};

function StatusBadge({ status }: { status: POStatus }) {
    const cfg = STATUS_CONFIG[status];
    return (
        <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold', cfg.color)}>
            {cfg.icon} {cfg.label}
        </span>
    );
}

function fmt(date?: string) {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function totalCost(items: POLineItem[]) {
    return items.reduce((s, li) => s + li.quantity * li.unitCost, 0);
}

// ── Create PO Modal ─────────────────────────────────────────────────────────────
interface CreatePOModalProps { onClose: () => void; }

const EMPTY_LINE = { name: '', sku: '', quantity: 1, unitCost: 0, unit: 'pieces', inventoryItemId: '' };

function CreatePOModal({ onClose }: CreatePOModalProps) {
    const { createOrder } = usePurchaseOrderStore();
    const { items: invItems } = useInventoryStore();
    const [supplierName, setSupplierName] = useState('');
    const [expectedDelivery, setExpectedDelivery] = useState('');
    const [notes, setNotes] = useState('');
    const [lines, setLines] = useState([{ ...EMPTY_LINE }]);

    const updateLine = (i: number, field: string, value: any) => {
        setLines((prev) => prev.map((l, idx) => idx === i ? { ...l, [field]: value } : l));
    };

    const selectInventoryItem = (lineIdx: number, itemId: string) => {
        const inv = invItems.find((i) => i.id === itemId);
        if (!inv) return;
        setLines((prev) => prev.map((l, idx) => idx === lineIdx ? {
            ...l, inventoryItemId: itemId, name: inv.name, sku: inv.sku, unit: inv.unit, unitCost: inv.price
        } : l));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!supplierName.trim() || lines.some((l) => !l.name.trim())) return;
        createOrder({
            supplierName: supplierName.trim(),
            lineItems: lines.map(({ inventoryItemId, ...l }) => ({
                ...l,
                quantity: Number(l.quantity),
                unitCost: Number(l.unitCost),
                inventoryItemId: inventoryItemId || undefined,
            })),
            notes: notes.trim() || undefined,
            expectedDelivery: expectedDelivery || undefined,
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 sm:p-4">
            <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-3xl max-h-[95vh] sm:max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
                            <ShoppingCart size={20} />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">New Purchase Order</h2>
                    </div>
                    <button type="button" onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                        <X size={20} className="text-slate-500" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-5 space-y-5">
                    {/* Supplier + Delivery */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Supplier Name *</label>
                            <input
                                required
                                value={supplierName}
                                onChange={(e) => setSupplierName(e.target.value)}
                                placeholder="e.g. PipeCo Ltd."
                                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Expected Delivery</label>
                            <input
                                type="date"
                                value={expectedDelivery}
                                onChange={(e) => setExpectedDelivery(e.target.value)}
                                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                            />
                        </div>
                    </div>

                    {/* Line Items */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Order Items</h3>
                            <button
                                type="button"
                                onClick={() => setLines((p) => [...p, { ...EMPTY_LINE }])}
                                className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 font-semibold hover:text-blue-700 transition-colors"
                            >
                                <Plus size={14} /> Add Line
                            </button>
                        </div>
                        <div className="space-y-3">
                            {lines.map((line, i) => (
                                <div key={i} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                                    <div className="flex items-center gap-2">
                                        <select
                                            value={line.inventoryItemId}
                                            onChange={(e) => e.target.value ? selectInventoryItem(i, e.target.value) : updateLine(i, 'inventoryItemId', '')}
                                            className="flex-1 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        >
                                            <option value="">— Pick from inventory (optional) —</option>
                                            {invItems.map((item) => (
                                                <option key={item.id} value={item.id}>{item.name} ({item.sku})</option>
                                            ))}
                                        </select>
                                        {lines.length > 1 && (
                                            <button type="button" onClick={() => setLines((p) => p.filter((_, idx) => idx !== i))} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors flex-shrink-0">
                                                <Trash2 size={15} />
                                            </button>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                        <div className="col-span-2 sm:col-span-2">
                                            <input
                                                required
                                                placeholder="Item name *"
                                                value={line.name}
                                                onChange={(e) => updateLine(i, 'name', e.target.value)}
                                                className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                            />
                                        </div>
                                        <input
                                            placeholder="SKU"
                                            value={line.sku}
                                            onChange={(e) => updateLine(i, 'sku', e.target.value)}
                                            className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                        <input
                                            placeholder="Unit"
                                            value={line.unit}
                                            onChange={(e) => updateLine(i, 'unit', e.target.value)}
                                            className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        />
                                        <div className="flex items-center gap-1">
                                            <span className="text-xs text-slate-500">Qty</span>
                                            <input
                                                type="number" min="1"
                                                value={line.quantity}
                                                onChange={(e) => updateLine(i, 'quantity', e.target.value)}
                                                className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                            />
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <span className="text-xs text-slate-500">$/unit</span>
                                            <input
                                                type="number" min="0" step="0.01"
                                                value={line.unitCost}
                                                onChange={(e) => updateLine(i, 'unitCost', e.target.value)}
                                                className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                            />
                                        </div>
                                        <div className="flex items-center justify-end col-span-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                                            Subtotal: ${(Number(line.quantity) * Number(line.unitCost)).toFixed(2)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Notes */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Notes</label>
                        <textarea
                            rows={2}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Any special instructions..."
                            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm resize-none"
                        />
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between gap-3 p-5 border-t border-slate-200 dark:border-slate-700 flex-shrink-0">
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                        Total: ${lines.reduce((s, l) => s + Number(l.quantity) * Number(l.unitCost), 0).toFixed(2)}
                    </p>
                    <div className="flex gap-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                            Cancel
                        </button>
                        <button type="submit" className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-600/20 transition-all">
                            Create Draft PO
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}

// ── Receive Modal ─────────────────────────────────────────────────────────────
interface ReceiveModalProps { order: PurchaseOrder; onClose: () => void; }

function ReceiveModal({ order, onClose }: ReceiveModalProps) {
    const { receiveOrder } = usePurchaseOrderStore();
    const { updateItem } = useInventoryStore();
    const [received, setReceived] = useState<Record<string, number>>(() =>
        Object.fromEntries(order.lineItems.map((li) => [li.id, li.quantity - li.receivedQuantity]))
    );

    const handleReceive = () => {
        // Update inventory quantities for linked items
        order.lineItems.forEach((li) => {
            const qty = received[li.id] || 0;
            if (li.inventoryItemId && qty > 0) {
                const { items } = useInventoryStore.getState();
                const inv = items.find((i) => i.id === li.inventoryItemId);
                if (inv) updateItem(li.inventoryItemId, { quantity: inv.quantity + qty });
            }
        });
        receiveOrder(order.id, received);
        onClose();
    };

    const pending = order.lineItems.filter((li) => li.receivedQuantity < li.quantity);

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 sm:p-4">
            <div className="bg-white dark:bg-slate-900 rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg max-h-[95vh] sm:max-h-[90vh] flex flex-col">
                <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Truck size={20} className="text-emerald-500" /> Receive Goods — {order.poNumber}
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                        <X size={18} className="text-slate-500" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-3">
                    {pending.length === 0 && (
                        <p className="text-center text-slate-500 py-6">All items already received!</p>
                    )}
                    {order.lineItems.map((li) => {
                        const remaining = li.quantity - li.receivedQuantity;
                        return (
                            <div key={li.id} className="flex items-center gap-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-slate-900 dark:text-white text-sm truncate">{li.name}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Ordered: {li.quantity} · Received so far: {li.receivedQuantity} · Remaining: {remaining}
                                    </p>
                                    {li.inventoryItemId && (
                                        <p className="text-xs text-blue-500 mt-0.5">↳ Will update inventory</p>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    <span className="text-sm text-slate-500">Recv:</span>
                                    <input
                                        type="number" min="0" max={remaining}
                                        value={received[li.id] || 0}
                                        onChange={(e) => setReceived((p) => ({ ...p, [li.id]: Math.min(Number(e.target.value), remaining) }))}
                                        className="w-20 px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm font-semibold focus:ring-2 focus:ring-emerald-500 outline-none text-center"
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="flex justify-end gap-2 p-5 border-t border-slate-200 dark:border-slate-700 flex-shrink-0">
                    <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
                    <button
                        onClick={handleReceive}
                        disabled={Object.values(received).every((v) => !v)}
                        className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all"
                    >
                        Confirm Receipt
                    </button>
                </div>
            </div>
        </div>
    );
}

// ── PO Row / Card ─────────────────────────────────────────────────────────────
interface POCardProps {
    order: PurchaseOrder;
    onReceive: (order: PurchaseOrder) => void;
}

function POCard({ order, onReceive }: POCardProps) {
    const [expanded, setExpanded] = useState(false);
    const { markOrdered, cancelOrder, deleteOrder } = usePurchaseOrderStore();
    const cost = totalCost(order.lineItems);
    const received = order.lineItems.reduce((s, li) => s + li.receivedQuantity, 0);
    const ordered = order.lineItems.reduce((s, li) => s + li.quantity, 0);
    const progress = ordered > 0 ? (received / ordered) * 100 : 0;

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            {/* Top row */}
            <div className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                        <p className="font-bold text-slate-900 dark:text-white text-base font-mono">{order.poNumber}</p>
                        <StatusBadge status={order.status} />
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 truncate">{order.supplierName}</p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-slate-400">
                        <span>Created {fmt(order.createdAt)}</span>
                        {order.expectedDelivery && <span>Delivery {fmt(order.expectedDelivery)}</span>}
                    </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="text-right">
                        <p className="font-bold text-slate-900 dark:text-white">${cost.toFixed(2)}</p>
                        <p className="text-xs text-slate-400">{order.lineItems.length} item{order.lineItems.length !== 1 ? 's' : ''}</p>
                    </div>
                    {/* Actions */}
                    <div className="flex gap-1">
                        {order.status === 'draft' && (
                            <button
                                onClick={() => markOrdered(order.id)}
                                className="px-3 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
                                title="Mark as Ordered"
                            >
                                Order
                            </button>
                        )}
                        {(order.status === 'ordered' || order.status === 'partial') && (
                            <button
                                onClick={() => onReceive(order)}
                                className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors"
                            >
                                Receive
                            </button>
                        )}
                        {(order.status === 'draft' || order.status === 'ordered') && (
                            <button
                                onClick={() => { if (confirm('Cancel this PO?')) cancelOrder(order.id); }}
                                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                title="Cancel"
                            >
                                <XCircle size={16} />
                            </button>
                        )}
                        {(order.status === 'received' || order.status === 'cancelled') && (
                            <button
                                onClick={() => { if (confirm('Delete this PO?')) deleteOrder(order.id); }}
                                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                title="Delete"
                            >
                                <Trash2 size={16} />
                            </button>
                        )}
                        <button
                            onClick={() => setExpanded(!expanded)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                        >
                            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Progress bar for ordered/partial */}
            {(order.status === 'ordered' || order.status === 'partial') && (
                <div className="px-4 pb-3">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                        <span>Received {received} / {ordered} units</span>
                        <span>{Math.round(progress)}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
                    </div>
                </div>
            )}

            {/* Expanded: line items */}
            {expanded && (
                <div className="border-t border-slate-100 dark:border-slate-700 px-4 py-3">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-xs text-slate-500 uppercase">
                                <th className="text-left pb-2 font-semibold">Item</th>
                                <th className="text-right pb-2 font-semibold">Qty</th>
                                <th className="text-right pb-2 font-semibold">Rcvd</th>
                                <th className="text-right pb-2 font-semibold">Unit $</th>
                                <th className="text-right pb-2 font-semibold">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                            {order.lineItems.map((li) => (
                                <tr key={li.id}>
                                    <td className="py-2">
                                        <p className="font-medium text-slate-900 dark:text-white">{li.name}</p>
                                        {li.sku && <p className="text-xs text-slate-400 font-mono">{li.sku}</p>}
                                    </td>
                                    <td className="py-2 text-right text-slate-700 dark:text-slate-300">{li.quantity} {li.unit}</td>
                                    <td className={cn('py-2 text-right font-medium',
                                        li.receivedQuantity >= li.quantity ? 'text-emerald-600 dark:text-emerald-400' :
                                            li.receivedQuantity > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'
                                    )}>
                                        {li.receivedQuantity}
                                    </td>
                                    <td className="py-2 text-right text-slate-500">${li.unitCost.toFixed(2)}</td>
                                    <td className="py-2 text-right font-semibold text-slate-900 dark:text-white">${(li.quantity * li.unitCost).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr className="border-t border-slate-200 dark:border-slate-700">
                                <td colSpan={4} className="pt-2 text-sm font-bold text-slate-700 dark:text-slate-300">Total</td>
                                <td className="pt-2 text-right font-bold text-slate-900 dark:text-white">${cost.toFixed(2)}</td>
                            </tr>
                        </tfoot>
                    </table>
                    {order.notes && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                            📝 {order.notes}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function PurchaseOrdersPage() {
    const { orders, _sync } = usePurchaseOrderStore();
    const [showCreate, setShowCreate] = useState(false);
    const [receivingOrder, setReceivingOrder] = useState<PurchaseOrder | null>(null);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState<POStatus | 'all'>('all');

    useEffect(() => { _sync(); }, []);

    const filtered = useMemo(() => {
        let result = orders;
        if (filterStatus !== 'all') result = result.filter((o) => o.status === filterStatus);
        if (search.trim()) {
            const q = search.toLowerCase();
            result = result.filter((o) =>
                o.poNumber.toLowerCase().includes(q) ||
                o.supplierName.toLowerCase().includes(q) ||
                o.lineItems.some((li) => li.name.toLowerCase().includes(q))
            );
        }
        return result;
    }, [orders, filterStatus, search]);

    // Summary stats
    const stats = useMemo(() => ({
        total: orders.length,
        pending: orders.filter((o) => o.status === 'draft' || o.status === 'ordered' || o.status === 'partial').length,
        value: orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + totalCost(o.lineItems), 0),
        received: orders.filter((o) => o.status === 'received').length,
    }), [orders]);

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Purchase Orders</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Create and track orders from suppliers</p>
                </div>
                <button
                    onClick={() => setShowCreate(true)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 transition-all text-sm self-start sm:self-auto"
                >
                    <Plus size={18} /> New PO
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                    { label: 'Total POs', value: stats.total, color: 'text-slate-900 dark:text-white', icon: <ShoppingCart size={18} className="text-blue-500" /> },
                    { label: 'Open', value: stats.pending, color: 'text-amber-600 dark:text-amber-400', icon: <Clock size={18} className="text-amber-500" /> },
                    { label: 'Received', value: stats.received, color: 'text-emerald-600 dark:text-emerald-400', icon: <CheckCircle2 size={18} className="text-emerald-500" /> },
                    { label: 'Total Value', value: `$${stats.value.toLocaleString('en-US', { maximumFractionDigits: 0 })}`, color: 'text-slate-900 dark:text-white', icon: <Package size={18} className="text-purple-500" /> },
                ].map(({ label, value, color, icon }) => (
                    <div key={label} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3 sm:p-4">
                        <div className="flex items-center gap-2 mb-1.5">{icon}<p className="text-xs text-slate-500 dark:text-slate-400">{label}</p></div>
                        <p className={cn('text-xl sm:text-2xl font-bold', color)}>{value}</p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by PO number, supplier, or item..."
                        className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as any)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                    <option value="all">All Statuses</option>
                    {(Object.keys(STATUS_CONFIG) as POStatus[]).map((s) => (
                        <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
                    ))}
                </select>
            </div>

            {/* PO List */}
            <div className="space-y-3">
                {filtered.length === 0 ? (
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-12 text-center">
                        <ShoppingCart size={44} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                        <p className="font-semibold text-slate-500 dark:text-slate-400">
                            {orders.length === 0 ? 'No purchase orders yet' : 'No matching orders'}
                        </p>
                        {orders.length === 0 && (
                            <button
                                onClick={() => setShowCreate(true)}
                                className="mt-4 px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-xl transition-all"
                            >
                                Create your first PO
                            </button>
                        )}
                    </div>
                ) : (
                    filtered.map((order) => (
                        <POCard key={order.id} order={order} onReceive={setReceivingOrder} />
                    ))
                )}
            </div>

            {/* Modals */}
            {showCreate && <CreatePOModal onClose={() => setShowCreate(false)} />}
            {receivingOrder && <ReceiveModal order={receivingOrder} onClose={() => setReceivingOrder(null)} />}
        </div>
    );
}
