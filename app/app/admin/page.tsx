/**
 * Admin Login Page
 * 
 * Password-protected entry to admin panel with glassmorphism UI.
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAdminAuthStore } from '@/store/adminAuthStore';

export default function AdminLoginPage() {
    const router = useRouter();
    const { session, login } = useAdminAuthStore();
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Redirect if already authenticated
    useEffect(() => {
        if (mounted && session.isAuthenticated) {
            router.push('/admin/dashboard');
        }
    }, [mounted, session.isAuthenticated, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Simulate small delay for UX
        await new Promise(resolve => setTimeout(resolve, 500));

        const success = login(password);

        if (success) {
            router.push('/admin/dashboard');
        } else {
            setError('Invalid admin password');
            setIsLoading(false);
        }
    };

    if (!mounted) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
                <i className="fas fa-spinner animate-spin text-2xl" style={{ color: '#C5A065' }}></i>
            </div>
        );
    }

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4"
            style={{
                background: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #0f0f1a 100%)',
            }}
        >
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md"
            >
                {/* Admin Panel Card */}
                <div className="glass-card rounded-2xl p-8">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div
                            className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                            style={{
                                background: 'linear-gradient(135deg, rgba(197, 160, 101, 0.2), rgba(197, 160, 101, 0.1))',
                                border: '2px solid rgba(197, 160, 101, 0.5)',
                            }}
                        >
                            <i className="fas fa-shield-alt text-2xl" style={{ color: '#C5A065' }}></i>
                        </div>
                        <h1 className="font-serif text-2xl text-white mb-2">Admin Panel</h1>
                        <p className="text-gray-400 text-sm">Sisifos Kitapevi Management</p>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Admin Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter admin password"
                                className="w-full px-4 py-3 rounded-lg bg-black/30 border text-white placeholder-gray-500 focus:outline-none transition-all"
                                style={{
                                    borderColor: error ? '#ef4444' : 'rgba(197, 160, 101, 0.5)',
                                }}
                                required
                                autoFocus
                            />
                        </div>

                        {/* Error Message */}
                        {error && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-red-400 text-sm text-center"
                            >
                                <i className="fas fa-exclamation-circle mr-2"></i>
                                {error}
                            </motion.div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 rounded-lg font-bold text-black transition-all disabled:opacity-50"
                            style={{
                                background: 'linear-gradient(45deg, #C5A059, #E5C375)',
                            }}
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <i className="fas fa-spinner animate-spin"></i>
                                    Authenticating...
                                </span>
                            ) : (
                                <span className="flex items-center justify-center gap-2">
                                    <i className="fas fa-sign-in-alt"></i>
                                    Access Admin Panel
                                </span>
                            )}
                        </button>
                    </form>

                    {/* Back Link */}
                    <div className="mt-6 text-center">
                        <a
                            href="/"
                            className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
                        >
                            <i className="fas fa-arrow-left mr-2"></i>
                            Back to Main Site
                        </a>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
