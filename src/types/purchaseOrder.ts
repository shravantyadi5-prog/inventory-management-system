export type POStatus = 'draft' | 'ordered' | 'partial' | 'received' | 'cancelled';

export interface POLineItem {
    id: string;
    inventoryItemId?: string; // Link to existing inventory item if applicable
    name: string;
    sku: string;
    quantity: number;
    receivedQuantity: number;
    unitCost: number;
    unit: string;
}

export interface PurchaseOrder {
    id: string;
    poNumber: string;         // e.g. PO-2024-001
    supplierId?: string;
    supplierName: string;
    status: POStatus;
    lineItems: POLineItem[];
    notes?: string;
    expectedDelivery?: string; // ISO date
    createdAt: string;
    updatedAt: string;
    orderedAt?: string;
    receivedAt?: string;
}

export interface PurchaseOrderInput {
    supplierName: string;
    supplierId?: string;
    lineItems: Omit<POLineItem, 'id' | 'receivedQuantity'>[];
    notes?: string;
    expectedDelivery?: string;
}
