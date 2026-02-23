import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Menu, Bell, Search, Sun, Moon, User, Settings, LogOut, Building2 } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useInventoryStore } from '../store/inventoryStore';
import { useNotificationStore } from '../store/notificationStore';
import { NotificationsPanel } from './NotificationsPanel';

interface DashboardLayoutProps {
    children?: React.ReactNode;
}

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

    // Sync inventory to the correct workspace whenever the logged-in user changes
    useEffect(() => {
        syncWorkspace();
    }, [user?.workspaceId]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };
    const [isDark, setIsDark] = useState(() => {
        // Initialize from localStorage
        return localStorage.getItem('theme') === 'dark';
    });

    // Apply theme on mount and when isDark changes
    useEffect(() => {
        if (isDark) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [isDark]);

    const toggleTheme = () => {
        setIsDark(!isDark);
    };

    return (
        <div className="flex h-screen bg-white dark:bg-[#020817] transition-colors duration-300 overflow-hidden">
            {/* Sidebar */}
            <Sidebar
                isOpen={isSidebarOpen}
                setIsOpen={setIsSidebarOpen}
                activePath={location.pathname}
            />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden">

                {/* Header */}
                <header className="h-16 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between px-4 lg:px-8 transition-colors duration-300">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300"
                        >
                            <Menu size={24} />
                        </button>
                        {workspace && (
                            <div className="hidden md:flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700">
                                <Building2 size={13} />
                                {workspace.name}
                            </div>
                        )}
                        <div className="hidden md:flex items-center gap-2 text-slate-400 bg-slate-100 dark:bg-slate-900 px-4 py-2 rounded-lg w-56 border border-transparent focus-within:border-blue-500 transition-all">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Search inventory..."
                                className="bg-transparent border-none outline-none text-sm w-full text-slate-700 dark:text-slate-200"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"
                            aria-label="Toggle Theme"
                            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                        >
                            {isDark ? <Sun size={20} /> : <Moon size={20} />}
                        </button>

                        <div className="relative">
                            <button
                                onClick={() => { setIsNotificationsOpen(!isNotificationsOpen); setIsProfileOpen(false); }}
                                className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full relative transition-colors"
                                aria-label="Notifications"
                            >
                                <Bell size={20} />
                                {unreadCount > 0 && (
                                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-0.5 border-2 border-white dark:border-slate-800">
                                        {unreadCount > 9 ? '9+' : unreadCount}
                                    </span>
                                )}
                            </button>
                            {isNotificationsOpen && (
                                <NotificationsPanel onClose={() => setIsNotificationsOpen(false)} />
                            )}
                        </div>

                        <div className="relative">
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-slate-700 focus:outline-none"
                            >
                                <div className="text-right hidden md:block">
                                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{user?.name || 'Admin User'}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email || 'admin@stockflow.com'}</p>
                                </div>
                                <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 transition-transform hover:scale-105">
                                    <img
                                        src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Admin')}&background=random`}
                                        alt="User Avatar"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </button>

                            {/* Profile Dropdown */}
                            {isProfileOpen && (
                                <>
                                    <div
                                        className="fixed inset-0 z-30"
                                        onClick={() => setIsProfileOpen(false)}
                                    />
                                    <div className="absolute right-0 top-12 z-40 w-56 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                                        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 md:hidden">
                                            <p className="text-sm font-bold text-slate-900 dark:text-white">{user?.name || 'Admin User'}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email || 'admin@stockflow.com'}</p>
                                        </div>

                                        <div className="py-1">
                                            <Link
                                                to="/settings#profile"
                                                onClick={() => setIsProfileOpen(false)}
                                                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                                            >
                                                <User size={16} />
                                                Profile
                                            </Link>
                                            <Link
                                                to="/settings#notifications"
                                                onClick={() => setIsProfileOpen(false)}
                                                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                                            >
                                                <Settings size={16} />
                                                Settings
                                            </Link>
                                        </div>

                                        <div className="border-t border-slate-100 dark:border-slate-700 my-1"></div>

                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                        >
                                            <LogOut size={16} />
                                            Sign Out
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Scrollable Page Content */}
                <main className="flex-1 overflow-y-auto bg-white dark:bg-[#020817] p-4 lg:p-8 transition-colors duration-300">
                    {children}
                </main>
            </div>
        </div>
    );
}
