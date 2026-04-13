import { useMemo } from 'react';
import { useInventoryStore } from '../store/inventoryStore';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend,
    RadarChart, PolarGrid, PolarAngleAxis, Radar,
} from 'recharts';
import { Download, TrendingUp, AlertTriangle, Package, Tag } from 'lucide-react';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];

const tooltipStyle = {
    contentStyle: {
        backgroundColor: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '10px',
        color: '#f8fafc',
        fontSize: '13px',
    },
};

export default function ReportsPage() {
    const { items } = useInventoryStore();

    // ── Data derivations ───────────────────────────────────────────────────────
    const totalValue = useMemo(() =>
        items.reduce((sum, i) => sum + i.price * i.quantity, 0), [items]);

    const totalQty = useMemo(() =>
        items.reduce((sum, i) => sum + i.quantity, 0), [items]);

    const lowStockCount = useMemo(() =>
        items.filter((i) => i.quantity <= i.lowStockThreshold).length, [items]);

    // 1. Value by category (bar chart)
    const valueByCategory = useMemo(() => {
        const map: Record<string, number> = {};
        items.forEach((i) => { map[i.category] = (map[i.category] || 0) + i.price * i.quantity; });
        return Object.entries(map)
            .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }))
            .sort((a, b) => b.value - a.value);
    }, [items]);

    // 2. Stock health (donut)
    const stockHealth = useMemo(() => [
        { name: 'Healthy', value: items.length - lowStockCount },
        { name: 'Low Stock', value: lowStockCount },
    ], [items, lowStockCount]);

    // 3. Quantity vs Threshold (grouped bar, top 8 by qty)
    const qtyVsThreshold = useMemo(() =>
        [...items]
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 8)
            .map((i) => ({
                name: i.name.length > 12 ? i.name.slice(0, 12) + '…' : i.name,
                quantity: i.quantity,
                threshold: i.lowStockThreshold,
            })), [items]);

    // 4. Items per category (pie)
    const itemsPerCategory = useMemo(() => {
        const map: Record<string, number> = {};
        items.forEach((i) => { map[i.category] = (map[i.category] || 0) + 1; });
        return Object.entries(map).map(([name, value]) => ({ name, value }));
    }, [items]);

    // ── CSV Export ─────────────────────────────────────────────────────────────
    const handleExportCSV = () => {
        const headers = ['ID', 'Name', 'SKU', 'Category', 'Quantity', 'Unit', 'Price', 'Total Value', 'Supplier', 'Location'];
        const rows = items.map((item) => [
            item.id,
            `"${item.name.replace(/"/g, '""')}"`,
            item.sku,
            item.category,
            item.quantity,
            item.unit,
            item.price.toFixed(2),
            (item.price * item.quantity).toFixed(2),
            `"${(item.supplier || '').replace(/"/g, '""')}"`,
            `"${(item.location || '').replace(/"/g, '""')}"`,
        ]);
        const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `inventory_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const emptyState = items.length === 0;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Reports & Analytics</h1>
                    <p className="text-slate-600 dark:text-slate-300 mt-1">Insights into your inventory performance</p>
                </div>
                <button
                    onClick={handleExportCSV}
                    className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors shadow-lg shadow-emerald-600/20"
                >
                    <Download size={20} />
                    Export CSV
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Total Asset Value', value: `$${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: TrendingUp, color: 'blue' },
                    { label: 'Unique SKUs', value: items.length, icon: Package, color: 'purple' },
                    { label: 'Total Units', value: totalQty.toLocaleString(), icon: Tag, color: 'emerald' },
                    { label: 'Low Stock Alerts', value: lowStockCount, icon: AlertTriangle, color: 'amber' },
                ].map(({ label, value, icon: Icon, color }) => (
                    <div key={label} className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                        <div className={`inline-flex p-2.5 bg-${color}-100 dark:bg-${color}-900/30 text-${color}-600 dark:text-${color}-400 rounded-lg mb-3`}>
                            <Icon size={20} />
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{label}</p>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">{value}</h3>
                    </div>
                ))}
            </div>

            {emptyState ? (
                <div className="bg-white dark:bg-slate-800 p-16 rounded-xl border border-slate-200 dark:border-slate-700 text-center text-slate-500 dark:text-slate-400">
                    <Package size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="font-medium">Add inventory items to see analytics charts</p>
                </div>
            ) : (
                <>
                    {/* Row 1: Value by Category + Stock Health */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-5">Inventory Value by Category</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={valueByCategory} margin={{ top: 0, right: 10, left: 0, bottom: 10 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f020" vertical={false} />
                                        <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" />
                                        <YAxis stroke="#64748b" tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
                                        <Tooltip {...tooltipStyle} formatter={(v) => [`$${(v as number).toLocaleString()}`, 'Value']} />

                                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                                            {valueByCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-5">Stock Health</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={stockHealth} cx="50%" cy="42%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                                            <Cell fill="#22c55e" />
                                            <Cell fill="#ef4444" />
                                        </Pie>
                                        <Tooltip {...tooltipStyle} />
                                        <Legend iconType="circle" iconSize={9} formatter={(v) => <span className="text-xs text-slate-500 dark:text-slate-400">{v}</span>} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Row 2: Qty vs Threshold + Category Count Radar */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-5">Quantity vs. Low Stock Threshold <span className="text-xs font-normal text-slate-400">(top 8 items)</span></h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={qtyVsThreshold} margin={{ top: 0, right: 10, left: 0, bottom: 10 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f020" vertical={false} />
                                        <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10 }} angle={-15} textAnchor="end" />
                                        <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                                        <Tooltip {...tooltipStyle} />
                                        <Legend iconType="circle" iconSize={9} formatter={(v) => <span className="text-xs text-slate-500 dark:text-slate-400">{v === 'quantity' ? 'Current Qty' : 'Min Threshold'}</span>} />
                                        <Bar dataKey="quantity" name="quantity" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="threshold" name="threshold" fill="#f59e0b" radius={[4, 4, 0, 0]} fillOpacity={0.7} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-5">Items per Category</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={itemsPerCategory}>
                                        <PolarGrid stroke="#334155" />
                                        <PolarAngleAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                                        <Radar name="Items" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.35} />
                                        <Tooltip {...tooltipStyle} />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Row 3: Category breakdown pie */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-5">Category Breakdown (by count)</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={itemsPerCategory} cx="50%" cy="45%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`} labelLine={false}>
                                            {itemsPerCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                        </Pie>
                                        <Tooltip {...tooltipStyle} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Top items by value table */}
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Top Items by Value</h3>
                            <div className="space-y-3">
                                {[...items]
                                    .sort((a, b) => b.price * b.quantity - a.price * a.quantity)
                                    .slice(0, 5)
                                    .map((item, i) => {
                                        const val = item.price * item.quantity;
                                        const pct = totalValue > 0 ? (val / totalValue) * 100 : 0;
                                        return (
                                            <div key={item.id}>
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="text-slate-700 dark:text-slate-300 font-medium truncate max-w-[60%]">{item.name}</span>
                                                    <span className="text-slate-900 dark:text-white font-bold">${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                                </div>
                                                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5">
                                                    <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: COLORS[i % COLORS.length] }} />
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
