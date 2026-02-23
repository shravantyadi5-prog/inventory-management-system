import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { InventoryItem, Supplier, AuditLog } from '../types/inventory';

interface InventoryState {
    items: InventoryItem[];
    suppliers: Supplier[];
    auditLogs: AuditLog[];
    currentUser: string;
    addItem: (item: InventoryItem) => void;
    updateItem: (id: string, updates: Partial<InventoryItem>) => void;
    deleteItem: (id: string) => void;
    addSupplier: (supplier: Supplier) => void;
    addLog: (action: AuditLog['action'], itemId: string, itemName: string, details: string) => void;
    setCurrentUser: (user: string) => void;
}

export const useInventoryStore = create<InventoryState>()(
    persist(
        (set, get) => ({
            items: [],
            suppliers: [],
            auditLogs: [],
            currentUser: 'Admin User',

            addItem: (item) => {
                set((state) => ({ items: [...state.items, item] }));
                get().addLog('CREATE', item.id, item.name, `Added initial stock: ${item.quantity} ${item.unit}`);
            },

            updateItem: (id, updates) => {
                const item = get().items.find((i) => i.id === id);
                if (!item) return;

                set((state) => ({
                    items: state.items.map((i) => (i.id === id ? { ...i, ...updates, lastUpdated: new Date().toISOString() } : i)),
                }));

                // Smart logging for quantity changes
                if (updates.quantity !== undefined) {
                    const diff = updates.quantity - item.quantity;
                    const action = diff > 0 ? 'ADD' : 'REMOVE';
                    get().addLog(action, id, item.name, `Adjusted stock by ${diff} ${item.unit}`);
                } else {
                    get().addLog('UPDATE', id, item.name, 'Updated item details');
                }
            },

            deleteItem: (id) => {
                const item = get().items.find((i) => i.id === id);
                if (item) {
                    get().addLog('DELETE', id, item.name, 'Removed item from inventory');
                }
                set((state) => ({ items: state.items.filter((i) => i.id !== id) }));
            },

            addSupplier: (supplier) => {
                set((state) => ({ suppliers: [...state.suppliers, supplier] }));
            },

            addLog: (action, itemId, itemName, details) => {
                const newLog: AuditLog = {
                    id: crypto.randomUUID(),
                    action,
                    itemId,
                    itemName,
                    userId: 'user-id-mock',
                    userName: get().currentUser,
                    timestamp: new Date().toISOString(),
                    details,
                };
                set((state) => ({ auditLogs: [newLog, ...state.auditLogs] }));
            },

            setCurrentUser: (user) => set({ currentUser: user }),
        }),
        {
            name: 'stock-flow-storage',
        }
    )
);
