import React from 'react';
import { FileText, Download } from 'lucide-react';

export default function ReportsPage() {
    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
                <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg flex items-center gap-2 hover:bg-primary/90">
                    <Download size={20} />
                    Export All Data
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {['Inventory Summary', 'Low Stock Report', 'Supplier Performance', 'Valuation History'].map((report) => (
                    <div key={report} className="bg-card p-6 rounded-xl border border-border hover:shadow-lg transition-shadow cursor-pointer group">
                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <FileText size={24} />
                        </div>
                        <h3 className="font-bold text-lg mb-2">{report}</h3>
                        <p className="text-muted-foreground text-sm">Generate and download detailed {report.toLowerCase()}.</p>
                        <div className="mt-4 text-sm font-medium text-primary flex items-center gap-1 group-hover:underline">
                            Generate PDF <Download size={14} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
