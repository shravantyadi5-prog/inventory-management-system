import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    Users,
    FileText,
    Settings,
    X,
    ScanBarcode,
    LogOut,
    TrendingUp,
    User as UserIcon
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuthStore } from '../store/authStore';

interface SidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    activePath?: string; // For now, we'll manually pass this until Router is added
}

export function Sidebar({ isOpen, setIsOpen, activePath = '/dashboard' }: SidebarProps) {
    const navigate = useNavigate();

    const logout = useAuthStore((state) => state.logout);

    const handleSignOut = () => {
        logout();
        navigate('/');
    };

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: ScanBarcode, label: 'Scanner', path: '/scanner' },
        { icon: Package, label: 'Inventory', path: '/inventory' },
        { icon: TrendingUp, label: 'Forecasting', path: '/forecasting' },
        { icon: Users, label: 'Suppliers', path: '/suppliers' },
        { icon: UserIcon, label: 'Team', path: '/team' },
        { icon: FileText, label: 'Reports', path: '/reports' },
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar Container */}
            <aside className={cn(
                "fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-all duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto border-r border-slate-200 dark:border-slate-800",
                isOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                {/* Logo Section */}
                <div className="h-28 flex items-center justify-center px-4 py-2 border-b border-slate-200 dark:border-slate-800">
                    <img src="/logo.png" alt="StockFlow Logo" className="w-full h-full object-contain" />
                    <button
                        className="ml-auto lg:hidden text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                        onClick={() => setIsOpen(false)}
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="p-4 space-y-2">
                    {menuItems.map((item) => {
                        // Check if exact match OR if it's a sub-route (e.g. /inventory/123 should highlight /inventory)
                        // Exception: Dashboard is root-ish but mapped to /dashboard, so startsWith works fine.
                        const isActive = activePath === item.path || (activePath?.startsWith(item.path) && item.path !== '/');
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.path}
                                onClick={() => navigate(item.path)}
                                className={cn(
                                    "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                                    isActive
                                        ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
                                        : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-white"
                                )}
                            >
                                <Icon size={20} />
                                <span className="font-medium">{item.label}</span>
                            </button>
                        );
                    })}

                    <div className="pt-8 mt-8 border-t border-slate-200 dark:border-slate-800">
                        <button
                            onClick={handleSignOut}
                            className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-colors rounded-xl"
                        >
                            <LogOut size={20} />
                            <span className="font-medium">Sign Out</span>
                        </button>
                    </div>
                </nav>
            </aside>
        </>
    );
}
