import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { InventoryItem, InventoryItemInput, AuditLogEntry, Supplier } from '../types/inventory';
import { useAuthStore } from './authStore';

// ─── Per-workspace data ───────────────────────────────────────────────────────
interface WorkspaceData {
    items: InventoryItem[];
    auditLogs: AuditLogEntry[];
    suppliers: Supplier[];
}

interface InventoryStore {
    // Source of truth — keyed by workspaceId — this is what gets PERSISTED
    workspaceData: Record<string, WorkspaceData>;

    // Top-level mirrors for backward-compat with existing pages
    items: InventoryItem[];
    auditLogs: AuditLogEntry[];
    suppliers: Supplier[];

    // Sync items/suppliers/auditLogs from the active workspace
    _syncWorkspace: () => void;

    // Item Actions
    addItem: (item: InventoryItemInput) => void;
    updateItem: (id: string, item: Partial<InventoryItemInput>) => void;
    deleteItem: (id: string) => void;
    getItemById: (id: string) => InventoryItem | undefined;
    getLowStockItems: () => InventoryItem[];
    getAuditHistory: (itemId: string) => AuditLogEntry[];

    // Supplier Actions
    addSupplier: (supplier: Omit<Supplier, 'id' | 'createdAt'>) => void;
    updateSupplier: (id: string, supplier: Partial<Supplier>) => void;
    deleteSupplier: (id: string) => void;

