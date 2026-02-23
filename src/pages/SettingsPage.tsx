import React, { useState } from 'react';
import { User, Bell, Trash2, Save, Moon } from 'lucide-react';

export default function SettingsPage() {
    const [notifications, setNotifications] = useState({
        lowStock: true,
        newSupplier: false,
        expiryAlerts: true,
    });

    const handleReset = () => {
        if (window.confirm('Are you sure you want to reset all data? This cannot be undone.')) {
            localStorage.clear();
            window.location.href = '/';
        }
    };

    const handleSave = () => {
        localStorage.setItem('settings_notifications', JSON.stringify(notifications));
        alert('Settings saved successfully!');
    };

    React.useEffect(() => {
        if (window.location.hash) {
            const element = document.querySelector(window.location.hash);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }, []);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Settings</h1>
                <p className="text-slate-600 dark:text-slate-300 mt-2">Manage your preferences and account settings</p>
            </div>

            {/* User Profile Section */}
            <div id="profile" className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 transition-colors scroll-mt-24">
                <div className="flex items-center gap-3 mb-6">
                    <User className="text-blue-600 dark:text-blue-400" size={24} />
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">User Profile</h2>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                        <input
                            type="text"
                            defaultValue="Admin User"
                            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                        <input
                            type="email"
                            defaultValue="admin@stockflow.com"
                            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Role</label>
                        <input
                            type="text"
                            defaultValue="Warehouse Manager"
                            disabled
                            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 cursor-not-allowed transition-colors"
                        />
                    </div>
                </div>
            </div>

            {/* Notification Preferences */}
            <div id="notifications" className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 transition-colors scroll-mt-24">
                <div className="flex items-center gap-3 mb-6">
                    <Bell className="text-blue-600 dark:text-blue-400" size={24} />
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Notification Preferences</h2>
                </div>

                <div className="space-y-4">
                    <label className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition-colors">
                        <div>
                            <p className="font-medium text-slate-900 dark:text-white">Low Stock Alerts</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Get notified when items are running low</p>
                        </div>
                        <input
                            type="checkbox"
                            checked={notifications.lowStock}
                            onChange={(e) => setNotifications({ ...notifications, lowStock: e.target.checked })}
                            className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                        />
                    </label>

                    <label className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition-colors">
                        <div>
                            <p className="font-medium text-slate-900 dark:text-white">New Supplier Notifications</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Alerts when new suppliers are added</p>
                        </div>
                        <input
                            type="checkbox"
                            checked={notifications.newSupplier}
                            onChange={(e) => setNotifications({ ...notifications, newSupplier: e.target.checked })}
                            className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                        />
                    </label>

                    <label className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition-colors">
                        <div>
                            <p className="font-medium text-slate-900 dark:text-white">Expiry Date Alerts</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Warnings for items nearing expiration</p>
                        </div>
                        <input
                            type="checkbox"
                            checked={notifications.expiryAlerts}
                            onChange={(e) => setNotifications({ ...notifications, expiryAlerts: e.target.checked })}
                            className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                        />
                    </label>
                </div>
            </div>

            {/* Theme Info */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6 transition-colors">
                <div className="flex items-center gap-3 mb-3">
                    <Moon className="text-blue-600 dark:text-blue-400" size={24} />
                    <h2 className="text-xl font-bold text-blue-900 dark:text-blue-100">Theme</h2>
                </div>
                <p className="text-blue-700 dark:text-blue-300">
                    Use the <strong>Sun/Moon icon</strong> in the header to toggle between Light and Dark modes.
                    Your preference is automatically saved.
                </p>
            </div>

            {/* Danger Zone */}
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                    <Trash2 className="text-red-600 dark:text-red-400" size={24} />
                    <h2 className="text-xl font-bold text-red-900 dark:text-red-100">Danger Zone</h2>
                </div>
                <p className="text-red-700 dark:text-red-300 mb-4">
                    Reset all application data including inventory, suppliers, and settings. This action cannot be undone.
                </p>
                <button
                    onClick={handleReset}
                    className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors"
                >
                    Reset All Data
                </button>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
                <button
                    onClick={handleSave}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors shadow-lg"
                >
                    <Save size={20} />
                    Save Settings
                </button>
            </div>
        </div>
    );
}
