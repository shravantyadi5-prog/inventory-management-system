import { useState } from 'react';
import { useInventoryStore } from '../store/inventoryStore';
import {
    TrendingDown,
    Calendar,
    AlertCircle,
    ArrowUpRight,
    Download
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ForecastingPage() {
    const { items } = useInventoryStore();
    const navigate = useNavigate();
    const [filter, setFilter] = useState<'all' | 'critical' | 'warning'>('all');

    // Calculate forecasts for all items with burn rate
    const forecasts = items
        .filter(item => item.burnRate && item.burnRate > 0)
        .map(item => {
            const daysRemaining = Math.floor(item.quantity / (item.burnRate || 1));
            const stockoutDate = new Date();
            stockoutDate.setDate(stockoutDate.getDate() + daysRemaining);

            return {
                ...item,
                daysRemaining,
                stockoutDate: stockoutDate.toLocaleDateString(),
                status: daysRemaining <= 3 ? 'critical' : daysRemaining <= 14 ? 'warning' : 'healthy'
            };
        })
        .sort((a, b) => a.daysRemaining - b.daysRemaining);

    const filteredForecasts = filter === 'all'
        ? forecasts
        : forecasts.filter(f => f.status === filter);

    const criticalCount = forecasts.filter(f => f.status === 'critical').length;
    const warningCount = forecasts.filter(f => f.status === 'warning').length;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <TrendingDown className="text-purple-500" />
                        AI Forecasting
                    </h1>
                    <p className="text-slate-600 dark:text-slate-300 mt-1">Predictive analytics for stock depletion</p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                        <Download size={20} />
                        Export Report
                    </button>
                </div>
            </div>

            {/* Insight Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg">
                            <AlertCircle size={20} />
                        </div>
                        <h3 className="font-bold text-slate-700 dark:text-slate-300">Critical Stockouts</h3>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{criticalCount}</p>
                    <p className="text-sm text-red-500 mt-1">Items running out in &lt; 3 days</p>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-lg">
                            <Calendar size={20} />
                        </div>
                        <h3 className="font-bold text-slate-700 dark:text-slate-300">Upcoming Reorders</h3>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{warningCount}</p>
                    <p className="text-sm text-amber-500 mt-1">Items running out in &lt; 14 days</p>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
                            <TrendingDown size={20} />
                        </div>
                        <h3 className="font-bold text-slate-700 dark:text-slate-300">Monitored Items</h3>
                    </div>
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">{forecasts.length}</p>
                    <p className="text-sm text-emerald-500 mt-1">Active burn rate tracking</p>
                </div>
            </div>

            {/* Main List */}
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Depletion Forecast</h2>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === 'all' ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setFilter('critical')}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === 'critical' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                        >
                            Critical
                        </button>
                        <button
                            onClick={() => setFilter('warning')}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === 'warning' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                        >
                            Warning
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                                <th className="px-6 py-4 font-semibold text-slate-900 dark:text-white">Item</th>
                                <th className="px-6 py-4 font-semibold text-slate-900 dark:text-white">Current Stock</th>
                                <th className="px-6 py-4 font-semibold text-slate-900 dark:text-white">Burn Rate</th>
                                <th className="px-6 py-4 font-semibold text-slate-900 dark:text-white">Est. Run Out</th>
                                <th className="px-6 py-4 font-semibold text-slate-900 dark:text-white">Status</th>
                                <th className="px-6 py-4 font-semibold text-slate-900 dark:text-white text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                            {filteredForecasts.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-slate-900 dark:text-white">{item.name}</div>
                                        <div className="text-sm text-slate-500">{item.sku}</div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                                        {item.quantity} {item.unit}
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                                        {item.burnRate}/day
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="font-medium text-slate-900 dark:text-white">{item.daysRemaining} days</span>
                                            <span className="text-xs text-slate-500">{item.stockoutDate}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${item.status === 'critical' ? 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-900/50' :
                                            item.status === 'warning' ? 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-900/50' :
                                                'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-900/50'
                                            }`}>
                                            {item.status === 'critical' ? 'Critical' : item.status === 'warning' ? 'Reorder Soon' : 'Healthy'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => navigate('/inventory')} // In real app, goes to purchase order
                                            className="px-3 py-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors inline-flex items-center gap-1"
                                        >
                                            Restock <ArrowUpRight size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {filteredForecasts.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                                        <div className="flex flex-col items-center gap-4">
                                            <p>No items found to forecast. Add 'burnRate' to your items to see predictions.</p>
                                            <button
                                                onClick={() => {
                                                    if (window.confirm('This will reset all data to the demo state. Are you sure?')) {
                                                        const { resetData } = useInventoryStore.getState();
                                                        resetData();
                                                        window.location.reload();
                                                    }
                                                }}
                                                className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                                            >
                                                Load Demo Data
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
