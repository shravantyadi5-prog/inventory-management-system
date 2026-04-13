import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInventoryStore } from '../store/inventoryStore';
import { useAuthStore } from '../store/authStore';
import {
    Package, AlertTriangle, TrendingUp, ArrowRight, Scan, BarChart3, Search,
} from 'lucide-react';
import { ForecastingWidget } from '../components/ForecastingWidget';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];

// Custom tooltip style shared across charts
const tooltipStyle = {
    contentStyle: {
        backgroundColor: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '10px',
        color: '#f8fafc',
        fontSize: '13px',
    },
};

export default function DashboardPage() {
    const navigate = useNavigate();
    const { items, getLowStockItems } = useInventoryStore();
    const user = useAuthStore((s) => s.user);

    const lowStockItems = getLowStockItems();
    const totalValue = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // ── Chart data ─────────────────────────────────────────────────────────────
    // 1. Stock value by category (bar chart)
    const valueByCategory = useMemo(() => {
        const map: Record<string, number> = {};
        items.forEach((item) => {
            map[item.category] = (map[item.category] || 0) + item.price * item.quantity;
        });
        return Object.entries(map)
            .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 6);
    }, [items]);

    // 2. Stock health (pie chart)
    const stockHealth = useMemo(() => {
        const low = items.filter((i) => i.quantity <= i.lowStockThreshold).length;
        return [
            { name: 'Healthy', value: items.length - low },
            { name: 'Low Stock', value: low },
        ];
    }, [items]);

    // 3. Top 5 items by quantity
    const topItems = useMemo(() => {
        return [...items]
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 5)
            .map((i) => ({ name: i.name.length > 14 ? i.name.slice(0, 14) + '…' : i.name, qty: i.quantity }));
    }, [items]);

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                        {greeting}, {user?.name?.split(' ')[0]} 👋
                    </h1>
                    <p className="text-slate-600 dark:text-slate-300 mt-1">
                        Here's what's happening with your inventory today.
                    </p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => navigate('/reports')}
                        className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                    >
                        <BarChart3 size={20} />
                        Reports
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div
                    onClick={() => navigate('/inventory')}
                    className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                >
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg group-hover:scale-110 transition-transform">
                            <Package size={24} />
                        </div>
                        <span className="flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 font-medium">
                            View All <ArrowRight size={16} />
                        </span>
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-1">{items.length}</h3>
                    <p className="text-slate-500 dark:text-slate-400">Total Items in Stock</p>
                </div>

                <div
                    onClick={() => navigate('/inventory?filter=low')}
                    className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                >
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-lg group-hover:scale-110 transition-transform">
                            <AlertTriangle size={24} />
                        </div>
                        <span className="flex items-center gap-1 text-sm text-amber-600 dark:text-amber-400 font-medium">
                            View Alerts <ArrowRight size={16} />
                        </span>
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-1">{lowStockItems.length}</h3>
                    <p className="text-slate-500 dark:text-slate-400">Low Stock Alerts</p>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
                            <TrendingUp size={24} />
                        </div>
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                        ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400">Total Inventory Value</p>
                </div>
            </div>

            {/* Charts Row */}
            {items.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Value by Category — takes 2/3 width */}
                    <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-5">
                            Inventory Value by Category
                        </h2>
                        <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={valueByCategory} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f020" vertical={false} />
                                    <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
                                    <YAxis stroke="#64748b" tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v}`} />
                                    <Tooltip {...tooltipStyle} formatter={(v) => [`$${(v as number).toLocaleString()}`, 'Value']} />
                                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                                        {valueByCategory.map((_, i) => (
                                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Stock Health Pie — 1/3 width */}
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-5">Stock Health</h2>
                        <div className="flex-1 h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={stockHealth}
                                        cx="50%" cy="45%"
                                        innerRadius={55} outerRadius={80}
                                        paddingAngle={4}
                                        dataKey="value"
                                    >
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
            ) : (
                <div className="bg-white dark:bg-slate-800 p-10 rounded-xl border border-slate-200 dark:border-slate-700 text-center text-slate-500 dark:text-slate-400">
                    <Package size={36} className="mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No inventory yet — add items to see charts</p>
                </div>
            )}

            {/* Top Items by Quantity */}
            {topItems.length > 0 && (
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white mb-5">Top Items by Quantity</h2>
                    <div className="h-52">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={topItems} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f020" horizontal={false} />
                                <XAxis type="number" stroke="#64748b" tick={{ fontSize: 11 }} />
                                <YAxis dataKey="name" type="category" width={110} stroke="#64748b" tick={{ fontSize: 11 }} />
                                <Tooltip {...tooltipStyle} formatter={(v) => [(v as number), 'Qty']} />
                                <Bar dataKey="qty" fill="#8b5cf6" radius={[0, 6, 6, 0]}>
                                    {topItems.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.85} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {/* Quick Actions + Forecasting + Low Stock */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {[
                            { label: 'Scan Item', icon: <Scan size={24} />, color: 'blue', path: '/scanner' },
                            { label: 'Add Item', icon: <Package size={24} />, color: 'emerald', path: '/inventory?action=add' },
                            { label: 'Analytics', icon: <BarChart3 size={24} />, color: 'violet', path: '/reports' },
                            { label: 'Search', icon: <Search size={24} />, color: 'slate', path: '/inventory' },
                        ].map(({ label, icon, color, path }) => (
                            <button
                                key={label}
                                onClick={() => navigate(path)}
                                className={`flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-700/50 hover:bg-${color}-50 dark:hover:bg-${color}-900/20 border border-slate-200 dark:border-slate-700 rounded-xl transition-all group`}
                            >
                                <div className={`p-3 bg-${color}-100 dark:bg-${color}-900/30 text-${color}-600 dark:text-${color}-400 rounded-full mb-2 group-hover:scale-110 transition-transform`}>
                                    {icon}
                                </div>
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Stock Alerts */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Stock Alerts</h2>
                    {lowStockItems.length > 0 ? (
                        <div className="space-y-3">
                            {lowStockItems.slice(0, 3).map((item) => (
                                <div key={item.id} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <AlertTriangle size={18} className="text-red-500" />
                                        <div>
                                            <p className="font-medium text-slate-900 dark:text-white text-sm">{item.name}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">SKU: {item.sku}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-bold text-red-600 dark:text-red-400">{item.quantity} {item.unit}</p>
                                        <p className="text-xs text-red-500">Min: {item.lowStockThreshold}</p>
                                    </div>
                                </div>
                            ))}
                            {lowStockItems.length > 3 && (
                                <button onClick={() => navigate('/inventory?filter=low')} className="w-full py-2 text-sm text-center text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                                    + {lowStockItems.length - 3} more alerts
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-36 text-slate-400">
                            <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 rounded-full mb-2">
                                <Package size={24} />
                            </div>
                            <p>All stock levels healthy!</p>
                        </div>
                    )}
                </div>
            </div>

            <ForecastingWidget />
        </div>
    );
}
