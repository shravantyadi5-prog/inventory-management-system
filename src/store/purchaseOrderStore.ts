import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PurchaseOrder, PurchaseOrderInput, POLineItem } from '../types/purchaseOrder';
import { useAuthStore } from './authStore';

const generateId = () => `po_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
const generatePONumber = (existing: PurchaseOrder[]) => {
    const year = new Date().getFullYear();
    const num = (existing.length + 1).toString().padStart(3, '0');
    return `PO-${year}-${num}`;
};

interface POStore {
    // keyed by workspaceId
    workspaceOrders: Record<string, PurchaseOrder[]>;
    // active workspace mirror
    orders: PurchaseOrder[];

    _sync: () => void;

    createOrder: (input: PurchaseOrderInput) => PurchaseOrder;
    updateOrder: (id: string, updates: Partial<PurchaseOrder>) => void;
    deleteOrder: (id: string) => void;
    markOrdered: (id: string) => void;
    receiveOrder: (id: string, received: Record<string, number>) => void;
    cancelOrder: (id: string) => void;
    getOrderById: (id: string) => PurchaseOrder | undefined;
}

export const usePurchaseOrderStore = create<POStore>()(
    persist(
        (set, get) => {
            const wsId = () => useAuthStore.getState().user?.workspaceId || 'ws_default';

            const sync = () => {
                const id = wsId();
                const orders = get().workspaceOrders[id] || [];
                set({ orders });
            };

            return {
                workspaceOrders: {},
                orders: [],

                _sync: sync,

                createOrder: (input) => {
                    const id = wsId();
                    const existing = get().workspaceOrders[id] || [];
                    const lineItems: POLineItem[] = input.lineItems.map((li) => ({
                        ...li,
                        id: generateId(),
                        receivedQuantity: 0,
                    }));
                    const order: PurchaseOrder = {
                        id: generateId(),
                        poNumber: generatePONumber(existing),
                        supplierName: input.supplierName,
                        supplierId: input.supplierId,
                        status: 'draft',
                        lineItems,
                        notes: input.notes,
                        expectedDelivery: input.expectedDelivery,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                    };
                    const updated = [order, ...existing];
                    set((s) => ({
                        workspaceOrders: { ...s.workspaceOrders, [id]: updated },
                        orders: updated,
                    }));
                    return order;
                },

                updateOrder: (orderId, updates) => {
                    const id = wsId();
                    const existing = get().workspaceOrders[id] || [];
                    const updated = existing.map((o) =>
                        o.id === orderId ? { ...o, ...updates, updatedAt: new Date().toISOString() } : o
                    );
                    set((s) => ({ workspaceOrders: { ...s.workspaceOrders, [id]: updated }, orders: updated }));
                },

                deleteOrder: (orderId) => {
                    const id = wsId();
                    const existing = get().workspaceOrders[id] || [];
                    const updated = existing.filter((o) => o.id !== orderId);
                    set((s) => ({ workspaceOrders: { ...s.workspaceOrders, [id]: updated }, orders: updated }));
                },

                markOrdered: (orderId) => {
                    get().updateOrder(orderId, { status: 'ordered', orderedAt: new Date().toISOString() });
                },

                receiveOrder: (orderId, received) => {
                    const id = wsId();
                    const existing = get().workspaceOrders[id] || [];
                    const updated = existing.map((o) => {
                        if (o.id !== orderId) return o;
                        const updatedItems = o.lineItems.map((li) => ({
                            ...li,
                            receivedQuantity: li.receivedQuantity + (received[li.id] || 0),
                        }));
                        const allReceived = updatedItems.every((li) => li.receivedQuantity >= li.quantity);
                        const anyReceived = updatedItems.some((li) => li.receivedQuantity > 0);
                        const status = allReceived ? 'received' : anyReceived ? 'partial' : o.status;
                        return {
                            ...o,
                            lineItems: updatedItems,
                            status,
                            receivedAt: allReceived ? new Date().toISOString() : o.receivedAt,
                            updatedAt: new Date().toISOString(),
                        };
                    });
                    set((s) => ({ workspaceOrders: { ...s.workspaceOrders, [id]: updated }, orders: updated }));
                },

                cancelOrder: (orderId) => {
                    get().updateOrder(orderId, { status: 'cancelled' });
                },

                getOrderById: (orderId) => {
                    return get().orders.find((o) => o.id === orderId);
                },
            };
        },
        { name: 'stockflow-purchase-orders' }
    )
);
