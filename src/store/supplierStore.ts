import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Supplier } from '../types/inventory';

interface SupplierStore {
    suppliers: Supplier[];
    addSupplier: (supplier: Omit<Supplier, 'id' | 'createdAt'>) => void;
    updateSupplier: (id: string, supplier: Partial<Supplier>) => void;
    deleteSupplier: (id: string) => void;
    getSupplierById: (id: string) => Supplier | undefined;
}

const generateId = () => `supp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

const mockSuppliers: Supplier[] = [
    {
        id: 'supp_001',
        name: 'FastenPro Inc.',
        contact: 'John Smith',
        email: 'sales@fastenpro.com',
        phone: '+1 (555) 123-4567',
        address: '123 Industrial Blvd, Detroit, MI',
        createdAt: new Date('2023-11-15').toISOString(),
    },
    {
        id: 'supp_002',
        name: 'LubeTech Solutions',
        contact: 'Sarah Johnson',
        email: 'orders@lubetech.com',
        phone: '+1 (555) 987-6543',
        address: '456 Oil Patch Rd, Houston, TX',
        createdAt: new Date('2023-12-01').toISOString(),
    },
    {
        id: 'supp_003',
        name: 'SafetyFirst Corp.',
        contact: 'Mike Wilson',
        email: 'support@safetyfirst.com',
        phone: '+1 (555) 456-7890',
        address: '789 Safety Way, Chicago, IL',
        createdAt: new Date('2024-01-10').toISOString(),
    },
];

export const useSupplierStore = create<SupplierStore>()(
    persist(
        (set, get) => ({
            suppliers: mockSuppliers,

            addSupplier: (supplierInput) => {
                const newSupplier: Supplier = {
                    ...supplierInput,
                    id: generateId(),
                    createdAt: new Date().toISOString(),
                };
                set((state) => ({ suppliers: [...state.suppliers, newSupplier] }));
            },

            updateSupplier: (id, supplierInput) => {
                set((state) => ({
                    suppliers: state.suppliers.map((s) =>
                        s.id === id ? { ...s, ...supplierInput } : s
                    ),
                }));
            },

            deleteSupplier: (id) => {
                set((state) => ({
                    suppliers: state.suppliers.filter((s) => s.id !== id),
                }));
            },

            getSupplierById: (id) => {
                return get().suppliers.find((s) => s.id === id);
            },
        }),
        {
            name: 'stockflow-supplier-storage',
        }
    )
);
