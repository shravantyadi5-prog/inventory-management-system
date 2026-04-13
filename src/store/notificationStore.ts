import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type NotificationType = 'low_stock' | 'expiry' | 'new_order' | 'team' | 'system';

export interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
    itemId?: string; // link back to inventory item, if applicable
}

interface NotificationState {
    notifications: Notification[];
    addNotification: (n: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
    dismissNotification: (id: string) => void;
    clearAll: () => void;
    // Called by inventory observers to upsert/remove auto-alerts
    syncInventoryAlerts: (alerts: Array<Omit<Notification, 'timestamp' | 'read'>>) => void;
}

export const useNotificationStore = create<NotificationState>()(
    persist(
        (set) => ({
            notifications: [],

            addNotification: (n) => {
                set((state) => ({
                    notifications: [
                        {
                            ...n,
                            id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                            timestamp: new Date().toISOString(),
                            read: false,
                        },
                        ...state.notifications,
                    ],
                }));
            },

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

            /**
             * Upserts auto-generated inventory alerts.
             * - If an alert with a matching id already exists, it is kept as-is (preserves read state).
             * - Stale auto-alerts that no longer apply are removed.
             * - Genuinely new alerts are prepended as unread.
             */
            syncInventoryAlerts: (alerts) => {
                set((state) => {
                    const autoIds = new Set(alerts.map((a) => a.id));
                    // Remove stale auto-alerts (low_stock / expiry) not in the new set
                    const manual = state.notifications.filter(
                        (n) => (n.type !== 'low_stock' && n.type !== 'expiry') || autoIds.has(n.id)
                    );
                    const existingIds = new Set(manual.map((n) => n.id));

                    const newAlerts: Notification[] = alerts
                        .filter((a) => !existingIds.has(a.id))
                        .map((a) => ({
                            ...a,
                            timestamp: new Date().toISOString(),
                            read: false,
                        }));

                    return { notifications: [...newAlerts, ...manual] };
                });
            },
        }),
        { name: 'stockflow-notifications' }
    )
);
