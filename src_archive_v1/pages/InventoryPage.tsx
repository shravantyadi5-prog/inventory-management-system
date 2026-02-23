import React, { useState } from 'react';
import { useInventoryStore } from '../store/inventoryStore';
import { Plus, Search, Filter, MoreHorizontal, AlertTriangle, ArrowUpDown, X } from 'lucide-react';
import { InventoryItem } from '../types/inventory';
import { Link } from 'react-router-dom';
import { cn } from '../utils/cn';

export default function InventoryPage() {
    const { items, addItem, deleteItem } = useInventoryStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Mock Categories
    const categories = ['All', 'Raw Materials', 'Finished Goods', 'Packaging', 'Spares'];

    const filteredItems = items.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.sku.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory === 'All' || item.category === filterCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Inventory</h1>
                    <p className="text-muted-foreground">Manage your stock, track levels, and organize items.</p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-lg shadow-blue-500/20"
                >
                    <Plus size={20} />
                    Add Item
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 bg-card p-4 rounded-xl border border-border shadow-sm">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                    <input
                        type="text"
                        placeholder="Search by Name or SKU..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Filter size={18} className="text-muted-foreground" />
                    <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="bg-background border border-border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/20"
                    >
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-muted/50 text-muted-foreground font-medium uppercase text-xs">
                            <tr>
                                <th className="px-6 py-4">Item Name</th>
                                <th className="px-6 py-4">SKU</th>
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4 text-center">Stock Level</th>
                                <th className="px-6 py-4 text-right">Value</th>
                                <th className="px-6 py-4 text-center">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filteredItems.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                                        No items found. click "Add Item" to get started.
                                    </td>
                                </tr>
                            ) : (
                                filteredItems.map((item) => (
                                    <tr key={item.id} className="hover:bg-muted/30 transition-colors group">
                                        <td className="px-6 py-4 font-medium">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
                                                    {item.image ? <img src={item.image} alt="" className="w-full h-full object-cover rounded" /> : item.name.substring(0, 2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <Link to={`/inventory/${item.id}`} className="hover:text-primary transition-colors hover:underline">
                                                        {item.name}
                                                    </Link>
                                                    <div className="text-xs text-muted-foreground sm:hidden">SKU: {item.sku}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 hidden sm:table-cell font-mono text-xs">{item.sku}</td>
                                        <td className="px-6 py-4 hidden sm:table-cell">
                                            <span className="px-2 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs">
                                                {item.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={cn("font-bold", item.quantity <= item.minLevel ? "text-red-500" : "")}>
                                                {item.quantity} {item.unit}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right font-mono">
                                            ${(item.quantity * item.price).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {item.quantity <= item.minLevel ? (
                                                <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 bg-red-100 dark:bg-red-900/20 px-2 py-1 rounded-full">
                                                    <AlertTriangle size={12} /> Low Stock
                                                </span>
                                            ) : (
                                                <span className="text-xs font-bold text-green-600 bg-green-100 dark:bg-green-900/20 px-2 py-1 rounded-full">
                                                    In Stock
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="p-2 hover:bg-muted rounded-full text-muted-foreground hover:text-foreground">
                                                <MoreHorizontal size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Item Modal Placeholder */}
            {isAddModalOpen && (
                <AddItemModal onClose={() => setIsAddModalOpen(false)} />
            )}
        </div>
    );
}

function AddItemModal({ onClose }: { onClose: () => void }) {
    const { addItem } = useInventoryStore();
    const [formData, setFormData] = useState<Partial<InventoryItem>>({
        name: '', sku: '', category: 'Raw Materials', quantity: 0, unit: 'Units', minLevel: 10, price: 0
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addItem({
            ...formData,
            id: crypto.randomUUID(),
            lastUpdated: new Date().toISOString(),
            status: (formData.quantity || 0) > (formData.minLevel || 0) ? 'In Stock' : 'Low Stock',
            cost: 0 // Default
        } as InventoryItem);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-card w-full max-w-lg rounded-xl shadow-2xl border border-border p-6 animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold">Add New Item</h2>
                    <button onClick={onClose}><X size={20} /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Item Name</label>
                            <input required className="w-full p-2 rounded-lg border bg-background"
                                value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">SKU</label>
                            <input required className="w-full p-2 rounded-lg border bg-background"
                                value={formData.sku} onChange={e => setFormData({ ...formData, sku: e.target.value })} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Quantity</label>
                            <input type="number" required className="w-full p-2 rounded-lg border bg-background"
                                value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: Number(e.target.value) })} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Unit</label>
                            <select className="w-full p-2 rounded-lg border bg-background"
                                value={formData.unit} onChange={e => setFormData({ ...formData, unit: e.target.value as any })}>
                                <option>Units</option><option>kg</option><option>L</option><option>Boxes</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Price ($)</label>
                            <input type="number" required className="w-full p-2 rounded-lg border bg-background"
                                value={formData.price} onChange={e => setFormData({ ...formData, price: Number(e.target.value) })} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Min Level</label>
                            <input type="number" required className="w-full p-2 rounded-lg border bg-background"
                                value={formData.minLevel} onChange={e => setFormData({ ...formData, minLevel: Number(e.target.value) })} />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button type="button" onClick={onClose} className="px-4 py-2 hover:bg-muted rounded-lg">Cancel</button>
                        <button type="submit" className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90">Add Item</button>
                    </div>
                </form>
            </div>
        </div>
    )
}
// End of file
