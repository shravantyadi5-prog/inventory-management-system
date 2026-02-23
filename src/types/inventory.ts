// Core inventory item type
export interface InventoryItem {
    id: string;
    name: string;
    sku: string;
    category: string;
    quantity: number;
    unit: string; // e.g., "pieces", "kg", "liters"
    lowStockThreshold: number;
    price: number;
    supplier?: string;
    location?: string; // Warehouse location
    batchNumber?: string;
    expiryDate?: string; // ISO date string
    burnRate?: number; // Daily usage rate (for AI forecasting)
    imageUrl?: string; // Base64 or URL
    notes?: string;
    createdAt: string; // ISO date string
    updatedAt: string; // ISO date string
}

// For the add/edit forms
export interface InventoryItemInput {
    name: string;
    sku: string;
    category: string;
    quantity: number;
    unit: string;
    lowStockThreshold: number;
    price: number;
    supplier?: string;
    location?: string;
    batchNumber?: string;
    expiryDate?: string;
    burnRate?: number;
    imageUrl?: string;
    notes?: string;
}

// Filter and sort options
export type SortField = 'name' | 'quantity' | 'price' | 'updatedAt';
export type SortOrder = 'asc' | 'desc';

export interface InventoryFilters {
    searchQuery: string;
    category: string;
    lowStockOnly: boolean;
    sortField: SortField;
    sortOrder: SortOrder;
}

// Audit log entry type
export interface AuditLogEntry {
    id: string;
    itemId: string;
    timestamp: string; // ISO date string
    action: 'created' | 'updated' | 'deleted';
    field?: string; // Field that was changed (for updates)
    oldValue?: any;
    newValue?: any;
    user: string; // User who made the change
}

// Supplier type
export interface Supplier {
    id: string;
    name: string;
    contact: string;
    email: string;
    phone: string;
    address?: string;
    createdAt: string;
}
