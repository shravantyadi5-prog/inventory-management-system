import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import {
    ArrowRight, Box, BarChart3, Scan, Zap,
    ShieldCheck, Globe, Users, CheckCircle2, Menu, X,
    TrendingUp, Star, Package, Bell
} from 'lucide-react';

// ── Scroll-reveal wrapper ────────────────────────────────────────────────────
function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55, delay, ease: 'easeOut' }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

// ── Stat counter pill ────────────────────────────────────────────────────────
function StatPill({ value, label, icon: Icon }: { value: string; label: string; icon: React.ElementType }) {
    return (
        <div className="flex flex-col items-center gap-1 px-6 py-4 bg-slate-800/60 border border-slate-700/60 rounded-2xl backdrop-blur-sm">
            <Icon size={18} className="text-blue-400 mb-0.5" />
            <span className="text-2xl sm:text-3xl font-black text-white tracking-tight">{value}</span>
            <span className="text-xs text-slate-400 font-medium text-center leading-tight">{label}</span>
        </div>
    );
}

export default function LandingPage() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-slate-900 text-white overflow-x-hidden selection:bg-blue-500/30">

            {/* ── Navbar ── */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
                <div className="container mx-auto px-4 sm:px-6 py-3 flex justify-between items-center">
                    <Link to="/" className="flex items-center gap-2">
                        <img src="/logo.png" alt="StockFlow Logo" className="h-10 sm:h-14 w-auto" />
                    </Link>
                    <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
                        {[['#features', 'Features'], ['#how-it-works', 'How it Works'], ['#testimonials', 'Customers']].map(([href, label]) => (
                            <a key={href} href={href} className="relative group hover:text-white transition-colors">
                                {label}
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 group-hover:w-full transition-all duration-300 rounded-full" />
                            </a>
                        ))}
                    </div>
                    <div className="hidden md:flex items-center gap-3">
                        <Link to="/login" className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">Log In</Link>
                        <Link to="/signup" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-full font-semibold text-sm transition-all shadow-lg shadow-blue-600/30 hover:shadow-blue-600/50 hover:-translate-y-0.5">
                            Get Started
                        </Link>
                    </div>
                    <button className="md:hidden p-2 text-slate-300 hover:text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                        {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                </div>
                <AnimatePresence>
                    {mobileMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="md:hidden bg-slate-900 border-t border-slate-800 overflow-hidden"
                        >
                            <div className="flex flex-col p-4 gap-2">
                                {[['#features', 'Features'], ['#how-it-works', 'How it Works'], ['#testimonials', 'Customers']].map(([href, label]) => (
                                    <a key={href} href={href} onClick={() => setMobileMenuOpen(false)}
                                        className="px-4 py-3 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors">{label}</a>
                                ))}
                                <hr className="border-slate-800 my-1" />
                                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors">Log In</Link>
                                <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-sm font-bold text-center bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors">Get Started →</Link>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </nav>

            {/* ── Hero ── */}
            <section className="relative pt-28 sm:pt-36 lg:pt-44 pb-10 lg:pb-24 overflow-hidden">
                {/* Multi-layer background glows */}
                <div className="absolute -top-20 left-1/4 w-[500px] h-[500px] bg-blue-700/15 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-purple-700/10 rounded-full blur-[100px] pointer-events-none" />

                <div className="container mx-auto px-4 sm:px-6 relative z-10">
                    <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">

                        {/* Text Column */}
                        <div className="w-full lg:w-1/2 space-y-6 text-center lg:text-left">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.4 }}
                                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs sm:text-sm font-semibold"
                            >
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
                                </span>
                                Now with AI-Powered Forecasting
                            </motion.div>

                            <motion.h1
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.1 }}
                                className="text-4xl sm:text-5xl lg:text-[4.25rem] font-black leading-[1.1] tracking-tight"
                            >
                                Inventory management —{' '}
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400">
                                    reimagined for speed.
                                </span>
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.2 }}
                                className="text-base sm:text-lg text-slate-400 max-w-lg mx-auto lg:mx-0 leading-relaxed"
                            >
                                Ditch the spreadsheets. StockFlow gives you real-time tracking, barcode scanning, and predictive analytics in one beautiful dashboard.
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.35 }}
                                className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start"
                            >
                                <Link to="/signup" className="group px-7 py-3.5 bg-white text-slate-900 rounded-full font-bold flex items-center justify-center gap-2 hover:bg-blue-50 transition-all shadow-xl shadow-white/10 text-sm sm:text-base">
                                    Get Started for Free
                                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </Link>
                                <a href="#features" className="px-7 py-3.5 bg-slate-800 border border-slate-700 hover:border-slate-600 text-white rounded-full font-bold flex items-center justify-center gap-2 hover:bg-slate-700/80 transition-all text-sm sm:text-base">
                                    See Features
                                </a>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.7 }}
                                className="flex items-center justify-center lg:justify-start gap-5 text-slate-500 text-xs font-medium flex-wrap"
                            >
                                <div className="flex items-center gap-1.5"><ShieldCheck size={13} className="text-emerald-500" /> No credit card required</div>
                                <div className="flex items-center gap-1.5"><Zap size={13} className="text-emerald-500" /> Setup in under 2 minutes</div>
                                <div className="flex items-center gap-1.5"><Users size={13} className="text-emerald-500" /> Free for small teams</div>
                            </motion.div>
                        </div>

                        {/* Hero Visual */}
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.9, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
                            className="w-full lg:w-1/2 relative max-w-lg mx-auto lg:max-w-none"
                        >
                            {/* Glow ring around card */}
                            <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-blue-500/30 via-purple-500/20 to-emerald-500/20 blur-sm pointer-events-none" />

                            <div className="relative bg-slate-950/80 backdrop-blur-xl border border-slate-700/60 rounded-2xl p-4 sm:p-6 shadow-2xl">
                                {/* Browser chrome */}
                                <div className="flex items-center justify-between mb-5 border-b border-slate-700/50 pb-3">
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-3 h-3 rounded-full bg-red-500/80" />
                                        <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                                        <div className="w-3 h-3 rounded-full bg-green-500/80" />
                                    </div>
                                    <div className="flex items-center gap-2 px-3 py-1 bg-slate-800 rounded-full">
                                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                        <div className="h-1.5 w-24 sm:w-32 bg-slate-600 rounded-full" />
                                    </div>
                                    <div className="w-16" />
                                </div>

                                {/* Stat chips row */}
                                <div className="flex gap-2 mb-4">
                                    {[
                                        { label: 'In Stock', value: '2,847', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                                        { label: 'Low Alert', value: '12', color: 'text-amber-400', bg: 'bg-amber-500/10' },
                                        { label: 'Value', value: '$84k', color: 'text-blue-400', bg: 'bg-blue-500/10' },
                                    ].map(({ label, value, color, bg }) => (
                                        <div key={label} className={`flex-1 p-2 ${bg} rounded-lg text-center`}>
                                            <div className={`text-xs font-bold ${color}`}>{value}</div>
                                            <div className="text-[10px] text-slate-500 mt-0.5">{label}</div>
                                        </div>
                                    ))}
                                </div>

                                {/* Mock bar chart */}
                                <div className="flex gap-3 mb-4">
                                    <div className="flex-1 h-24 bg-gradient-to-br from-blue-500/10 to-purple-500/5 rounded-xl border border-slate-700/40 flex items-end p-3 gap-1.5">
                                        {[35, 65, 42, 88, 55, 76, 50, 90].map((h, i) => (
                                            <div key={i} className="flex-1 rounded-t opacity-70"
                                                style={{
                                                    height: `${h}%`,
                                                    background: i === 7
                                                        ? 'linear-gradient(to top, #6366f1, #818cf8)'
                                                        : 'linear-gradient(to top, #3b82f6, #60a5fa)'
                                                }} />
                                        ))}
                                    </div>
                                    <div className="w-1/3 flex flex-col gap-2">
                                        <div className="flex-1 bg-slate-800/80 rounded-xl border border-slate-700/40 p-2.5 flex flex-col justify-center">
                                            <div className="text-[9px] text-slate-500 uppercase font-bold tracking-wider mb-1">Revenue</div>
                                            <div className="text-sm font-black text-emerald-400">+18.4%</div>
                                        </div>
                                        <div className="flex-1 bg-slate-800/80 rounded-xl border border-slate-700/40 p-2.5 flex flex-col justify-center">
                                            <div className="text-[9px] text-slate-500 uppercase font-bold tracking-wider mb-1">Turnover</div>
                                            <div className="text-sm font-black text-blue-400">4.2×</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Mock inventory rows */}
                                <div className="space-y-1.5">
                                    {[
                                        { label: 'Widget Pro Max', sku: 'SKU-001', pct: 88, color: 'bg-emerald-500' },
                                        { label: 'USB-C Hub 8-Port', sku: 'SKU-047', pct: 42, color: 'bg-amber-500' },
                                        { label: 'Laptop Stand Adj.', sku: 'SKU-091', pct: 19, color: 'bg-red-500' },
                                    ].map(({ label, sku, pct, color }) => (
                                        <div key={sku} className="flex items-center gap-2.5 px-3 py-2 bg-slate-800/60 rounded-lg">
                                            <div className="w-5 h-5 rounded bg-slate-700 flex-shrink-0 flex items-center justify-center">
                                                <Package size={10} className="text-slate-400" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-[11px] font-medium text-white truncate">{label}</div>
                                                <div className="w-full bg-slate-700 rounded-full h-1 mt-1">
                                                    <div className={`${color} h-1 rounded-full`} style={{ width: `${pct}%` }} />
                                                </div>
                                            </div>
                                            <div className="text-[10px] font-mono text-slate-500 flex-shrink-0">{pct}%</div>
                                        </div>
                                    ))}
                                </div>

                                {/* Floating badge: scan success */}
                                <motion.div
                                    animate={{ y: [0, -8, 0] }}
                                    transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                                    className="hidden sm:flex absolute -right-5 top-20 bg-white text-slate-900 px-3 py-2.5 rounded-xl shadow-2xl items-center gap-2.5"
                                >
                                    <div className="p-1.5 bg-emerald-100 text-emerald-600 rounded-lg flex-shrink-0"><Scan size={15} /></div>
                                    <div>
                                        <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Scan Complete</div>
                                        <div className="font-bold text-xs">Item #4029 Added</div>
                                    </div>
                                </motion.div>

                                {/* Floating badge: low stock alert */}
                                <motion.div
                                    animate={{ y: [0, 8, 0] }}
                                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
                                    className="hidden sm:flex absolute -left-5 bottom-14 bg-amber-50 border border-amber-200 text-slate-900 px-3 py-2.5 rounded-xl shadow-xl items-center gap-2.5"
                                >
                                    <div className="p-1.5 bg-amber-100 text-amber-600 rounded-lg flex-shrink-0"><Bell size={14} /></div>
                                    <div>
                                        <div className="text-[9px] font-bold text-amber-600 uppercase tracking-wider">Low Stock</div>
                                        <div className="font-bold text-xs text-slate-800">Reorder Widget Pro</div>
                                    </div>
                                </motion.div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ── Social Proof Stats Bar ── */}
            <section className="pb-16 sm:pb-20">
                <div className="container mx-auto px-4 sm:px-6">
                    <Reveal>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                            <StatPill value="12,000+" label="Items tracked daily" icon={Package} />
                            <StatPill value="500+" label="Warehouses worldwide" icon={Globe} />
                            <StatPill value="99.9%" label="Uptime guaranteed" icon={ShieldCheck} />
                            <StatPill value="4.8 ★" label="Average rating" icon={TrendingUp} />
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* ── Features Grid ── */}
            <section id="features" className="py-16 sm:py-24 bg-slate-800/30 scroll-mt-20">
                <div className="container mx-auto px-4 sm:px-6">
                    <Reveal className="text-center mb-14">
                        <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-widest text-blue-400 bg-blue-500/10 border border-blue-500/20 rounded-full mb-4">Features</span>
                        <h2 className="text-2xl sm:text-4xl font-black mb-4">Everything you need to<br className="hidden sm:block" /> scale your operations.</h2>
                        <p className="text-slate-400 max-w-xl mx-auto text-sm sm:text-base">Powerful tools designed for the warehouse floor and the boardroom.</p>
                    </Reveal>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {[
                            { icon: Scan, title: 'Mobile Barcode Scanner', desc: 'Turn any smartphone into an industrial-grade scanner. Supports QR, UPC, and Code128.', color: 'text-blue-400', bg: 'bg-blue-400/10' },
                            { icon: BarChart3, title: 'Real-time Analytics', desc: 'Visualize stock trends, value distribution, and movement velocity instantly.', color: 'text-purple-400', bg: 'bg-purple-400/10' },
                            { icon: ShieldCheck, title: 'Audit Trails', desc: 'Every action is logged. Know exactly who moved what and when.', color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
                            { icon: Users, title: 'Supplier Management', desc: 'Keep all your vendor contacts and order histories in one digital rolodex.', color: 'text-amber-400', bg: 'bg-amber-400/10' },
                            { icon: Zap, title: 'Low Stock Alerts', desc: 'Get notified before you run out. Set custom thresholds for every SKU.', color: 'text-red-400', bg: 'bg-red-400/10' },
                            { icon: Globe, title: 'Cloud Sync', desc: 'Access your inventory from anywhere. Data is encrypted and backed up daily.', color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
                        ].map((props, i) => (
                            <Reveal key={props.title} delay={i * 0.07}>
                                <FeatureCard {...props} />
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── How It Works ── */}
            <section id="how-it-works" className="py-16 sm:py-24 relative scroll-mt-20">
                <div className="container mx-auto px-4 sm:px-6">
                    <div className="flex flex-col md:flex-row items-center gap-12 md:gap-16">
                        <div className="w-full md:w-1/2">
                            <Reveal>
                                <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-widest text-purple-400 bg-purple-500/10 border border-purple-500/20 rounded-full mb-5">How it Works</span>
                                <h2 className="text-2xl sm:text-4xl font-black mb-10">Simple enough for<br /> anyone to use.</h2>
                            </Reveal>
                            <div className="space-y-8">
                                {[
                                    { num: '01', title: 'Connect', desc: 'Sign up and import your existing inventory via CSV or start fresh in minutes.' },
                                    { num: '02', title: 'Track', desc: 'Use the mobile app to scan items in and out as they move through your warehouse.' },
                                    { num: '03', title: 'Optimize', desc: "Let our AI analyze your usage patterns and suggest reorders before you run out." },
                                ].map(({ num, title, desc }, i) => (
                                    <Reveal key={num} delay={i * 0.12}>
                                        <Step number={num} title={title} desc={desc} />
                                    </Reveal>
                                ))}
                            </div>
                        </div>
                        <div className="w-full md:w-1/2 relative">
                            <div className="absolute inset-0 bg-blue-500/15 blur-[80px] rounded-full pointer-events-none" />
                            <div className="grid grid-cols-2 gap-4 relative z-10">
                                <Reveal delay={0.1}>
                                    <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 mt-8 hover:border-blue-500/40 transition-colors">
                                        <div className="w-10 h-10 bg-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center mb-3"><Box /></div>
                                        <div className="h-2 w-16 bg-slate-600 rounded mb-2" />
                                        <div className="h-2 w-24 bg-slate-700 rounded" />
                                    </div>
                                </Reveal>
                                <Reveal delay={0.2}>
                                    <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 hover:border-purple-500/40 transition-colors">
                                        <div className="w-10 h-10 bg-purple-500/20 text-purple-400 rounded-xl flex items-center justify-center mb-3"><BarChart3 /></div>
                                        <div className="h-2 w-16 bg-slate-600 rounded mb-2" />
                                        <div className="h-2 w-24 bg-slate-700 rounded" />
                                    </div>
                                </Reveal>
                                <Reveal delay={0.3} className="col-span-2 mx-4 sm:mx-6">
                                    <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 hover:border-emerald-500/40 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-emerald-500/20 text-emerald-400 rounded-xl flex items-center justify-center flex-shrink-0"><CheckCircle2 /></div>
                                            <div>
                                                <div className="text-white font-bold text-sm">System Optimized</div>
                                                <div className="text-slate-400 text-xs mt-0.5">Efficiency up by 24% this quarter</div>
                                            </div>
                                        </div>
                                    </div>
                                </Reveal>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Testimonials ── */}
            <section id="testimonials" className="py-16 sm:py-24 bg-slate-800/30 scroll-mt-20">
                <div className="container mx-auto px-4 sm:px-6">
                    <Reveal className="text-center mb-12">
                        <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full mb-4">Testimonials</span>
                        <h2 className="text-2xl sm:text-3xl font-black">Trusted by modern warehouses</h2>
                    </Reveal>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                        {[
                            { quote: "I used to spend 4 hours a week on inventory. With StockFlow, it takes 15 minutes.", author: "Sarah Jenkins", role: "Operations Manager, LogiCorp", initials: "SJ", delay: 0 },
                            { quote: "The mobile scanner is a game changer. We don't need expensive handhelds anymore.", author: "Marcus Chen", role: "Warehouse Lead, BuildRight", initials: "MC", delay: 0.1 },
                            { quote: "Finally, software that doesn't look like it was built in 1995. Beautiful and fast.", author: "Elena Rodriguez", role: "CTO, FreshFoods", initials: "ER", delay: 0.2 },
                        ].map((t) => (
                            <Reveal key={t.author} delay={t.delay}>
                                <Testimonial {...t} />
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA ── */}
            <section className="py-20 sm:py-28 relative overflow-hidden">
                {/* Radial glow */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-700/20 via-transparent to-transparent pointer-events-none" />
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent" />

                <div className="container mx-auto px-4 sm:px-6 relative z-10 text-center">
                    <Reveal>
                        <h2 className="text-3xl sm:text-5xl font-black mb-5">Ready to modernize?</h2>
                        <p className="text-base sm:text-xl text-slate-400 mb-10 max-w-xl mx-auto">
                            Join 500+ warehouses optimizing their supply chain with AI-driven insights.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link to="/signup" className="group inline-flex items-center justify-center gap-2 px-10 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold text-base sm:text-lg transition-all shadow-2xl shadow-blue-600/30 hover:shadow-blue-600/50 hover:-translate-y-1">
                                Start for Free <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <Link to="/login" className="inline-flex items-center justify-center px-10 py-4 bg-slate-800 border border-slate-700 hover:border-slate-600 text-white rounded-full font-bold text-base sm:text-lg transition-all hover:bg-slate-700">
                                Sign In
                            </Link>
                        </div>
                        <p className="mt-6 text-sm text-slate-500">No credit card needed · Cancel anytime</p>
                    </Reveal>
                </div>
            </section>

            {/* ── Footer ── */}
            <footer className="bg-slate-950 border-t border-slate-800/60 py-12 text-slate-500 text-sm">
                <div className="container mx-auto px-4 sm:px-6">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-6 mb-8">
                        <img src="/logo.png" alt="StockFlow Logo" className="h-8 w-auto brightness-0 invert opacity-50" />
                        <div className="flex gap-6 text-xs font-medium">
                            <a href="#features" className="hover:text-white transition-colors">Features</a>
                            <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
                            <a href="#" className="hover:text-white transition-colors">Privacy</a>
                            <a href="#" className="hover:text-white transition-colors">Terms</a>
                        </div>
                        <div className="flex gap-3">
                            <Link to="/login" className="px-4 py-1.5 text-xs font-semibold border border-slate-700 hover:border-slate-500 rounded-full transition-colors hover:text-white">Log In</Link>
                            <Link to="/signup" className="px-4 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-full transition-colors">Get Started</Link>
                        </div>
                    </div>
                    <div className="border-t border-slate-800/60 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
                        <span>© 2025 StockFlow Inc. All rights reserved.</span>
                        <span>Made with ♥ for inventory teams everywhere</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}

// ── Sub-components ───────────────────────────────────────────────────────────

function FeatureCard({ icon: Icon, title, desc, color, bg }: { icon: React.ElementType; title: string; desc: string; color: string; bg: string }) {
    return (
        <motion.div
            whileHover={{ y: -5, scale: 1.01 }}
            transition={{ type: 'spring', stiffness: 300 }}
            className="p-6 sm:p-7 bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl hover:border-slate-600/80 transition-colors group cursor-default h-full"
        >
            <div className={`w-12 h-12 ${bg} ${color} rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                <Icon size={22} />
            </div>
            <h3 className="text-base sm:text-lg font-bold mb-2 text-white group-hover:text-blue-300 transition-colors">{title}</h3>
            <p className="text-slate-400 leading-relaxed text-sm">{desc}</p>
        </motion.div>
    );
}

function Step({ number, title, desc }: { number: string; title: string; desc: string }) {
    return (
        <div className="flex gap-5 group">
            <div className="flex-shrink-0 w-11 h-11 rounded-full border-2 border-blue-500/30 bg-blue-500/5 flex items-center justify-center font-mono font-black text-blue-400 text-sm group-hover:border-blue-500/60 group-hover:bg-blue-500/10 transition-all">{number}</div>
            <div className="pt-1.5">
                <h3 className="text-base sm:text-lg font-bold mb-1 text-white">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </div>
        </div>
    );
}

function Testimonial({ quote, author, role, initials, delay: _delay }: { quote: string; author: string; role: string; initials: string; delay?: number }) {
    return (
        <div className="p-6 sm:p-7 bg-slate-900 rounded-2xl border border-slate-800 hover:border-slate-700 transition-colors h-full flex flex-col">
            {/* Stars */}
            <div className="flex gap-0.5 mb-4">
                {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
                ))}
            </div>
            <p className="text-slate-300 mb-6 text-sm sm:text-base leading-relaxed flex-1">"{quote}"</p>
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-black flex-shrink-0">
                    {initials}
                </div>
                <div>
                    <div className="font-bold text-white text-sm">{author}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{role}</div>
                </div>
            </div>
        </div>
    );
}
