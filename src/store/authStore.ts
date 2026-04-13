import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'Admin' | 'Manager' | 'Staff';

export interface User {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    role: UserRole;
    status: 'Active' | 'Inactive';
    joinedAt: string;
    workspaceId: string; // Scopes the user to a workspace
}

export interface Workspace {
    id: string;
    name: string;          // Company/team name
    createdAt: string;
    ownerId: string;
}

interface AuthState {
    user: User | null;
    workspace: Workspace | null;
    users: User[];         // All users in all workspaces (mock global DB)
    workspaces: Workspace[]; // All workspaces
    isAuthenticated: boolean;

    // Auth Actions
    login: (email: string) => Promise<boolean>;
    logout: () => void;
    signup: (email: string, name: string, companyName?: string) => void;

    // Team Management Actions (scoped to current workspace)
    addUser: (user: Omit<User, 'id' | 'joinedAt' | 'avatar' | 'workspaceId'>) => void;
    removeUser: (id: string) => void;
    updateUserRole: (id: string, role: UserRole) => void;
    updateUser: (id: string, updates: Partial<Pick<User, 'name' | 'email'>>) => void;
    updateWorkspace: (id: string, updates: Partial<Pick<Workspace, 'name'>>) => void;

    // Helpers
    getWorkspaceUsers: () => User[];
}

// ─── Default demo workspace ───────────────────────────────────────────────────
const DEFAULT_WORKSPACE: Workspace = {
    id: 'ws_default',
    name: 'StockFlow HQ',
    createdAt: new Date().toISOString(),
    ownerId: 'user_admin_01',
};

const DEFAULT_ADMIN: User = {
    id: 'user_admin_01',
    name: 'Admin User',
    email: 'admin@stockflow.com',
    role: 'Admin',
    status: 'Active',
    joinedAt: new Date().toISOString(),
    workspaceId: 'ws_default',
    avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=0D8ABC&color=fff',
};

// ─── Store ────────────────────────────────────────────────────────────────────
export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            workspace: null,
            users: [DEFAULT_ADMIN],
            workspaces: [DEFAULT_WORKSPACE],
            isAuthenticated: false,

            // ── Login: find user across all workspaces and set their workspace ──
            login: async (email) => {
                await new Promise((resolve) => setTimeout(resolve, 800));

                const existingUser = get().users.find(
                    (u) => u.email.toLowerCase() === email.toLowerCase()
                );

                if (existingUser) {
                    const userWorkspace =
                        get().workspaces.find((w) => w.id === existingUser.workspaceId) || null;

                    set({ user: existingUser, workspace: userWorkspace, isAuthenticated: true });
                    return true;
                }
                return false;
            },

            // ── Signup: always create a NEW workspace for this person ──────────
            signup: (email, name, companyName) => {
                const workspaceId = `ws_${Date.now()}`;
                const userId = `user_${Date.now()}`;

                const newWorkspace: Workspace = {
                    id: workspaceId,
                    name: companyName || `${name}'s Workspace`,
                    createdAt: new Date().toISOString(),
                    ownerId: userId,
                };

                const newUser: User = {
                    id: userId,
                    name,
                    email,
                    role: 'Admin',
                    status: 'Active',
                    workspaceId,
                    joinedAt: new Date().toISOString(),
                    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`,
                };

                set((state) => ({
                    users: [...state.users, newUser],
                    workspaces: [...state.workspaces, newWorkspace],
                    user: newUser,
                    workspace: newWorkspace,
                    isAuthenticated: true,
                }));
            },

            logout: () => {
                set({ user: null, workspace: null, isAuthenticated: false });
            },

            // ── Invite/Add user to THE CURRENT workspace ──────────────────────
            addUser: (userData) => {
                const currentWorkspaceId = get().user?.workspaceId;
                if (!currentWorkspaceId) return;

                const newUser: User = {
                    id: `user_${Date.now()}`,
                    ...userData,
                    workspaceId: currentWorkspaceId,
                    joinedAt: new Date().toISOString(),
                    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=random`,
                };

                set((state) => ({
                    users: [...state.users, newUser],
                }));
            },

            removeUser: (id) => {
                set((state) => ({
                    users: state.users.filter((u) => u.id !== id),
                }));
            },

            updateUserRole: (id, role) => {
                set((state) => ({
                    users: state.users.map((u) => (u.id === id ? { ...u, role } : u)),
                    user: state.user?.id === id ? { ...state.user!, role } : state.user,
                }));
            },

            updateUser: (id, updates) => {
                set((state) => ({
                    users: state.users.map((u) => (u.id === id ? { ...u, ...updates } : u)),
                    user: state.user?.id === id ? { ...state.user!, ...updates } : state.user,
                }));
            },

            updateWorkspace: (id, updates) => {
                set((state) => ({
                    workspaces: state.workspaces.map((w) => (w.id === id ? { ...w, ...updates } : w)),
                    workspace: state.workspace?.id === id ? { ...state.workspace!, ...updates } : state.workspace,
                }));
            },

            // ── Return only users in the same workspace ────────────────────────
            getWorkspaceUsers: () => {
                const workspaceId = get().user?.workspaceId;
                if (!workspaceId) return [];
                return get().users.filter((u) => u.workspaceId === workspaceId);
            },
        }),
        { name: 'stockflow-auth-storage' }
    )
);
