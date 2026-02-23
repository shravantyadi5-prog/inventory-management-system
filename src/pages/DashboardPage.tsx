import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useInventoryStore } from '../store/inventoryStore';
import {
    Package,
    AlertTriangle,
    TrendingUp,
    ArrowRight,
    Scan,
    BarChart3,
    Search
} from 'lucide-react';
import { ForecastingWidget } from '../components/ForecastingWidget';

export default function DashboardPage() {
    const navigate = useNavigate();
    const { items, getLowStockItems } = useInventoryStore();

    const lowStockItems = getLowStockItems();
    const totalValue = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
                    <p className="text-slate-600 dark:text-slate-300 mt-1">Overview of your inventory status</p>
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

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Quick Actions */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <button
                            onClick={() => navigate('/scanner')}
                            className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 border border-slate-200 dark:border-slate-700 rounded-xl transition-all group"
                        >
                            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full mb-2 group-hover:scale-110 transition-transform">
                                <Scan size={24} />
                            </div>
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Scan Item</span>
                        </button>

                        <button
                            onClick={() => navigate('/inventory?action=add')}
                            className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-700/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 border border-slate-200 dark:border-slate-700 rounded-xl transition-all group"
                        >
                            <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full mb-2 group-hover:scale-110 transition-transform">
                                <Package size={24} />
                            </div>
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Add Item</span>
                        </button>

                        <button
                            onClick={() => navigate('/reports')}
                            className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-700/50 hover:bg-violet-50 dark:hover:bg-violet-900/20 border border-slate-200 dark:border-slate-700 rounded-xl transition-all group"
                        >
                            <div className="p-3 bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 rounded-full mb-2 group-hover:scale-110 transition-transform">
                                <BarChart3 size={24} />
                            </div>
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Analytics</span>
                        </button>

                        <button
                            onClick={() => navigate('/inventory')}
                            className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl transition-all group"
                        >
                            <div className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full mb-2 group-hover:scale-110 transition-transform">
                                <Search size={24} />
                            </div>
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Search</span>
                        </button>
                    </div>
                </div>

            </div>

            {/* Recent Activity / Low Stock Preview */}
            <div className="space-y-6">
                <ForecastingWidget />

                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Stock Alerts</h2>
                    {lowStockItems.length > 0 ? (
                        <div className="space-y-3">
                            {lowStockItems.slice(0, 3).map(item => (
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
                                        <p className="text-xs text-red-500">Threshold: {item.lowStockThreshold}</p>
                                    </div>
                                </div>
                            ))}
                            {lowStockItems.length > 3 && (
                                <button
                                    onClick={() => navigate('/inventory?filter=low')}
                                    className="w-full py-2 text-sm text-center text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                                >
                                    + {lowStockItems.length - 3} more alerts
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-40 text-slate-400">
                            <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 rounded-full mb-2">
                                <Package size={24} />
                            </div>
                            <p>All stock levels healthy!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
