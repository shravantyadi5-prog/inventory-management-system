import React, { useState, useMemo } from 'react';
import { useInventoryStore } from '../store/inventoryStore';
import type { InventoryFilters, SortField } from '../types/inventory';
import { Plus, Search, ArrowUpDown, Package, AlertTriangle, DollarSign, Edit, Trash2 } from 'lucide-react';
import { AddItemModal } from '../components/AddItemModal';
import { EditItemModal } from '../components/EditItemModal';

export default function InventoryPage() {
    const { items, deleteItem, getLowStockItems } = useInventoryStore();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingItemId, setEditingItemId] = useState<string | null>(null);

    const [filters, setFilters] = useState<InventoryFilters>({
        searchQuery: '',
        category: 'all',
        lowStockOnly: false,
        sortField: 'name',
        sortOrder: 'asc',
    });

    // Get unique categories
    const categories = useMemo(() => {
        const cats = new Set(items.map(item => item.category));
        return ['all', ...Array.from(cats)];
    }, [items]);

    // Filter and sort items
    const filteredItems = useMemo(() => {
        let result = [...items];

        // Search filter
        if (filters.searchQuery) {
            const query = filters.searchQuery.toLowerCase();
            result = result.filter(item =>
                item.name.toLowerCase().includes(query) ||
                item.sku.toLowerCase().includes(query) ||
                item.supplier?.toLowerCase().includes(query)
            );
        }

        // Category filter
        if (filters.category !== 'all') {
            result = result.filter(item => item.category === filters.category);
        }

        // Low stock filter
        if (filters.lowStockOnly) {
            result = result.filter(item => item.quantity <= item.lowStockThreshold);
        }

        // Sort
        result.sort((a, b) => {
            let aVal: any = a[filters.sortField];
            let bVal: any = b[filters.sortField];

            if (typeof aVal === 'string') {
                aVal = aVal.toLowerCase();
                bVal = bVal.toLowerCase();
            }

            if (aVal < bVal) return filters.sortOrder === 'asc' ? -1 : 1;
            if (aVal > bVal) return filters.sortOrder === 'asc' ? 1 : -1;
            return 0;
        });

        return result;
    }, [items, filters]);

    // Calculate stats
    const stats = useMemo(() => {
        const lowStockItems = getLowStockItems();
        const totalValue = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        return {
            totalItems: items.length,
            lowStockCount: lowStockItems.length,
            totalValue,
        };
    }, [items, getLowStockItems]);

    const handleDelete = (id: string, name: string) => {
        if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
            deleteItem(id);
        }
    };

    const toggleSort = (field: SortField) => {
        if (filters.sortField === field) {
            setFilters({ ...filters, sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' });
        } else {
            setFilters({ ...filters, sortField: field, sortOrder: 'asc' });
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Inventory</h1>
                    <p className="text-slate-600 dark:text-slate-300 mt-1">Manage your stock and supplies</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors shadow-lg"
                >
                    <Plus size={20} />
                    Add New Item
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors">
                    <div className="flex items-center gap-3">
                        <Package className="text-blue-600 dark:text-blue-400" size={24} />
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Total Items</p>
                            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.totalItems}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors">
                    <div className="flex items-center gap-3">
                        <AlertTriangle className="text-amber-600 dark:text-amber-400" size={24} />
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Low Stock Items</p>
                            <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.lowStockCount}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors">
                    <div className="flex items-center gap-3">
                        <DollarSign className="text-emerald-600 dark:text-emerald-400" size={24} />
                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Total Value</p>
                            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">${stats.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Search */}
                    <div className="md:col-span-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search by name, SKU, or supplier..."
                                value={filters.searchQuery}
                                onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                                className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                            />
                        </div>
                    </div>

                    {/* Category Filter */}
                    <div>
                        <select
                            value={filters.category}
                            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                        >
                            {categories.map(cat => (
                                <option key={cat} value={cat}>
                                    {cat === 'all' ? 'All Categories' : cat}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Low Stock Toggle */}
                    <div>
                        <label className="flex items-center gap-2 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 cursor-pointer transition-colors">
                            <input
                                type="checkbox"
                                checked={filters.lowStockOnly}
                                onChange={(e) => setFilters({ ...filters, lowStockOnly: e.target.checked })}
                                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                            />
                            <span className="text-sm font-medium text-slate-900 dark:text-white">Low Stock Only</span>
                        </label>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
                            <tr>
                                <th className="px-6 py-3 text-left">
                                    <button
                                        onClick={() => toggleSort('name')}
                                        className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider hover:text-blue-600 dark:hover:text-blue-400"
                                    >
                                        Name / SKU
                                        <ArrowUpDown size={14} />
                                    </button>
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-3 text-left">
                                    <button
                                        onClick={() => toggleSort('quantity')}
                                        className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider hover:text-blue-600 dark:hover:text-blue-400"
                                    >
                                        Quantity
                                        <ArrowUpDown size={14} />
                                    </button>
                                </th>
                                <th className="px-6 py-3 text-left">
                                    <button
                                        onClick={() => toggleSort('price')}
                                        className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider hover:text-blue-600 dark:hover:text-blue-400"
                                    >
                                        Price
                                        <ArrowUpDown size={14} />
                                    </button>
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Supplier</th>
                                <th className="px-6 py-3 text-right text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                            {filteredItems.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center">
                                        <Package className="mx-auto text-slate-300 dark:text-slate-600 mb-3" size={48} />
                                        <p className="text-slate-500 dark:text-slate-400 font-medium">No items found</p>
                                        <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Try adjusting your filters</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredItems.map((item) => {
                                    const isLowStock = item.quantity <= item.lowStockThreshold;
                                    return (
                                        <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div
                                                    onClick={() => window.location.href = `/inventory/${item.id}`}
                                                    className="cursor-pointer group"
                                                >
                                                    <p className="font-medium text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{item.name}</p>
                                                    <p className="text-sm text-slate-500 dark:text-slate-400">{item.sku}</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="px-2 py-1 text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded">
                                                    {item.category}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium text-slate-900 dark:text-white">
                                                        {item.quantity} {item.unit}
                                                    </span>
                                                    {isLowStock && (
                                                        <span className="px-2 py-1 text-xs font-bold bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded flex items-center gap-1">
                                                            <AlertTriangle size={12} />
                                                            Low
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                                                ${item.price.toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                                                {item.supplier || '-'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => setEditingItemId(item.id)}
                                                        className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                                                        title="Edit"
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(item.id, item.name)}
                                                        className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modals */}
            {isAddModalOpen && <AddItemModal onClose={() => setIsAddModalOpen(false)} />}
            {editingItemId && <EditItemModal itemId={editingItemId} onClose={() => setEditingItemId(null)} />}
        </div>
    );
}
