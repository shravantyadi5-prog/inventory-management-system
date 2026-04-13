import { Bell, X, Package, Users, Cpu, CheckCheck, Trash2, Clock, AlertCircle, Link2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotificationStore, type Notification, type NotificationType } from '../store/notificationStore';

function timeAgo(timestamp: string): string {
    const diff = Date.now() - new Date(timestamp).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
}

const typeConfig: Record<NotificationType, { icon: React.ElementType; color: string; bg: string }> = {
    low_stock: { icon: Package, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    expiry: { icon: Clock, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-900/20' },
    new_order: { icon: Bell, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    team: { icon: Users, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    system: { icon: Cpu, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
};

function NotificationItem({ notification, onClose }: { notification: Notification; onClose: () => void }) {
    const { markAsRead, dismissNotification } = useNotificationStore();
    const navigate = useNavigate();
    const { icon: Icon, color, bg } = typeConfig[notification.type];

    const handleClick = () => {
        markAsRead(notification.id);
        if (notification.itemId) {
            navigate(`/inventory/${notification.itemId}`);
            onClose();
        }
    };

    return (
        <div
            className={`flex gap-3 p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group ${!notification.read ? 'bg-blue-50/40 dark:bg-blue-900/10' : ''}`}
            onClick={handleClick}
        >
            <div className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${bg}`}>
                <Icon size={17} className={color} />
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                    <p className={`text-sm font-semibold truncate ${!notification.read ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                        {notification.title}
                    </p>
                    {!notification.read && (
                        <span className="flex-shrink-0 w-2 h-2 rounded-full bg-blue-500" />
                    )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed line-clamp-2">
                    {notification.message}
                </p>
                <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-slate-400 dark:text-slate-500">{timeAgo(notification.timestamp)}</p>
                    {notification.itemId && (
                        <span className="text-xs text-blue-500 dark:text-blue-400 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Link2 size={11} /> View item
                        </span>
                    )}
                </div>
            </div>
            <button
                onClick={(e) => { e.stopPropagation(); dismissNotification(notification.id); }}
                className="flex-shrink-0 self-start opacity-0 group-hover:opacity-100 p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
            >
                <X size={14} />
            </button>
        </div>
    );
}

// Group notifications by type for a nice header badge
function EmptyState() {
    return (
        <div className="flex flex-col items-center justify-center py-12 text-slate-400">
            <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-3">
                <Bell size={26} className="opacity-40" />
            </div>
            <p className="text-sm font-medium">All caught up!</p>
            <p className="text-xs mt-0.5">No notifications right now.</p>
        </div>
    );
}

interface NotificationsPanelProps {
    onClose: () => void;
}

export function NotificationsPanel({ onClose }: NotificationsPanelProps) {
    const { notifications, markAllAsRead, clearAll } = useNotificationStore();
    const unreadCount = notifications.filter((n) => !n.read).length;

    const lowStockAlerts = notifications.filter((n) => n.type === 'low_stock');
    const expiryAlerts = notifications.filter((n) => n.type === 'expiry');
    const others = notifications.filter((n) => n.type !== 'low_stock' && n.type !== 'expiry');

    const Section = ({ title, items, icon: Icon, color }: { title: string; items: Notification[]; icon: React.ElementType; color: string }) => (
        items.length === 0 ? null : (
            <>
                <div className="px-4 py-2 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                    <Icon size={13} className={color} />
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{title}</span>
                    <span className="ml-auto text-xs font-bold bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-1.5 py-0.5 rounded-full">{items.length}</span>
                </div>
                {items.map((n) => <NotificationItem key={n.id} notification={n} onClose={onClose} />)}
            </>
        )
    );

    return (
        <>
            {/* Backdrop */}
            <div className="fixed inset-0 z-30" onClick={onClose} />

            {/* Panel */}
            <div className="absolute right-0 top-12 z-40 w-80 sm:w-96 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-100 dark:border-slate-700">
                    <div className="flex items-center gap-2">
                        <Bell size={18} className="text-slate-700 dark:text-white" />
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Notifications</h3>
                        {unreadCount > 0 && (
                            <span className="text-xs font-bold bg-blue-600 text-white px-1.5 py-0.5 rounded-full">
                                {unreadCount}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-1">
                        {unreadCount > 0 && (
                            <button
                                onClick={markAllAsRead}
                                className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                                title="Mark all as read"
                            >
                                <CheckCheck size={14} />
                                Mark all read
                            </button>
                        )}
                        {notifications.length > 0 && (
                            <button
                                onClick={clearAll}
                                className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                title="Clear all"
                            >
                                <Trash2 size={14} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Grouped Notifications */}
                <div className="max-h-[calc(100vh-200px)] sm:max-h-[480px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700/50">
                    {notifications.length === 0 ? (
                        <EmptyState />
                    ) : (
                        <>
                            <Section title="Low Stock" items={lowStockAlerts} icon={Package} color="text-amber-500" />
                            <Section title="Expiring Soon" items={expiryAlerts} icon={AlertCircle} color="text-orange-500" />
                            <Section title="Other" items={others} icon={Bell} color="text-blue-500" />
                        </>
                    )}
                </div>
            </div>
        </>
    );
}
