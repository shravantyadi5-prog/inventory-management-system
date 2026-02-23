import React from 'react';
import { User, Bell, Shield, Database } from 'lucide-react';
import { useInventoryStore } from '../store/inventoryStore';

export default function SettingsPage() {
    const { currentUser } = useInventoryStore();

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold tracking-tight">Settings</h1>

            <div className="bg-card border border-border rounded-xl overflow-hidden divide-y divide-border">
                {/* Profile Section */}
                <div className="p-6 flex items-start gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                        {currentUser.charAt(0)}
                    </div>
                    <div>
                        <h2 className="text-xl font-bold">{currentUser}</h2>
                        <p className="text-muted-foreground">Administrator</p>
                        <button className="mt-2 text-sm text-primary hover:underline">Edit Profile</button>
                    </div>
                </div>

                {/* Preferences */}
                <div className="p-6 space-y-4">
                    <h3 className="font-bold flex items-center gap-2"><Bell size={18} /> Notifications</h3>
                    <div className="flex items-center justify-between">
                        <span>Low Stock Alerts</span>
                        <input type="checkbox" defaultChecked className="toggle" />
                    </div>
                    <div className="flex items-center justify-between">
                        <span>Email Reports</span>
                        <input type="checkbox" className="toggle" />
                    </div>
                </div>

                {/* System */}
                <div className="p-6 space-y-4">
                    <h3 className="font-bold flex items-center gap-2"><Database size={18} /> System</h3>
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="block font-medium">Clear All Data</span>
                            <span className="text-xs text-muted-foreground">Permanently remove all inventory data.</span>
                        </div>
                        <button
                            onClick={() => { if (confirm('Are you sure?')) localStorage.clear(); window.location.reload() }}
                            className="px-3 py-1 bg-red-100 text-red-600 hover:bg-red-200 rounded text-sm font-medium"
                        >
                            Reset System
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
