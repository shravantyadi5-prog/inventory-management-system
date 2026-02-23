import React, { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useInventoryStore } from '../store/inventoryStore';
import { ArrowLeft, Save, Upload, Calendar, MapPin, Package, FileText, Trash2 } from 'lucide-react';
import { InventoryItem } from '../types/inventory';
import { cn } from '../utils/cn';

export default function ItemDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { items, updateItem, deleteItem, addLog } = useInventoryStore();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const item = items.find(i => i.id === id);
    const [formData, setFormData] = useState<Partial<InventoryItem>>(item || {});
    const [activeTab, setActiveTab] = useState<'details' | 'history'>('details');

    if (!item) return <div className="p-8 text-center text-muted-foreground">Item not found</div>;

    const handleSave = () => {
        updateItem(item.id, formData);
        addLog('UPDATE', item.id, item.name, 'Updated item details and extended info');
        navigate('/inventory');
    };

    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this item?')) {
            deleteItem(item.id);
            navigate('/inventory');
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, image: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="space-y-6 max-w-5xl mx-auto animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <button onClick={() => navigate('/inventory')} className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
                    <ArrowLeft size={20} /> Back to Inventory
                </button>
                <div className="flex gap-3">
                    <button onClick={handleDelete} className="px-4 py-2 hover:bg-red-100 text-red-600 rounded-lg flex items-center gap-2">
                        <Trash2 size={18} /> Delete
                    </button>
                    <button onClick={handleSave} className="px-6 py-2 bg-primary text-primary-foreground rounded-lg flex items-center gap-2 hover:bg-primary/90">
                        <Save size={18} /> Save Changes
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Image & Basic Info */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-card border border-border rounded-xl p-6 text-center">
                        <div className="relative w-48 h-48 mx-auto mb-4 bg-muted rounded-xl flex items-center justify-center overflow-hidden cursor-pointer group"
                            onClick={() => fileInputRef.current?.click()}>
                            {formData.image ? (
                                <img src={formData.image} alt="Item" className="w-full h-full object-cover" />
                            ) : (
                                <Package size={48} className="text-muted-foreground/50" />
                            )}
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Upload className="text-white" size={24} />
                            </div>
                        </div>
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                        <h2 className="text-xl font-bold">{item.name}</h2>
                        <p className="text-muted-foreground">{item.sku}</p>
                        <div className={cn("mt-4 inline-block px-3 py-1 rounded-full text-sm font-bold",
                            item.quantity <= item.minLevel ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600")}>
                            {item.quantity <= item.minLevel ? "Low Stock" : "In Stock"}
                        </div>
                    </div>

                    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
                        <h3 className="font-bold border-b pb-2">Quick Stats</h3>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Quantity</span>
                            <span className="font-mono font-bold">{item.quantity} {item.unit}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Value</span>
                            <span className="font-mono font-bold">${(item.quantity * item.price).toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                {/* Right Column: Extended Details Form */}
                <div className="lg:col-span-2 bg-card border border-border rounded-xl p-8">
                    <div className="flex gap-6 border-b border-border mb-6">
                        <button
                            className={cn("pb-2 px-1 font-medium transition-colors relative",
                                activeTab === 'details' ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground")}
                            onClick={() => setActiveTab('details')}
                        >
                            Item Details
                        </button>
                        <button
                            className={cn("pb-2 px-1 font-medium transition-colors relative",
                                activeTab === 'history' ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground")}
                            onClick={() => setActiveTab('history')}
                        >
                            History & Logs
                        </button>
                    </div>

                    {activeTab === 'details' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Batch Number</label>
                                <input className="w-full p-2 rounded-lg border bg-background"
                                    value={formData.batchNumber || ''} onChange={e => setFormData({ ...formData, batchNumber: e.target.value })} placeholder="e.g. BATCH-001" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-1"><MapPin size={14} /> Storage Location</label>
                                <input className="w-full p-2 rounded-lg border bg-background"
                                    value={formData.location || ''} onChange={e => setFormData({ ...formData, location: e.target.value })} placeholder="e.g. Aisle 4, Shelf B" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-1"><Calendar size={14} /> Expiry Date</label>
                                <input type="date" className="w-full p-2 rounded-lg border bg-background"
                                    value={formData.expiryDate || ''} onChange={e => setFormData({ ...formData, expiryDate: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-1"><Calendar size={14} /> Purchase Date</label>
                                <input type="date" className="w-full p-2 rounded-lg border bg-background"
                                    value={formData.purchaseDate || ''} onChange={e => setFormData({ ...formData, purchaseDate: e.target.value })} />
                            </div>
                            <div className="md:col-span-2 space-y-2">
                                <label className="text-sm font-medium flex items-center gap-1"><FileText size={14} /> Notes</label>
                                <textarea className="w-full p-2 rounded-lg border bg-background min-h-[100px]"
                                    value={formData.notes || ''} onChange={e => setFormData({ ...formData, notes: e.target.value })} placeholder="Additional details..." />
                            </div>
                        </div>
                    ) : (
                        <div className="text-center text-muted-foreground py-12">
                            <p>Audit logs for this item will appear here.</p>
                            <p className="text-xs mt-2">(Audit Log feature is active globally in store)</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
