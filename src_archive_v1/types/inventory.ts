export type MeasurementUnit = 'Units' | 'kg' | 'g' | 'L' | 'ml' | 'Boxes' | 'Packs' | 'Meters';

export interface InventoryItem {
    id: string;
    name: string;
    sku: string;
    category: string;
    quantity: number;
    unit: MeasurementUnit;
    minLevel: number;
    price: number; // Selling Price
    cost: number; // Cost Price
    status: 'In Stock' | 'Low Stock' | 'Out of Stock';
    supplierId?: string;
    location?: string;
    batchNumber?: string;
    expiryDate?: string;
    purchaseDate?: string;
    image?: string; // Base64
    notes?: string;
    documents?: { name: string; content: string }[]; // Base64
    lastUpdated: string;
}

export interface Supplier {
    id: string;
    name: string;
    contact: string;
    email: string;
    items: string[]; // Item IDs
}

export interface AuditLog {
    id: string;
    action: 'ADD' | 'REMOVE' | 'UPDATE' | 'CREATE' | 'DELETE';
    itemId: string;
    itemName: string;
    userId: string;
    userName: string;
    timestamp: string;
    details: string;
}