    resetData: () => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const generateId = () => `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

function getActiveWorkspaceId(): string {
    return useAuthStore.getState().user?.workspaceId || 'ws_default';
}

// ─── Demo seed — only for the default workspace ───────────────────────────────
function createDemoItems(): InventoryItem[] {
    return [
        { id: 'item_001', name: 'Industrial Bolts M12', sku: 'BOLT-M12-100', category: 'Hardware', quantity: 450, unit: 'pieces', lowStockThreshold: 100, price: 0.85, supplier: 'FastenPro Inc.', location: 'Warehouse A - Shelf 12', burnRate: 15, createdAt: new Date('2024-01-15').toISOString(), updatedAt: new Date('2024-02-10').toISOString() },
        { id: 'item_002', name: 'Hydraulic Oil ISO 46', sku: 'OIL-HYD-46-20L', category: 'Lubricants', quantity: 35, unit: 'liters', lowStockThreshold: 50, price: 45.00, supplier: 'LubeTech Solutions', location: 'Warehouse B - Zone 3', batchNumber: 'BATCH-2024-02', expiryDate: new Date('2025-12-31').toISOString(), burnRate: 20, createdAt: new Date('2024-02-01').toISOString(), updatedAt: new Date('2024-02-14').toISOString() },
        { id: 'item_003', name: 'Safety Helmets - Yellow', sku: 'PPE-HELM-YEL', category: 'Safety Equipment', quantity: 120, unit: 'pieces', lowStockThreshold: 30, price: 18.50, supplier: 'SafetyFirst Corp.', location: 'Warehouse A - PPE Section', burnRate: 2, createdAt: new Date('2024-01-20').toISOString(), updatedAt: new Date('2024-02-12').toISOString() },
        { id: 'item_004', name: 'Steel Rods 10mm x 6m', sku: 'STEEL-ROD-10-6M', category: 'Raw Materials', quantity: 85, unit: 'pieces', lowStockThreshold: 20, price: 12.75, supplier: 'MetalWorks Ltd.', location: 'Warehouse C - Outdoor Yard', burnRate: 12, createdAt: new Date('2024-01-10').toISOString(), updatedAt: new Date('2024-02-08').toISOString() },
        { id: 'item_005', name: 'Welding Electrodes 3.2mm', sku: 'WELD-ELEC-3.2', category: 'Consumables', quantity: 15, unit: 'kg', lowStockThreshold: 25, price: 8.90, supplier: 'WeldPro Supplies', location: 'Warehouse A - Shelf 5', burnRate: 5, createdAt: new Date('2024-02-05').toISOString(), updatedAt: new Date('2024-02-15').toISOString() },
    ];
}

function createDemoSuppliers(): Supplier[] {
    return [
        { id: 'supp_001', name: 'FastenPro Inc.', contact: 'John Smith', email: 'sales@fastenpro.com', phone: '+1 (555) 123-4567', address: '123 Industrial Blvd, Ohio', createdAt: new Date('2023-12-01').toISOString() },
        { id: 'supp_002', name: 'LubeTech Solutions', contact: 'Sarah Johnson', email: 'orders@lubetech.com', phone: '+1 (555) 987-6543', address: '456 Fluid Way, Texas', createdAt: new Date('2023-11-15').toISOString() },
        { id: 'supp_003', name: 'SafetyFirst Corp.', contact: 'Mike Brown', email: 'mike@safetyfirst.com', phone: '+1 (555) 456-7890', address: '789 Safety Ln, California', createdAt: new Date('2024-01-05').toISOString() },
        { id: 'supp_004', name: 'MetalWorks Ltd.', contact: 'David Wilson', email: 'dave@metalworks.com', phone: '+1 (555) 222-3333', address: '101 Steel St, Pennsylvania', createdAt: new Date('2023-10-20').toISOString() },
        { id: 'supp_005', name: 'WeldPro Supplies', contact: 'Emily Davis', email: 'emily@weldpro.com', phone: '+1 (555) 444-5555', address: '202 Arc Rd, Michigan', createdAt: new Date('2024-02-01').toISOString() },
    ];
}

function getOrInit(workspaceData: Record<string, WorkspaceData>, wsId: string): WorkspaceData {
    if (workspaceData[wsId]) return workspaceData[wsId];
    // Only ws_default gets demo data; all others start empty
    if (wsId === 'ws_default') {
        return { items: createDemoItems(), auditLogs: [], suppliers: createDemoSuppliers() };
    }
    return { items: [], auditLogs: [], suppliers: [] };
}

// ─── Store ────────────────────────────────────────────────────────────────────
export const useInventoryStore = create<InventoryStore>()(
    persist(
        (set, get) => ({
            // workspaceData is the single source of truth
            workspaceData: {
                ws_default: { items: createDemoItems(), auditLogs: [], suppliers: createDemoSuppliers() },
            },
            // Top-level mirrors (initially ws_default so the app isn't blank before auth loads)
            items: createDemoItems(),
            auditLogs: [],
            suppliers: createDemoSuppliers(),

            _syncWorkspace: () => {
                const wsId = getActiveWorkspaceId();
                const ws = getOrInit(get().workspaceData, wsId);
                // If workspace didn't exist yet, persist it in the map
                if (!get().workspaceData[wsId]) {
                    set((state) => ({
                        workspaceData: { ...state.workspaceData, [wsId]: ws },
                        items: ws.items,
                        auditLogs: ws.auditLogs,
                        suppliers: ws.suppliers,
                    }));
                } else {
                    set({ items: ws.items, auditLogs: ws.auditLogs, suppliers: ws.suppliers });
                }
            },

            addItem: (itemInput) => {
                const wsId = getActiveWorkspaceId();
                const newItem: InventoryItem = {
                    ...itemInput, id: generateId(),
                    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
                };
                const newLog: AuditLogEntry = {
                    id: generateId(), itemId: newItem.id, timestamp: new Date().toISOString(),
                    action: 'created', newValue: newItem,
                    user: useAuthStore.getState().user?.name || 'Unknown',
                };
                set((state) => {
                    const ws = getOrInit(state.workspaceData, wsId);
                    const updated: WorkspaceData = { ...ws, items: [...ws.items, newItem], auditLogs: [newLog, ...ws.auditLogs] };
                    return {
                        workspaceData: { ...state.workspaceData, [wsId]: updated },
                        items: updated.items,
                        auditLogs: updated.auditLogs,
                    };
                });
            },

            updateItem: (id, itemInput) => {
                const wsId = getActiveWorkspaceId();
                set((state) => {
                    const ws = getOrInit(state.workspaceData, wsId);
                    const oldItem = ws.items.find((i) => i.id === id);
                    if (!oldItem) return state;
                    const updatedItem = { ...oldItem, ...itemInput, updatedAt: new Date().toISOString() };
                    const newLogs: AuditLogEntry[] = Object.keys(itemInput).map((key) => ({
                        id: generateId(), itemId: id, timestamp: new Date().toISOString(),
                        action: 'updated' as const, field: key,
                        oldValue: (oldItem as any)[key], newValue: (itemInput as any)[key],
                        user: useAuthStore.getState().user?.name || 'Unknown',
                    }));
                    const updated: WorkspaceData = {
                        ...ws,
                        items: ws.items.map((i) => i.id === id ? updatedItem : i),
                        auditLogs: [...newLogs, ...ws.auditLogs],
                    };
                    return {
                        workspaceData: { ...state.workspaceData, [wsId]: updated },
                        items: updated.items,
                        auditLogs: updated.auditLogs,
                    };
                });
            },

            deleteItem: (id) => {
                const wsId = getActiveWorkspaceId();
                set((state) => {
                    const ws = getOrInit(state.workspaceData, wsId);
                    const item = ws.items.find((i) => i.id === id);
                    if (!item) return state;
                    const newLog: AuditLogEntry = {
                        id: generateId(), itemId: id, timestamp: new Date().toISOString(),
                        action: 'deleted', oldValue: item,
                        user: useAuthStore.getState().user?.name || 'Unknown',
                    };
                    const updated: WorkspaceData = {
                        ...ws,
                        items: ws.items.filter((i) => i.id !== id),
                        auditLogs: [newLog, ...ws.auditLogs],
                    };
                    return {
                        workspaceData: { ...state.workspaceData, [wsId]: updated },
                        items: updated.items,
                        auditLogs: updated.auditLogs,
                    };
                });
            },

            getItemById: (id) => get().items.find((item) => item.id === id),
            getLowStockItems: () => get().items.filter((item) => item.quantity <= item.lowStockThreshold),
            getAuditHistory: (itemId) => get().auditLogs.filter((log) => log.itemId === itemId),

            addSupplier: (supplier) => {
                const wsId = getActiveWorkspaceId();
                const newSupplier: Supplier = { ...supplier, id: `supp_${Date.now()}`, createdAt: new Date().toISOString() };
                set((state) => {
                    const ws = getOrInit(state.workspaceData, wsId);
                    const updated: WorkspaceData = { ...ws, suppliers: [...ws.suppliers, newSupplier] };
                    return { workspaceData: { ...state.workspaceData, [wsId]: updated }, suppliers: updated.suppliers };
                });
            },

            updateSupplier: (id, supplier) => {
                const wsId = getActiveWorkspaceId();
                set((state) => {
                    const ws = getOrInit(state.workspaceData, wsId);
                    const updated: WorkspaceData = { ...ws, suppliers: ws.suppliers.map((s) => s.id === id ? { ...s, ...supplier } : s) };
                    return { workspaceData: { ...state.workspaceData, [wsId]: updated }, suppliers: updated.suppliers };
                });
            },

            deleteSupplier: (id) => {
                const wsId = getActiveWorkspaceId();
                set((state) => {
                    const ws = getOrInit(state.workspaceData, wsId);
                    const updated: WorkspaceData = { ...ws, suppliers: ws.suppliers.filter((s) => s.id !== id) };
                    return { workspaceData: { ...state.workspaceData, [wsId]: updated }, suppliers: updated.suppliers };
                });
            },

            resetData: () => {
                const wsId = getActiveWorkspaceId();
                const empty: WorkspaceData = { items: [], auditLogs: [], suppliers: [] };
                set((state) => ({
                    workspaceData: { ...state.workspaceData, [wsId]: empty },
                    items: [], suppliers: [], auditLogs: [],
                }));
            },
        }),
        {
            name: 'stockflow-inventory-v3',
            // Only persist workspaceData — the top-level items/suppliers are always derived
            partialize: (state) => ({ workspaceData: state.workspaceData }),
            // After localStorage hydrates, sync the active workspace's data into top-level
            onRehydrateStorage: () => (state) => {
                if (state) {
                    // Small delay to allow authStore to hydrate first
                    setTimeout(() => {
                        state._syncWorkspace();
                    }, 50);
                }
            },
        }
    )
);

// ─── Auto-sync when the logged-in user's workspace changes ────────────────────
// This handles login / logout / workspace switches without needing a React effect
useAuthStore.subscribe((newAuth, prevAuth) => {
    if (newAuth.user?.workspaceId !== prevAuth.user?.workspaceId) {
        useInventoryStore.getState()._syncWorkspace();
    }
});
