import React, { useState, useRef, useCallback } from 'react';
import { X, Upload, FileText, CheckCircle2, AlertTriangle, Download } from 'lucide-react';
import { useInventoryStore } from '../store/inventoryStore';
import type { InventoryItemInput } from '../types/inventory';

interface CSVImportModalProps {
    isOpen: boolean;
    onClose: () => void;
}

interface ParsedRow {
    name: string;
    sku: string;
    category: string;
    quantity: number;
    unit: string;
    price: number;
    lowStockThreshold: number;
    supplier?: string;
    location?: string;
    _valid: boolean;
    _errors: string[];
}

// ── CSV template headers
const TEMPLATE_HEADERS = ['name', 'sku', 'category', 'quantity', 'unit', 'price', 'lowStockThreshold', 'supplier', 'location'];
const TEMPLATE_EXAMPLE = ['Steel Pipe 2"', 'PIPE-2IN-001', 'Plumbing', '150', 'pieces', '12.50', '30', 'PipeCo Ltd.', 'Warehouse A - Row 3'];

function downloadTemplate() {
    const csv = [TEMPLATE_HEADERS.join(','), TEMPLATE_EXAMPLE.join(',')].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stockflow_import_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function parseCSV(text: string): ParsedRow[] {
    const lines = text.trim().split(/\r?\n/);
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase().replace(/['"]/g, ''));

    return lines.slice(1).map((line) => {
        // Handle quoted fields
        const values: string[] = [];
        let current = '';
        let inQuotes = false;
        for (const ch of line) {
            if (ch === '"') { inQuotes = !inQuotes; }
            else if (ch === ',' && !inQuotes) { values.push(current.trim()); current = ''; }
            else { current += ch; }
        }
        values.push(current.trim());

        const row: Record<string, string> = {};
        headers.forEach((h, i) => { row[h] = values[i] || ''; });

        const errors: string[] = [];
        const qty = parseFloat(row['quantity'] || '');
        const price = parseFloat(row['price'] || '');
        const threshold = parseFloat(row['lowstockthreshold'] || row['lowStockThreshold'] || '0');

        if (!row['name']?.trim()) errors.push('Name required');
        if (!row['sku']?.trim()) errors.push('SKU required');
        if (!row['category']?.trim()) errors.push('Category required');
        if (isNaN(qty) || qty < 0) errors.push('Quantity must be a non-negative number');
        if (!row['unit']?.trim()) errors.push('Unit required');
        if (isNaN(price) || price < 0) errors.push('Price must be a non-negative number');

        return {
            name: row['name']?.trim() || '',
            sku: row['sku']?.trim() || '',
            category: row['category']?.trim() || '',
            quantity: isNaN(qty) ? 0 : qty,
            unit: row['unit']?.trim() || 'pieces',
            price: isNaN(price) ? 0 : price,
            lowStockThreshold: isNaN(threshold) ? 10 : threshold,
            supplier: row['supplier']?.trim() || undefined,
            location: row['location']?.trim() || undefined,
            _valid: errors.length === 0,
            _errors: errors,
        };
    });
}

export function CSVImportModal({ isOpen, onClose }: CSVImportModalProps) {
    const { addItem } = useInventoryStore();
    const [rows, setRows] = useState<ParsedRow[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const [fileName, setFileName] = useState('');
    const [step, setStep] = useState<'upload' | 'preview' | 'done'>('upload');
    const [importedCount, setImportedCount] = useState(0);
    const fileRef = useRef<HTMLInputElement>(null);

    const handleFile = (file: File) => {
        if (!file.name.endsWith('.csv')) return;
        setFileName(file.name);
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            const parsed = parseCSV(text);
            setRows(parsed);
            setStep('preview');
        };
        reader.readAsText(file);
    };

    const onDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    }, []);

    const handleImport = () => {
        const valid = rows.filter((r) => r._valid);
        valid.forEach((row) => {
            const item: InventoryItemInput = {
                name: row.name,
                sku: row.sku,
                category: row.category,
                quantity: row.quantity,
                unit: row.unit,
                price: row.price,
                lowStockThreshold: row.lowStockThreshold,
                supplier: row.supplier,
                location: row.location,
                burnRate: 0,
            };
            addItem(item);
        });
        setImportedCount(valid.length);
        setStep('done');
    };

    const handleClose = () => {
        setRows([]);
        setFileName('');
        setStep('upload');
        onClose();
    };

    if (!isOpen) return null;

    const validCount = rows.filter((r) => r._valid).length;
    const invalidCount = rows.length - validCount;

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-900 rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-4xl max-h-[95vh] sm:max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
                            <FileText size={22} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Import from CSV</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Bulk add inventory items from a spreadsheet</p>
                        </div>
                    </div>
                    <button onClick={handleClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                        <X size={20} className="text-slate-500" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6">
                    {/* ── Step 1: Upload ── */}
                    {step === 'upload' && (
                        <div className="space-y-6">
                            {/* Template download */}
                            <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                                <div>
                                    <p className="font-semibold text-blue-800 dark:text-blue-300 text-sm">Need a template?</p>
                                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">Download the example CSV with the correct column format</p>
                                </div>
                                <button
                                    onClick={downloadTemplate}
                                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors"
                                >
                                    <Download size={16} /> Template
                                </button>
                            </div>

                            {/* Drop zone */}
                            <div
                                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={onDrop}
                                onClick={() => fileRef.current?.click()}
                                className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all ${isDragging
                                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20'
                                    : 'border-slate-300 dark:border-slate-600 hover:border-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                                    }`}
                            >
                                <Upload size={40} className={`mx-auto mb-4 ${isDragging ? 'text-emerald-500' : 'text-slate-400'}`} />
                                <p className="text-lg font-semibold text-slate-700 dark:text-slate-300">Drag & drop your CSV file here</p>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">or click to browse files</p>
                                <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
                            </div>

                            {/* Column guide */}
                            <div>
                                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Expected columns:</p>
                                <div className="flex flex-wrap gap-2">
                                    {TEMPLATE_HEADERS.map((h) => (
                                        <span key={h} className={`px-2.5 py-1 rounded-lg text-xs font-mono ${['name', 'sku', 'category', 'quantity', 'unit', 'price', 'lowStockThreshold'].includes(h)
                                            ? 'bg-slate-900 dark:bg-slate-700 text-white'
                                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                                            }`}>
                                            {h} {['supplier', 'location'].includes(h) ? '(optional)' : '*'}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── Step 2: Preview ── */}
                    {step === 'preview' && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                                    <CheckCircle2 size={16} /> {validCount} valid rows
                                </span>
                                {invalidCount > 0 && (
                                    <span className="flex items-center gap-1.5 text-sm font-medium text-red-500">
                                        <AlertTriangle size={16} /> {invalidCount} rows have errors (will be skipped)
                                    </span>
                                )}
                                <span className="text-sm text-slate-400 ml-auto">{fileName}</span>
                            </div>

                            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                                <table className="w-full text-sm">
                                    <thead className="bg-slate-50 dark:bg-slate-800">
                                        <tr>
                                            <th className="px-3 py-3 text-left font-semibold text-slate-600 dark:text-slate-300 w-8">#</th>
                                            <th className="px-3 py-3 text-left font-semibold text-slate-600 dark:text-slate-300">Name</th>
                                            <th className="px-3 py-3 text-left font-semibold text-slate-600 dark:text-slate-300">SKU</th>
                                            <th className="px-3 py-3 text-left font-semibold text-slate-600 dark:text-slate-300">Category</th>
                                            <th className="px-3 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">Qty</th>
                                            <th className="px-3 py-3 text-right font-semibold text-slate-600 dark:text-slate-300">Price</th>
                                            <th className="px-3 py-3 text-left font-semibold text-slate-600 dark:text-slate-300">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {rows.map((row, i) => (
                                            <tr key={i} className={row._valid ? '' : 'bg-red-50/50 dark:bg-red-900/10'}>
                                                <td className="px-3 py-2.5 text-slate-400 text-xs">{i + 1}</td>
                                                <td className="px-3 py-2.5 text-slate-900 dark:text-white font-medium">{row.name || '—'}</td>
                                                <td className="px-3 py-2.5 text-slate-500 dark:text-slate-400 font-mono text-xs">{row.sku || '—'}</td>
                                                <td className="px-3 py-2.5 text-slate-500 dark:text-slate-400">{row.category || '—'}</td>
                                                <td className="px-3 py-2.5 text-right text-slate-700 dark:text-slate-300">{row.quantity}</td>
                                                <td className="px-3 py-2.5 text-right text-slate-700 dark:text-slate-300">${row.price.toFixed(2)}</td>
                                                <td className="px-3 py-2.5">
                                                    {row._valid ? (
                                                        <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                                                            <CheckCircle2 size={12} /> Ready
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 text-xs text-red-500 font-medium" title={row._errors.join(', ')}>
                                                            <AlertTriangle size={12} /> {row._errors[0]}
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* ── Step 3: Done ── */}
                    {step === 'done' && (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mb-4">
                                <CheckCircle2 size={36} />
                            </div>
                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Import Complete!</h3>
                            <p className="text-slate-500 dark:text-slate-400">
                                Successfully imported <strong className="text-emerald-600 dark:text-emerald-400">{importedCount} items</strong> into your inventory.
                            </p>
                            {invalidCount > 0 && (
                                <p className="text-sm text-amber-500 mt-2">{invalidCount} rows were skipped due to validation errors.</p>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between gap-3 p-6 border-t border-slate-200 dark:border-slate-700">
                    {step === 'preview' && (
                        <button onClick={() => setStep('upload')} className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                            ← Back
                        </button>
                    )}
                    <div className="ml-auto flex gap-3">
                        <button onClick={handleClose} className="px-5 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                            {step === 'done' ? 'Close' : 'Cancel'}
                        </button>
                        {step === 'preview' && validCount > 0 && (
                            <button
                                onClick={handleImport}
                                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all"
                            >
                                Import {validCount} Items
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
