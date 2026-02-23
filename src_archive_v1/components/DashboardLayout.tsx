import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    Users,
    FileText,
    Settings,
    Menu,
    X,
    Bell,
    Search,
    Sun,
    Moon,
    LogOut,
    User,
    ScanBarcode
} from 'lucide-react';
import { cn } from '../utils/cn';

interface LayoutProps {
    children: React.ReactNode;
}

export default function DashboardLayout({ children }: LayoutProps) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isDark, setIsDark] = useState(false);
    const location = useLocation();

    const toggleTheme = () => {
        setIsDark(!isDark);
        document.documentElement.classList.toggle('dark');
    };

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: Package, label: 'Inventory', path: '/inventory' },
        { icon: Users, label: 'Suppliers', path: '/suppliers' },
        { icon: FileText, label: 'Reports', path: '/reports' },
        // Mobile Only Scanner
        { icon: ScanBarcode, label: 'Scanner', path: '/scanner', mobileOnly: true },
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    return (
        <div className={cn("min-h-screen bg-background text-foreground flex transition-colors duration-300", isDark ? 'dark' : '')}>
            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto",
                    isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="h-16 flex items-center px-6 border-b border-border">
                    <Link to="/dashboard" className="flex items-center gap-2 font-bold text-xl text-primary">
                        {/* Logo Placeholder - Will be updated with user image */}
                        <div className="w-8 h-8 bg-brand-blue rounded-md flex items-center justify-center text-white">
                            SF
                        </div>
                        <span className="hidden sm:inline">StockFlow</span>
                    </Link>
                    <button
                        onClick={() => setIsSidebarOpen(false)}
                        className="lg:hidden ml-auto p-1 hover:bg-muted rounded-md"
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="p-4 space-y-1">
                    {menuItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                                location.pathname === item.path
                                    ? "bg-primary text-primary-foreground"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                                item.mobileOnly ? "lg:hidden" : "" // Hide scanner on desktop sidebar
                            )}
                        >
                            <item.icon size={20} />
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="absolute bottom-4 left-4 right-4">
                    <div className="bg-muted/50 p-4 rounded-lg">
                        <p className="text-xs text-muted-foreground font-medium">Stock Value Trend</p>
                        <div className="h-12 w-full mt-2 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded flex items-end pb-1 px-1 gap-1">
                            {/* Tiny Mock Chart */}
                            {[40, 60, 45, 70, 65, 80, 75].map((h, i) => (
                                <div key={i} style={{ height: `${h}%` }} className="flex-1 bg-primary/40 rounded-sm"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-h-screen">
                {/* Header */}
                <header className="h-16 border-b border-border bg-card flex items-center justify-between px-4 lg:px-8 sticky top-0 z-40">
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-2 hover:bg-muted rounded-md lg:hidden"
                    >
                        <Menu size={20} />
                    </button>

                    <div className="flex-1 max-w-xl mx-4 hidden md:block">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <input
                                type="text"
                                placeholder="Search inventory, suppliers, orders..."
                                className="w-full pl-10 pr-4 py-2 bg-muted/50 border-none rounded-lg focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={toggleTheme}
                            className="p-2 hover:bg-muted rounded-full"
                            title="Toggle Theme"
                        >
                            {isDark ? <Sun size={20} /> : <Moon size={20} />}
                        </button>
                        <button className="p-2 hover:bg-muted rounded-full relative">
                            <Bell size={20} />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full border-2 border-card"></span>
                        </button>

                        <div className="h-8 w-px bg-border mx-1"></div>

                        <div className="flex items-center gap-3 cursor-pointer hover:bg-muted/50 p-1.5 rounded-lg transition-colors">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xs">
                                JD
                            </div>
                            <div className="hidden md:block text-left">
                                <p className="text-sm font-medium leading-none">John Doe</p>
                                <p className="text-xs text-muted-foreground mt-0.5">Admin</p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-4 lg:p-8 overflow-y-auto bg-muted/20">
                    {children}
                </main>
            </div>
        </div>
    );
}
