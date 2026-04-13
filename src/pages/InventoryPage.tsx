import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInventoryStore } from '../store/inventoryStore';
import type { InventoryFilters, SortField } from '../types/inventory';
import {
    Plus, Search, ArrowUpDown, Package, AlertTriangle, DollarSign,
    Edit, Trash2, Upload, CheckSquare, Download, Tag, X
} from 'lucide-react';
import { AddItemModal } from '../components/AddItemModal';
import { EditItemModal } from '../components/EditItemModal';
import { CSVImportModal } from '../components/CSVImportModal';

// ── Bulk Action Bar ───────────────────────────────────────────────────────────
interface BulkBarProps {
    count: number;
    categories: string[];
    onDelete: () => void;
    onExport: () => void;
    onCategoryChange: (cat: string) => void;
    onClear: () => void;
}
function BulkBar({ count, categories, onDelete, onExport, onCategoryChange, onClear }: BulkBarProps) {
    const [showCatPicker, setShowCatPicker] = useState(false);

    return (
        <div className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-4 py-3 bg-slate-900 dark:bg-slate-700 text-white rounded-2xl shadow-2xl border border-slate-700 dark:border-slate-500 animate-in slide-in-from-bottom-4 duration-200">
            <span className="flex items-center gap-1.5 text-sm font-semibold pr-2 border-r border-slate-600">
                <CheckSquare size={16} className="text-blue-400" />
                {count} selected
            </span>

            {/* Export */}
            <button
                onClick={onExport}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold bg-slate-700 dark:bg-slate-600 hover:bg-slate-600 dark:hover:bg-slate-500 rounded-xl transition-colors"
            >
                <Download size={15} /> Export
            </button>

            {/* Change Category */}
            <div className="relative">
                <button
                    onClick={() => setShowCatPicker(!showCatPicker)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold bg-slate-700 dark:bg-slate-600 hover:bg-slate-600 dark:hover:bg-slate-500 rounded-xl transition-colors"
                >
                    <Tag size={15} /> Category
                </button>
                {showCatPicker && (
                    <div className="absolute bottom-full mb-2 left-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl shadow-xl py-1 min-w-[140px] z-50">
                        {categories.filter(c => c !== 'all').map((cat) => (
                            <button
                                key={cat}
                                onClick={() => { onCategoryChange(cat); setShowCatPicker(false); }}
                                className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Delete */}
            <button
                onClick={onDelete}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold bg-red-600 hover:bg-red-500 rounded-xl transition-colors"
            >
                <Trash2 size={15} /> Delete
            </button>

            {/* Clear */}
            <button
                onClick={onClear}
                className="p-1.5 hover:bg-slate-700 dark:hover:bg-slate-600 rounded-xl transition-colors text-slate-400 hover:text-white"
            >
                <X size={16} />
            </button>
        </div>
    );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function InventoryPage() {
    const navigate = useNavigate();
    const { items, deleteItem, updateItem, getLowStockItems } = useInventoryStore();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [editingItemId, setEditingItemId] = useState<string | null>(null);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    const [filters, setFilters] = useState<InventoryFilters>({
        searchQuery: '',
        category: 'all',
        lowStockOnly: false,
        sortField: 'name',
        sortOrder: 'asc',
    });

    const categories = useMemo(() => {
        const cats = new Set(items.map(item => item.category));
        return ['all', ...Array.from(cats)];
    }, [items]);

    const filteredItems = useMemo(() => {
        let result = [...items];
        if (filters.searchQuery) {
            const q = filters.searchQuery.toLowerCase();
            result = result.filter(item =>
                item.name.toLowerCase().includes(q) ||
                item.sku.toLowerCase().includes(q) ||
                item.supplier?.toLowerCase().includes(q)
            );
        }
        if (filters.category !== 'all') result = result.filter(item => item.category === filters.category);
        if (filters.lowStockOnly) result = result.filter(item => item.quantity <= item.lowStockThreshold);
        result.sort((a, b) => {
            let aVal: any = a[filters.sortField];
            let bVal: any = b[filters.sortField];
            if (typeof aVal === 'string') { aVal = aVal.toLowerCase(); bVal = bVal.toLowerCase(); }
            if (aVal < bVal) return filters.sortOrder === 'asc' ? -1 : 1;
            if (aVal > bVal) return filters.sortOrder === 'asc' ? 1 : -1;
            return 0;
        });
        return result;
    }, [items, filters]);

    const stats = useMemo(() => {
        const lowStockItems = getLowStockItems();
        const totalValue = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        return { totalItems: items.length, lowStockCount: lowStockItems.length, totalValue };
    }, [items, getLowStockItems]);

    // ── Selection helpers ────────────────────────────────────────────────────
    const allSelected = filteredItems.length > 0 && filteredItems.every(i => selectedIds.has(i.id));
    const someSelected = filteredItems.some(i => selectedIds.has(i.id)) && !allSelected;

    const toggleSelectAll = () => {
        if (allSelected) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filteredItems.map(i => i.id)));
        }
    };

    const toggleSelect = (id: string) => {
        setSelectedIds(prev => {
            const n = new Set(prev);
            n.has(id) ? n.delete(id) : n.add(id);
            return n;
        });
    };

    // ── Bulk actions ─────────────────────────────────────────────────────────
    const handleBulkDelete = () => {
        if (!window.confirm(`Delete ${selectedIds.size} item(s)? This cannot be undone.`)) return;
        selectedIds.forEach(id => deleteItem(id));
        setSelectedIds(new Set());
    };

    const handleBulkExport = () => {
        const selected = items.filter(i => selectedIds.has(i.id));
        const headers = ['name', 'sku', 'category', 'quantity', 'unit', 'price', 'lowStockThreshold', 'supplier', 'location'];
        const rows = selected.map(i =>
            [i.name, i.sku, i.category, i.quantity, i.unit, i.price, i.lowStockThreshold, i.supplier || '', i.location || '']
                .map(v => `"${String(v).replace(/"/g, '""')}"`)
                .join(',')
        );
        const csv = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `inventory-export-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleBulkCategoryChange = (cat: string) => {
        selectedIds.forEach(id => updateItem(id, { category: cat }));
        setSelectedIds(new Set());
    };

    // ── Other handlers ───────────────────────────────────────────────────────
    const handleDelete = (id: string, name: string) => {
        if (window.confirm(`Delete "${name}"?`)) deleteItem(id);
    };

    const toggleSort = (field: SortField) => {
        if (filters.sortField === field) {
            setFilters({ ...filters, sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' });
        } else {
            setFilters({ ...filters, sortField: field, sortOrder: 'asc' });
        }
    };

    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Inventory</h1>
                    <p className="text-slate-600 dark:text-slate-300 mt-0.5 text-sm">Manage your stock and supplies</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsImportModalOpen(true)}
                        className="flex items-center gap-2 px-3 py-2.5 sm:px-5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm"
                    >
                        <Upload size={17} />
                        <span className="hidden sm:inline">Import CSV</span>
                    </button>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center gap-2 px-3 py-2.5 sm:px-5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors shadow-lg text-sm"
                    >
                        <Plus size={18} />
                        <span className="hidden sm:inline">Add Item</span>
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 md:gap-6">
                <div className="bg-white dark:bg-slate-800 p-3 sm:p-6 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        <Package className="text-blue-600 dark:text-blue-400" size={20} />
                        <div>
                            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Total Items</p>
                            <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{stats.totalItems}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-800 p-3 sm:p-6 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        <AlertTriangle className="text-amber-600 dark:text-amber-400" size={20} />
                        <div>
                            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Low Stock</p>
                            <p className="text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.lowStockCount}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-800 p-3 sm:p-6 rounded-xl border border-slate-200 dark:border-slate-700">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                        <DollarSign className="text-emerald-600 dark:text-emerald-400" size={20} />
                        <div>
                            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Total Value</p>
                            <p className="text-base sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                ${stats.totalValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="md:col-span-2 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name, SKU, or supplier..."
                            value={filters.searchQuery}
                            onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        />
                    </div>
                    <select
                        value={filters.category}
                        onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                        className="px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                    >
                        {categories.map(cat => (
                            <option key={cat} value={cat}>{cat === 'all' ? 'All Categories' : cat}</option>
                        ))}
                    </select>
                    <label className="flex items-center gap-2 px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 cursor-pointer">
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

            {/* ── Mobile Card View ── */}
            <div className="md:hidden space-y-3">
                {/* Select All bar for mobile */}
                {filteredItems.length > 0 && (
                    <div className="flex items-center gap-3 px-1">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={allSelected}
                                ref={el => { if (el) el.indeterminate = someSelected; }}
                                onChange={toggleSelectAll}
                                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                            />
                            <span className="text-sm text-slate-500 dark:text-slate-400">
                                {selectedIds.size > 0 ? `${selectedIds.size} selected` : 'Select all'}
                            </span>
                        </label>
                    </div>
                )}

                {filteredItems.length === 0 ? (
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-10 text-center">
                        <Package className="mx-auto text-slate-300 dark:text-slate-600 mb-3" size={40} />
                        <p className="text-slate-500 dark:text-slate-400 font-medium">No items found</p>
                    </div>
                ) : filteredItems.map((item) => {
                    const isLowStock = item.quantity <= item.lowStockThreshold;
                    const isSelected = selectedIds.has(item.id);
                    return (
                        <div
                            key={item.id}
                            className={`bg-white dark:bg-slate-800 rounded-xl border transition-colors p-4 ${isSelected
                                ? 'border-blue-400 dark:border-blue-500 ring-1 ring-blue-400 dark:ring-blue-500'
                                : 'border-slate-200 dark:border-slate-700'
                                }`}
                        >
                            <div className="flex items-start gap-3">
                                <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => toggleSelect(item.id)}
                                    className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 flex-shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex items-start gap-3">
                                            {/* Image thumbnail */}
                                            <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-slate-700 flex items-center justify-center border border-slate-200 dark:border-slate-600">
                                                {item.imageUrl ? (
                                                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <Package size={18} className="text-slate-400" />
                                                )}
                                            </div>
                                            <div
                                                onClick={() => navigate(`/inventory/${item.id}`)}
                                                className="cursor-pointer flex-1 min-w-0"
                                            >
                                                <p className="font-semibold text-slate-900 dark:text-white text-base truncate">{item.name}</p>
                                                <p className="text-xs text-slate-400 font-mono mt-0.5">{item.sku}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
                                            <button onClick={() => setEditingItemId(item.id)} className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                                                <Edit size={17} />
                                            </button>
                                            <button onClick={() => handleDelete(item.id, item.name)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                                                <Trash2 size={17} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full">{item.category}</span>
                                        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full flex items-center gap-1 ${isLowStock ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300' : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'}`}>
                                            {isLowStock && <AlertTriangle size={10} />}
                                            {item.quantity} {item.unit}
                                        </span>
                                        <span className="px-2 py-0.5 text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full">
                                            ${item.price.toFixed(2)}/unit
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* ── Desktop Table View ── */}
            <div className="hidden md:block bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
                            <tr>
                                <th className="px-4 py-3 w-10">
                                    <input
                                        type="checkbox"
                                        checked={allSelected}
                                        ref={el => { if (el) el.indeterminate = someSelected; }}
                                        onChange={toggleSelectAll}
                                        className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                    />
                                </th>
                                <th className="px-4 py-3 text-left">
                                    <button onClick={() => toggleSort('name')} className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider hover:text-blue-600 dark:hover:text-blue-400">
                                        Name / SKU <ArrowUpDown size={13} />
                                    </button>
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Category</th>
                                <th className="px-4 py-3 text-left">
                                    <button onClick={() => toggleSort('quantity')} className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider hover:text-blue-600 dark:hover:text-blue-400">
                                        Quantity <ArrowUpDown size={13} />
                                    </button>
                                </th>
                                <th className="px-4 py-3 text-left">
                                    <button onClick={() => toggleSort('price')} className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider hover:text-blue-600 dark:hover:text-blue-400">
                                        Price <ArrowUpDown size={13} />
                                    </button>
                                </th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Supplier</th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                            {filteredItems.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center">
                                        <Package className="mx-auto text-slate-300 dark:text-slate-600 mb-3" size={48} />
                                        <p className="text-slate-500 dark:text-slate-400 font-medium">No items found</p>
                                        <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Try adjusting your filters</p>
                                    </td>
                                </tr>
                            ) : filteredItems.map((item) => {
                                const isLowStock = item.quantity <= item.lowStockThreshold;
                                const isSelected = selectedIds.has(item.id);
                                return (
                                    <tr
                                        key={item.id}
                                        className={`transition-colors ${isSelected
                                            ? 'bg-blue-50 dark:bg-blue-900/20'
                                            : 'hover:bg-slate-50 dark:hover:bg-slate-700/50'
                                            }`}
                                    >
                                        <td className="px-4 py-3">
                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={() => toggleSelect(item.id)}
                                                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                            />
                                        </td>
                                        <td className="px-4 py-4">
                                            <div onClick={() => navigate(`/inventory/${item.id}`)} className="cursor-pointer group flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-slate-700 flex items-center justify-center border border-slate-200 dark:border-slate-600">
                                                    {item.imageUrl ? (
                                                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <Package size={16} className="text-slate-400" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{item.name}</p>
                                                    <p className="text-sm text-slate-500 dark:text-slate-400 font-mono">{item.sku}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className="px-2 py-1 text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded">{item.category}</span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-slate-900 dark:text-white">{item.quantity} {item.unit}</span>
                                                {isLowStock && (
                                                    <span className="px-2 py-0.5 text-xs font-bold bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded flex items-center gap-1">
                                                        <AlertTriangle size={11} /> Low
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 font-medium text-slate-900 dark:text-white">${item.price.toFixed(2)}</td>
                                        <td className="px-4 py-4 text-slate-600 dark:text-slate-300 text-sm">{item.supplier || '—'}</td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center justify-end gap-1">
                                                <button onClick={() => setEditingItemId(item.id)} className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors" title="Edit">
                                                    <Edit size={17} />
                                                </button>
                                                <button onClick={() => handleDelete(item.id, item.name)} className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete">
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Bulk Action Bar */}
            {selectedIds.size > 0 && (
                <BulkBar
                    count={selectedIds.size}
                    categories={categories}
                    onDelete={handleBulkDelete}
                    onExport={handleBulkExport}
                    onCategoryChange={handleBulkCategoryChange}
                    onClear={() => setSelectedIds(new Set())}
                />
            )}

            {/* Modals */}
            {isAddModalOpen && <AddItemModal onClose={() => setIsAddModalOpen(false)} />}
            {editingItemId && <EditItemModal itemId={editingItemId} onClose={() => setEditingItemId(null)} />}
            <CSVImportModal isOpen={isImportModalOpen} onClose={() => setIsImportModalOpen(false)} />
        </div>
    );
}
