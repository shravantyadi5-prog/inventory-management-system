import React, { useState } from 'react';
import { useSupplierStore } from '../store/supplierStore';
import { Plus, Check, Building2 } from 'lucide-react';

interface SupplierSelectorProps {
    currentSupplier?: string;
    onSupplierChange: (supplierName: string) => void;
}

export function SupplierSelector({ currentSupplier, onSupplierChange }: SupplierSelectorProps) {
    const { suppliers, addSupplier } = useSupplierStore();
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [newSupplierName, setNewSupplierName] = useState('');

    const handleAddNew = () => {
        if (!newSupplierName.trim()) return;

        addSupplier({
            name: newSupplierName,
            contact: '',
            email: '',
            phone: '',
            address: '',
        });

        onSupplierChange(newSupplierName);
        setNewSupplierName('');
        setIsAddingNew(false);
    };

    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Supplier
            </label>

            {isAddingNew ? (
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newSupplierName}
                        onChange={(e) => setNewSupplierName(e.target.value)}
                        placeholder="Enter new supplier name"
                        className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                        autoFocus
                    />
                    <button
                        onClick={handleAddNew}
                        className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                        <Check size={20} />
                    </button>
                    <button
                        onClick={() => setIsAddingNew(false)}
                        className="p-2 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            ) : (
                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <select
                            value={currentSupplier || ''}
                            onChange={(e) => onSupplierChange(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
                        >
                            <option value="">Select a supplier...</option>
                            {suppliers.map((supplier) => (
                                <option key={supplier.id} value={supplier.name}>
                                    {supplier.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <button
                        onClick={() => setIsAddingNew(true)}
                        className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                        title="Add New Supplier"
                    >
                        <Plus size={20} />
                    </button>
                </div>
            )}
        </div>
    );
}
