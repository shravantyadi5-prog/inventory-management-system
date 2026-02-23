import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    ArrowRight,
    Box,
    BarChart3,
    Scan,
    Mic,
    Zap,
    ShieldCheck,
    Globe,
    Users,
    CheckCircle2
} from 'lucide-react';

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-slate-900 text-white overflow-hidden selection:bg-blue-500/30">
            {/* Navbar */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
                <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                    <Link to="/" className="flex items-center gap-2">
                        <img src="/logo.png" alt="StockFlow Logo" className="h-16 w-auto" />
                    </Link>
                    <div className="flex items-center gap-6">
                        <div className="hidden md:flex gap-6 text-sm font-medium text-slate-300">
                            <a href="#features" className="hover:text-white transition-colors">Features</a>
                            <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
                            <a href="#testimonials" className="hover:text-white transition-colors">Customers</a>
                        </div>
                        <div className="flex gap-4">
                            <Link to="/login" className="px-4 py-2 hover:text-white text-slate-300 transition-colors font-medium">Log In</Link>
                            <Link to="/signup" className="px-5 py-2 bg-blue-600 hover:bg-blue-500 rounded-full font-medium transition-all shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 transform hover:-translate-y-0.5">
                                Get Started
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
                <div className="container mx-auto px-6 relative z-10">
                    <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
                        <div className="lg:w-1/2 space-y-8 text-center lg:text-left">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium"
                            >
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                                </span>
                                Now with AI-Powered Forecasting
                            </motion.div>

                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6 }}
                                className="text-5xl lg:text-7xl font-bold leading-tight tracking-tight"
                            >
                                Inventory management <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400 animate-gradient-x">
                                    reimagined for speed.
                                </span>
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.2 }}
                                className="text-xl text-slate-400 max-w-lg mx-auto lg:mx-0 leading-relaxed"
                            >
                                Ditch the spreadsheets. StockFlow gives you real-time tracking, barcode scanning, and predictive analytics in one beautiful dashboard.
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.4 }}
                                className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
                            >
                                <Link to="/signup" className="px-8 py-4 bg-white text-slate-900 rounded-full font-bold flex items-center justify-center gap-2 hover:bg-blue-50 transition-colors shadow-xl shadow-white/5">
                                    Get Started <ArrowRight size={20} />
                                </Link>
                                <a href="#features" className="px-8 py-4 bg-slate-800 border border-slate-700 text-white rounded-full font-bold flex items-center justify-center gap-2 hover:bg-slate-700 transition-colors">
                                    Why StockFlow?
                                </a>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.8 }}
                                className="flex items-center justify-center lg:justify-start gap-6 pt-4 text-slate-500 text-sm font-medium"
                            >
                                <div className="flex items-center gap-2">
                                    <ShieldCheck size={16} className="text-emerald-500" /> Secure Cloud Storage
                                </div>
                                <div className="flex items-center gap-2">
                                    <Zap size={16} className="text-emerald-500" /> Instant Setup
                                </div>
                            </motion.div>
                        </div>

                        {/* Hero Visual */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, delay: 0.5 }}
                            className="lg:w-1/2 relative"
                        >
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[100px] -z-10"></div>

                            <div className="relative bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-2xl">
                                {/* Mock UI Header */}
                                <div className="flex items-center justify-between mb-8 border-b border-slate-700/50 pb-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                    </div>
                                    <div className="h-2 w-32 bg-slate-700 rounded-full"></div>
                                </div>

                                {/* Mock Chart */}
                                <div className="flex gap-4 mb-8">
                                    <div className="w-2/3 space-y-3">
                                        <div className="h-32 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl border border-slate-700/50 flex items-end p-4 gap-2">
                                            {[40, 70, 45, 90, 60, 80].map((h, i) => (
                                                <div key={i} className="flex-1 bg-blue-500 rounded-t-sm opacity-60" style={{ height: `${h}%` }}></div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="w-1/3 space-y-3">
                                        <div className="h-14 bg-slate-800 rounded-xl border border-slate-700/50 p-3">
                                            <div className="h-2 w-12 bg-slate-600 rounded-full mb-2"></div>
                                            <div className="h-4 w-20 bg-emerald-500 rounded-lg opacity-20"></div>
                                        </div>
                                        <div className="h-14 bg-slate-800 rounded-xl border border-slate-700/50 p-3">
                                            <div className="h-2 w-12 bg-slate-600 rounded-full mb-2"></div>
                                            <div className="h-4 w-16 bg-blue-500 rounded-lg opacity-20"></div>
                                        </div>
                                    </div>
                                </div>

                                {/* Floating Badge */}
                                <motion.div
                                    animate={{ y: [0, -10, 0] }}
                                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                    className="absolute -right-6 bottom-10 bg-white text-slate-900 p-4 rounded-xl shadow-xl flex items-center gap-3"
                                >
                                    <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                                        <Scan size={20} />
                                    </div>
                                    <div>
                                        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Scan Complete</div>
                                        <div className="font-bold">Item #4029 Added</div>
                                    </div>
                                </motion.div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section id="features" className="py-20 bg-slate-800/30 scroll-mt-20">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to <br />scale your operations.</h2>
                        <p className="text-slate-400 max-w-2xl mx-auto">
                            Powerful tools designed for the warehouse floor and the boardroom.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <FeatureCard
                            icon={Scan}
                            title="Mobile Barcode Scanner"
                            desc="Turn any smartphone into an industrial-grade scanner. Supports QR, UPC, and Code128."
                            color="text-blue-400"
                            bg="bg-blue-400/10"
                        />
                        <FeatureCard
                            icon={BarChart3}
                            title="Real-time Analytics"
                            desc="Visualize stock trends, value distribution, and movement velocity instantly."
                            color="text-purple-400"
                            bg="bg-purple-400/10"
                        />
                        <FeatureCard
                            icon={ShieldCheck}
                            title="Audit Trails"
                            desc="Every action is logged. Know exactly who moved what and when."
                            color="text-emerald-400"
                            bg="bg-emerald-400/10"
                        />
                        <FeatureCard
                            icon={Users}
                            title="Supplier Management"
                            desc="Keep all your vendor contacts and order histories in one digital rolodex."
                            color="text-amber-400"
                            bg="bg-amber-400/10"
                        />
                        <FeatureCard
                            icon={Zap}
                            title="Low Stock Alerts"
                            desc="Get notified before you run out. Set custom thresholds for every SKU."
                            color="text-red-400"
                            bg="bg-red-400/10"
                        />
                        <FeatureCard
                            icon={Globe}
                            title="Cloud Sync"
                            desc="Access your inventory from anywhere. Data is encrypted and backed up daily."
                            color="text-cyan-400"
                            bg="bg-cyan-400/10"
                        />
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section id="how-it-works" className="py-20 relative scroll-mt-20">
                <div className="container mx-auto px-6">
                    <div className="flex flex-col md:flex-row items-center gap-12">
                        <div className="md:w-1/2">
                            <h2 className="text-3xl md:text-4xl font-bold mb-6">Simple enough for anyone to use.</h2>
                            <div className="space-y-8">
                                <Step
                                    number="01"
                                    title="Connect"
                                    desc="Sign up and import your existing inventory via CSV or start fresh."
                                />
                                <Step
                                    number="02"
                                    title="Track"
                                    desc="Use the mobile app to scan items in and out as they move."
                                />
                                <Step
                                    number="03"
                                    title="Optimize"
                                    desc="Let our AI analyze your usage patterns and suggest reorders."
                                />
                            </div>
                        </div>
                        <div className="md:w-1/2 relative">
                            {/* Abstract visual for steps */}
                            <div className="absolute inset-0 bg-blue-500/20 blur-[80px] rounded-full"></div>
                            <div className="grid grid-cols-2 gap-4 relative z-10">
                                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 mt-8">
                                    <div className="w-10 h-10 bg-blue-500/20 text-blue-400 rounded-lg flex items-center justify-center mb-3">
                                        <Box />
                                    </div>
                                    <div className="h-2 w-16 bg-slate-600 rounded mb-2"></div>
                                    <div className="h-2 w-24 bg-slate-700 rounded"></div>
                                </div>
                                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                                    <div className="w-10 h-10 bg-purple-500/20 text-purple-400 rounded-lg flex items-center justify-center mb-3">
                                        <BarChart3 />
                                    </div>
                                    <div className="h-2 w-16 bg-slate-600 rounded mb-2"></div>
                                    <div className="h-2 w-24 bg-slate-700 rounded"></div>
                                </div>
                                <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 col-span-2 mx-8">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-emerald-500/20 text-emerald-400 rounded-lg flex items-center justify-center">
                                            <CheckCircle2 />
                                        </div>
                                        <div>
                                            <div className="text-white font-medium">System Optimized</div>
                                            <div className="text-slate-400 text-sm">Efficiency up by 24%</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section id="testimonials" className="py-20 bg-slate-800/30 scroll-mt-20">
                <div className="container mx-auto px-6">
                    <h2 className="text-center text-3xl font-bold mb-12">Trusted by modern warehouses</h2>
                    <div className="grid md:grid-cols-3 gap-8">
                        <Testimonial
                            quote="I used to spend 4 hours a week on inventory. With StockFlow, it takes 15 minutes."
                            author="Sarah Jenkins"
                            role="Operations Manager, LogiCorp"
                        />
                        <Testimonial
                            quote="The mobile scanner is a game changer. We don't need expensive handhelds anymore."
                            author="Marcus Chen"
                            role="Warehouse Lead, BuildRight"
                        />
                        <Testimonial
                            quote="Finally, software that doesn't look like it was built in 1995. Beautiful and fast."
                            author="Elena Rodriguez"
                            role="CTO, FreshFoods"
                        />
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 relative overflow-hidden">
                <div className="absolute inset-0 bg-blue-600/10"></div>
                <div className="container mx-auto px-6 relative z-10 text-center">
                    <h2 className="text-4xl md:text-5xl font-bold mb-8">Ready to modernize?</h2>
                    <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
                        Join companies optimizing their supply chain with AI-driven insights.
                    </p>
                    <Link to="/signup" className="inline-block px-10 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold text-lg transition-all shadow-lg shadow-blue-600/30 hover:shadow-blue-600/50 hover:-translate-y-1">
                        Start Now
                    </Link>
                    <p className="mt-6 text-sm text-slate-500">Instant Access · Cancel anytime</p>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-900 border-t border-slate-800 py-12 text-slate-400 text-sm">
                <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2">
                        <img src="/logo.png" alt="StockFlow Logo" className="h-8 w-auto brightness-0 invert opacity-70" />
                    </div>
                    <div className="flex gap-8">
                        <a href="#" className="hover:text-white transition-colors">Privacy</a>
                        <a href="#" className="hover:text-white transition-colors">Terms</a>
                        <a href="#" className="hover:text-white transition-colors">Contact</a>
                    </div>
                    <div>
                        © 2024 StockFlow Inc.
                    </div>
                </div>
            </footer>
        </div>
    );
}

function FeatureCard({ icon: Icon, title, desc, color, bg }: any) {
    return (
        <motion.div
            whileHover={{ y: -5 }}
            className="p-8 bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl hover:border-blue-500/30 transition-all group"
        >
            <div className={`w-14 h-14 ${bg} ${color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                <Icon size={28} />
            </div>
            <h3 className="text-xl font-bold mb-3 text-white group-hover:text-blue-400 transition-colors">{title}</h3>
            <p className="text-slate-400 leading-relaxed">{desc}</p>
        </motion.div>
    );
}

function Step({ number, title, desc }: any) {
    return (
        <div className="flex gap-6">
            <div className="flex-shrink-0 w-12 h-12 rounded-full border border-slate-700 flex items-center justify-center font-mono font-bold text-slate-500">
                {number}
            </div>
            <div>
                <h3 className="text-xl font-bold mb-2 text-white">{title}</h3>
                <p className="text-slate-400">{desc}</p>
            </div>
        </div>
    )
}

function Testimonial({ quote, author, role }: any) {
    return (
        <div className="p-8 bg-slate-900 rounded-2xl border border-slate-800 relative">
            <div className="text-blue-500 mb-4">
                <Mic size={24} />
            </div>
            <p className="text-lg text-slate-300 mb-6 italic">"{quote}"</p>
            <div>
                <div className="font-bold text-white">{author}</div>
                <div className="text-sm text-slate-500">{role}</div>
            </div>
        </div>
    )
}
