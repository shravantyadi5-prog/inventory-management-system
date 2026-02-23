import React from 'react';
import { useInventoryStore } from '../store/inventoryStore';
import { TrendingDown, Calendar, AlertCircle, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function ForecastingWidget() {
    const { items } = useInventoryStore();
    const navigate = useNavigate();

    // AI Logic: Calculate days remaining based on burn rate
    // Filter items that will run out in < 14 days
    const forecastItems = items
        .filter(item => item.burnRate && item.burnRate > 0)
        .map(item => {
            const daysRemaining = Math.floor(item.quantity / (item.burnRate || 1));
            return {
                ...item,
                daysRemaining
            };
        })
        .filter(item => item.daysRemaining <= 14) // Only show items running low soon
        .sort((a, b) => a.daysRemaining - b.daysRemaining) // Urgency sort
        .slice(0, 3); // Top 3

    if (forecastItems.length === 0) return null;

    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg">
                    <TrendingDown size={20} />
                </div>
                <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">AI Forecasting</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Predicted stockouts</p>
                </div>
            </div>

            <div className="space-y-4">
                {forecastItems.map(item => (
                    <div key={item.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                            <div>
                                <h4 className="font-medium text-slate-900 dark:text-white text-sm">{item.name}</h4>
                                <p className="text-xs text-slate-500">{item.quantity} {item.unit} remaining</p>
                            </div>
                            <div className={`px-2 py-1 rounded text-xs font-bold ${item.daysRemaining <= 3
                                ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                                : 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
                                }`}>
                                {item.daysRemaining} Days Left
                            </div>
                        </div>

                        <div className="flex items-center gap-2 mt-3">
                            <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full ${item.daysRemaining <= 3 ? 'bg-red-500' : 'bg-amber-500'}`}
                                    style={{ width: `${Math.max(5, (item.daysRemaining / 14) * 100)}%` }} // Visual scale for 2 weeks
                                ></div>
                            </div>
                            <button
                                onClick={() => navigate('/inventory')}
                                className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition-colors"
                                title="Reorder"
                            >
                                <ShoppingCart size={16} />
                            </button>
                        </div>
                        <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                            <TrendingDown size={12} />
                            Burning {item.burnRate} {item.unit}/day
                        </p>
                    </div>
                ))}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                <p className="text-xs text-center text-slate-400">
                    Based on 30-day usage trends
                </p>
            </div>
        </div>
    );
}
