import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function SignupPage() {
    const navigate = useNavigate();
    const signup = useAuthStore((state) => state.signup);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    // ── Password strength ──────────────────────────────────────────────────
    const getStrength = (pw: string) => {
        let score = 0;
        if (pw.length >= 8) score++;
        if (pw.length >= 12) score++;
        if (/[A-Z]/.test(pw)) score++;
        if (/[0-9]/.test(pw)) score++;
        if (/[^A-Za-z0-9]/.test(pw)) score++;
        return score; // 0-5
    };
    const strength = getStrength(password);
    const strengthLabel = ['', 'Very Weak', 'Weak', 'Medium', 'Strong', 'Very Strong'][strength];
    const strengthColor = [
        'bg-slate-700',
        'bg-red-500',
        'bg-orange-500',
        'bg-amber-400',
        'bg-emerald-500',
        'bg-emerald-400',
    ];

    const handleSignup = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setTimeout(() => {
            signup(email, name, companyName || undefined);
            setLoading(false);
            navigate('/dashboard');
        }, 1500);
    };

    return (
        <div className="min-h-screen flex bg-slate-900 text-white">
            {/* Left Side - Visual */}
            <div className="hidden lg:flex w-1/2 bg-slate-800 relative overflow-hidden items-center justify-center p-12">
                <div className="absolute inset-0 bg-blue-600/10"></div>
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-purple-600/20 to-blue-600/20"></div>

                <div className="relative z-10 max-w-lg">
                    <div className="mb-8">
                        <div className="w-auto h-16 flex items-center justify-start mb-6">
                            <img src="/logo.png" alt="StockFlow Logo" className="h-12 w-auto" />
                        </div>
                        <h1 className="text-4xl font-bold mb-4">Start your journey.</h1>
                        <p className="text-xl text-slate-400">Join thousands of companies using StockFlow to optimize their supply chain.</p>
                    </div>

                    <div className="space-y-6">
                        <div className="p-4 bg-slate-700/50 rounded-xl border border-slate-600/50 backdrop-blur-sm">
                            <h3 className="font-bold text-white mb-1">Enterprise Ready</h3>
                            <p className="text-slate-400 text-sm">Scale your inventory with AI-powered insights.</p>
                        </div>
                    </div>
                </div>

                {/* Decorative blobs */}
                <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-emerald-500/20 rounded-full blur-[100px]"></div>
                <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-blue-500/20 rounded-full blur-[100px]"></div>
            </div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
                <Link to="/" className="absolute top-8 right-8 text-slate-400 hover:text-white transition-colors flex items-center gap-2 text-sm font-medium">
                    Back to Home <ArrowRight size={16} />
                </Link>

                <div className="w-full max-w-md space-y-8">
                    <div className="text-center lg:text-left">
                        <h2 className="text-3xl font-bold">Create Account</h2>
                        <p className="text-slate-400 mt-2">Already a member? <Link to="/login" className="text-blue-400 hover:text-blue-300 font-medium">Log in</Link></p>
                    </div>

                    {/* Info banner */}
                    <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl flex gap-3 items-start">
                        <span className="text-amber-400 text-lg leading-none mt-0.5">💡</span>
                        <p className="text-sm text-amber-200/80 leading-relaxed">
                            <strong className="text-amber-300">Already invited to a company?</strong> Don't sign up — just <Link to="/login" className="underline hover:text-amber-100">log in</Link> with the email your admin added you with.
                        </p>
                    </div>

                    <form onSubmit={handleSignup} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Full Name</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                                    <User size={20} />
                                </div>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-slate-500 transition-all"
                                    placeholder="John Doe"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Company Name <span className="text-slate-500 font-normal">(optional)</span></label>
                            <input
                                type="text"
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-slate-500 transition-all"
                                placeholder="Acme Corp"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Email address</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                                    <Mail size={20} />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-slate-500 transition-all"
                                    placeholder="name@company.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Password</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                                    <Lock size={20} />
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-slate-500 transition-all"
                                    placeholder="Create a strong password"
                                    required
                                />
                            </div>
                            <div className="flex gap-2 mt-2">
                                {[1, 2, 3, 4, 5].map((level) => (
                                    <div
                                        key={level}
                                        className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${password.length > 0 && strength >= level
                                                ? strengthColor[strength]
                                                : 'bg-slate-700'
                                            }`}
                                    />
                                ))}
                            </div>
                            {password.length > 0 && (
                                <p className={`text-xs mt-1 font-medium ${strength <= 1 ? 'text-red-400' :
                                        strength === 2 ? 'text-orange-400' :
                                            strength === 3 ? 'text-amber-400' :
                                                'text-emerald-400'
                                    }`}>
                                    Password strength: {strengthLabel}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>Create Account <ArrowRight size={20} /></>
                            )}
                        </button>
                    </form>

                    <p className="text-center text-sm text-slate-500">
                        By joining, you agree to our <a href="#" className="text-slate-400 hover:text-white">Terms</a> and <a href="#" className="text-slate-400 hover:text-white">Privacy Policy</a>.
                    </p>
                </div>
            </div>
        </div>
    );
}
