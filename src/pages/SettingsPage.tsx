import { useState, useEffect } from 'react';
import {
    User, Bell, Trash2, Save, Moon, Building2, Check, AlertTriangle,
    Shield, Palette, ChevronRight
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

// ── Toggle Switch ────────────────────────────────────────────────────────────
function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={() => onChange(!checked)}
            className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 outline-none ${checked ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-600'}`}
        >
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
        </button>
    );
}

// ── Section Wrapper ──────────────────────────────────────────────────────────
function Section({ id, icon: Icon, title, children }: { id?: string; icon: React.ElementType; title: string; children: React.ReactNode }) {
    return (
        <div id={id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden scroll-mt-24">
            <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
                <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <Icon size={16} className="text-blue-600 dark:text-blue-400" />
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{title}</h2>
            </div>
            <div className="p-6">{children}</div>
        </div>
    );
}

// ── Field ────────────────────────────────────────────────────────────────────
function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
    return (
        <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">{label}</label>
            {hint && <p className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">{hint}</p>}
            {children}
        </div>
    );
}

const INPUT = "w-full px-4 py-2.5 border border-slate-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-colors text-sm";
const INPUT_DISABLED = "w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-500 cursor-not-allowed text-sm";

// ── Main Page ────────────────────────────────────────────────────────────────
export default function SettingsPage() {
    const { user, workspace, updateUser, updateWorkspace } = useAuthStore();

    // Workspace form
    const [wsName, setWsName] = useState(workspace?.name || '');
    const [wsSaved, setWsSaved] = useState(false);

    // Profile form
    const [userName, setUserName] = useState(user?.name || '');
    const [userEmail, setUserEmail] = useState(user?.email || '');
    const [profileSaved, setProfileSaved] = useState(false);

    // Notifications
    const [notifs, setNotifs] = useState({ lowStock: true, expiry: true, newSupplier: false });

    // Sync if auth changes
    useEffect(() => { setWsName(workspace?.name || ''); }, [workspace?.name]);
    useEffect(() => { setUserName(user?.name || ''); setUserEmail(user?.email || ''); }, [user]);

    // Scroll to hash anchor
    useEffect(() => {
        if (window.location.hash) {
            document.querySelector(window.location.hash)?.scrollIntoView({ behavior: 'smooth' });
        }
    }, []);

    const handleSaveWorkspace = () => {
        if (!workspace || !wsName.trim()) return;
        updateWorkspace(workspace.id, { name: wsName.trim() });
        setWsSaved(true);
        setTimeout(() => setWsSaved(false), 2000);
    };

    const handleSaveProfile = () => {
        if (!user || !userName.trim()) return;
        updateUser(user.id, { name: userName.trim(), email: userEmail.trim() });
        setProfileSaved(true);
        setTimeout(() => setProfileSaved(false), 2000);
    };

    const handleReset = () => {
        if (window.confirm('Reset ALL data? This cannot be undone.')) {
            localStorage.clear();
            window.location.href = '/';
        }
    };

    return (
        <div className="space-y-6 max-w-3xl">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">Settings</h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Manage your workspace, profile, and preferences</p>
            </div>

            {/* Quick-nav breadcrumbs on desktop */}
            <div className="hidden sm:flex items-center gap-1 text-xs text-slate-400 flex-wrap">
                {['Workspace', 'Profile', 'Notifications', 'Theme', 'Danger Zone'].map((label, i, arr) => (
                    <span key={label} className="flex items-center gap-1">
                        <a href={`#${label.toLowerCase().replace(' ', '-')}`} className="hover:text-blue-500 transition-colors">{label}</a>
                        {i < arr.length - 1 && <ChevronRight size={12} />}
                    </span>
                ))}
            </div>

            {/* ── Workspace ── */}
            <Section id="workspace" icon={Building2} title="Workspace">
                <div className="space-y-4">
                    <Field label="Workspace Name" hint="This appears in the header badge and is used to identify your organization.">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={wsName}
                                onChange={(e) => setWsName(e.target.value)}
                                placeholder="e.g. StockFlow HQ"
                                className={INPUT}
                                onKeyDown={(e) => e.key === 'Enter' && handleSaveWorkspace()}
                            />
                            <button
                                onClick={handleSaveWorkspace}
                                disabled={!wsName.trim() || wsName === workspace?.name}
                                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all flex-shrink-0 ${wsSaved
                                        ? 'bg-emerald-500 text-white'
                                        : 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 disabled:cursor-not-allowed'
                                    }`}
                            >
                                {wsSaved ? <><Check size={15} /> Saved!</> : <><Save size={15} /> Save</>}
                            </button>
                        </div>
                    </Field>
                    <Field label="Workspace ID">
                        <input type="text" value={workspace?.id || ''} disabled className={INPUT_DISABLED} />
                    </Field>
                </div>
            </Section>

            {/* ── User Profile ── */}
            <Section id="profile" icon={User} title="User Profile">
                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Full Name">
                            <input
                                type="text"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                                className={INPUT}
                                placeholder="Your name"
                            />
                        </Field>
                        <Field label="Email">
                            <input
                                type="email"
                                value={userEmail}
                                onChange={(e) => setUserEmail(e.target.value)}
                                className={INPUT}
                                placeholder="you@example.com"
                            />
                        </Field>
                    </div>
                    <Field label="Role">
                        <input type="text" value={user?.role || 'Admin'} disabled className={INPUT_DISABLED} />
                    </Field>
                    <div className="flex justify-end pt-2">
                        <button
                            onClick={handleSaveProfile}
                            disabled={!userName.trim()}
                            className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${profileSaved
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 disabled:cursor-not-allowed'
                                }`}
                        >
                            {profileSaved ? <><Check size={15} /> Saved!</> : <><Save size={15} /> Save Profile</>}
                        </button>
                    </div>
                </div>
            </Section>

            {/* ── Notifications ── */}
            <Section id="notifications" icon={Bell} title="Notifications">
                <div className="space-y-1">
                    {([
                        { key: 'lowStock' as const, label: 'Low Stock Alerts', desc: 'Notified when items fall below their reorder threshold' },
                        { key: 'expiry' as const, label: 'Expiry Warnings', desc: 'Alerts 30 days before items expire' },
                        { key: 'newSupplier' as const, label: 'New Supplier Notifications', desc: 'Alerts when new suppliers are added to your workspace' },
                    ]).map(({ key, label, desc }) => (
                        <label key={key} className="flex items-center justify-between p-4 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors gap-4">
                            <div className="min-w-0">
                                <p className="font-semibold text-sm text-slate-900 dark:text-white">{label}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{desc}</p>
                            </div>
                            <Toggle checked={notifs[key]} onChange={(v) => setNotifs({ ...notifs, [key]: v })} />
                        </label>
                    ))}
                </div>
            </Section>

            {/* ── Theme ── */}
            <Section id="theme" icon={Palette} title="Appearance">
                <div className="flex items-start gap-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
                    <Moon size={20} className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">Dark / Light Mode</p>
                        <p className="text-sm text-blue-700 dark:text-blue-300 mt-0.5">
                            Use the <strong>Sun / Moon</strong> icon in the top-right header to toggle between themes. Your preference is saved automatically.
                        </p>
                    </div>
                </div>
            </Section>

            {/* ── Security ── */}
            <Section id="security" icon={Shield} title="Security">
                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-400">
                    Passwords and two-factor authentication are managed through your identity provider. Contact your administrator to update security settings.
                </div>
            </Section>

            {/* ── Danger Zone ── */}
            <div id="danger-zone" className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-2xl overflow-hidden">
                <div className="flex items-center gap-3 px-6 py-4 border-b border-red-100 dark:border-red-900 bg-red-50/50 dark:bg-red-950/30">
                    <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/40 flex items-center justify-center">
                        <AlertTriangle size={16} className="text-red-600 dark:text-red-400" />
                    </div>
                    <h2 className="text-base font-bold text-red-900 dark:text-red-200">Danger Zone</h2>
                </div>
                <div className="p-6">
                    <p className="text-sm text-red-700 dark:text-red-300 mb-4">
                        This will permanently delete all inventory, suppliers, purchase orders, and settings for your workspace. <strong>This cannot be undone.</strong>
                    </p>
                    <button
                        onClick={handleReset}
                        className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors shadow-sm"
                    >
                        <Trash2 size={17} />
                        Reset All Data
                    </button>
                </div>
            </div>
        </div>
    );
}
