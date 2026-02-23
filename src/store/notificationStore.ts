import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type NotificationType = 'low_stock' | 'new_order' | 'team' | 'system';

export interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
}

interface NotificationState {
    notifications: Notification[];
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
    dismissNotification: (id: string) => void;
    clearAll: () => void;
}

const DEFAULT_NOTIFICATIONS: Notification[] = [
    {
        id: 'notif_1',
        type: 'low_stock',
        title: 'Low Stock Alert',
        message: 'Item "USB-C Cable 2m" is below the reorder threshold (3 remaining).',
        timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 min ago
        read: false,
    },
    {
        id: 'notif_2',
        type: 'team',
        title: 'New Team Member',
        message: 'A new team member has been added to your workspace.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1 hr ago
        read: false,
    },
    {
        id: 'notif_3',
        type: 'system',
        title: 'Forecast Updated',
        message: 'AI forecasting has been recalculated based on the latest inventory data.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), // 3 hrs ago
        read: true,
    },
    {
        id: 'notif_4',
        type: 'low_stock',
        title: 'Low Stock Alert',
        message: 'Item "Ethernet Cable Cat6" is critically low (1 remaining).',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), // 5 hrs ago
        read: false,
    },
];

export const useNotificationStore = create<NotificationState>()(
    persist(
        (set) => ({
            notifications: DEFAULT_NOTIFICATIONS,

            markAsRead: (id) => {
                set((state) => ({
                    notifications: state.notifications.map((n) =>
                        n.id === id ? { ...n, read: true } : n
                    ),
                }));
            },

            markAllAsRead: () => {
                set((state) => ({
                    notifications: state.notifications.map((n) => ({ ...n, read: true })),
                }));
            },

            dismissNotification: (id) => {
                set((state) => ({
                    notifications: state.notifications.filter((n) => n.id !== id),
                }));
            },

            clearAll: () => {
                set({ notifications: [] });
            },
        }),
        { name: 'stockflow-notifications' }
    )
);
