import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import {
    Menu, Bell, Search, Sun, Moon, User, Settings, LogOut, Building2,
    LayoutDashboard, Package, ScanBarcode, FileText
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useInventoryStore } from '../store/inventoryStore';
import { useNotificationStore } from '../store/notificationStore';
import type { Notification } from '../store/notificationStore';
import { NotificationsPanel } from './NotificationsPanel';
import { cn } from '../lib/utils';

interface DashboardLayoutProps {
    children?: React.ReactNode;
}

// Bottom tab items shown on mobile
const BOTTOM_TABS = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Package, label: 'Inventory', path: '/inventory' },
    { icon: ScanBarcode, label: 'Scanner', path: '/scanner' },
    { icon: FileText, label: 'Reports', path: '/reports' },
    { icon: Settings, label: 'More', path: '/settings' },
];

export function DashboardLayout({ children }: DashboardLayoutProps) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const unreadCount = useNotificationStore((state) => state.notifications.filter((n) => !n.read).length);
    const syncWorkspace = useInventoryStore((state) => state._syncWorkspace);
    const workspace = useAuthStore((state) => state.workspace);
    const location = useLocation();
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);

    useEffect(() => {
        syncWorkspace();
    }, [user?.workspaceId]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };
    const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');
    const syncInventoryAlerts = useNotificationStore((s) => s.syncInventoryAlerts);
    const items = useInventoryStore((s) => s.items);

    // Auto-generate low-stock + expiry alerts from live inventory data
    useEffect(() => {
        const alerts: Omit<Notification, 'timestamp' | 'read'>[] = [];
        const today = new Date();

        items.forEach((item) => {
            // Low stock
            if (item.quantity <= item.lowStockThreshold) {
                alerts.push({
                    id: `auto_low_${item.id}`,
                    type: 'low_stock',
                    title: 'Low Stock Alert',
                    message: `"${item.name}" is below reorder threshold (${item.quantity} ${item.unit} remaining, threshold: ${item.lowStockThreshold}).`,
                    itemId: item.id,
                });
            }
            // Expiring within 30 days
            if (item.expiryDate) {
                const expiry = new Date(item.expiryDate);
                const daysLeft = Math.ceil((expiry.getTime() - today.getTime()) / 86_400_000);
                if (daysLeft >= 0 && daysLeft <= 30) {
                    alerts.push({
                        id: `auto_exp_${item.id}`,
                        type: 'expiry',
                        title: 'Expiry Warning',
                        message: `"${item.name}" expires ${daysLeft === 0 ? 'today' : `in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`} (${item.expiryDate.split('T')[0]}).`,
                        itemId: item.id,
                    });
                }
            }
        });

        syncInventoryAlerts(alerts);
    }, [items, syncInventoryAlerts]);

    useEffect(() => {
        if (isDark) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [isDark]);

    return (
        <div className="flex h-screen bg-white dark:bg-[#020817] transition-colors duration-300 overflow-hidden">
            {/* Desktop Sidebar */}
            <Sidebar
                isOpen={isSidebarOpen}
                setIsOpen={setIsSidebarOpen}
                activePath={location.pathname}
            />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden min-w-0">

                {/* Header */}
                <header className="h-14 md:h-16 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between px-3 md:px-6 lg:px-8 transition-colors duration-300 flex-shrink-0">
                    <div className="flex items-center gap-2 md:gap-4">
                        {/* Hamburger — mobile only */}
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300 -ml-1"
                        >
                            <Menu size={22} />
                        </button>

                        {/* Workspace badge — hidden on small mobile */}
                        {workspace && (
                            <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-600">
                                <Building2 size={12} />
                                <span className="max-w-[120px] truncate">{workspace.name}</span>
                            </div>
                        )}

                        {/* Search bar — hidden on mobile */}
                        <div className="hidden md:flex items-center gap-2 text-slate-400 bg-slate-100 dark:bg-slate-900 px-4 py-2 rounded-lg w-52 border border-transparent focus-within:border-blue-500 transition-all">
                            <Search size={16} />
                            <input
                                type="text"
                                placeholder="Search inventory..."
                                className="bg-transparent border-none outline-none text-sm w-full text-slate-700 dark:text-slate-200"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-1 md:gap-3">
                        {/* Theme Toggle */}
                        <button
                            onClick={() => setIsDark(!isDark)}
                            className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"
                            aria-label="Toggle Theme"
                        >
                            {isDark ? <Sun size={18} /> : <Moon size={18} />}
                        </button>

                        {/* Notifications */}
                        <div className="relative">
                            <button
                                onClick={() => { setIsNotificationsOpen(!isNotificationsOpen); setIsProfileOpen(false); }}
                                className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full relative transition-colors"
                                aria-label="Notifications"
                            >
                                <Bell size={18} />
                                {unreadCount > 0 && (
                                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-0.5 border-2 border-white dark:border-slate-800">
                                        {unreadCount > 9 ? '9+' : unreadCount}
                                    </span>
                                )}
                            </button>
                            {isNotificationsOpen && (
                                <NotificationsPanel onClose={() => setIsNotificationsOpen(false)} />
                            )}
                        </div>

                        {/* Avatar + profile dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="flex items-center gap-2 pl-2 md:pl-4 border-l border-gray-200 dark:border-slate-700 focus:outline-none"
                            >
                                <div className="hidden md:block text-right">
                                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-tight">{user?.name || 'Admin'}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-[140px] truncate">{user?.email || ''}</p>
                                </div>
                                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 transition-transform hover:scale-105 flex-shrink-0">
                                    <img
                                        src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Admin')}&background=random`}
                                        alt="Avatar"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </button>

                            {isProfileOpen && (
                                <>
                                    <div className="fixed inset-0 z-30" onClick={() => setIsProfileOpen(false)} />
                                    <div className="absolute right-0 top-12 z-40 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-2">
                                        {/* Mobile: show name/email in dropdown */}
                                        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 md:hidden">
                                            <p className="text-sm font-bold text-slate-900 dark:text-white">{user?.name || 'Admin'}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email || ''}</p>
                                        </div>
                                        <div className="py-1">
                                            <Link to="/settings#profile" onClick={() => setIsProfileOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
                                                <User size={15} /> Profile
                                            </Link>
                                            <Link to="/settings" onClick={() => setIsProfileOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
                                                <Settings size={15} /> Settings
                                            </Link>
                                        </div>
                                        <div className="border-t border-slate-100 dark:border-slate-700 my-1" />
                                        <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20">
                                            <LogOut size={15} /> Sign Out
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Scrollable Page Content — add bottom padding on mobile for the tab bar */}
                <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-[#020817] p-3 sm:p-4 lg:p-8 pb-20 lg:pb-8 transition-colors duration-300">
                    {children}
                </main>
            </div>

            {/* ── Mobile Bottom Tab Bar ────────────────────────────────────────────── */}
            <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-around px-2 z-40 safe-area-inset-bottom">
                {BOTTOM_TABS.map(({ icon: Icon, label, path }) => {
                    const isActive = location.pathname === path || (location.pathname.startsWith(path) && path !== '/dashboard');
                    return (
                        <button
                            key={path}
                            onClick={() => navigate(path)}
                            className={cn(
                                "flex flex-col items-center justify-center gap-0.5 flex-1 h-full pt-1 transition-colors",
                                isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-400 dark:text-slate-500"
                            )}
                        >
                            <Icon size={22} strokeWidth={isActive ? 2.5 : 1.8} />
                            <span className={cn("text-[10px] font-medium", isActive ? "font-semibold" : "")}>{label}</span>
                        </button>
                    );
                })}
            </nav>
        </div>
    );
}
