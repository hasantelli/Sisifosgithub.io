/**
 * Settings Page
 * 
 * User settings and logout functionality.
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import LibraryHeader from '@/components/LibraryHeader';
import BottomNav from '@/components/BottomNav';

export default function SettingsPage() {
    const router = useRouter();
    const { session, logout } = useAuthStore();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Redirect to login if not authenticated
    useEffect(() => {
        if (mounted && !session?.isAuthenticated) {
            router.push('/');
        }
    }, [mounted, session, router]);

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    // Loading state
    if (!mounted || !session?.isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-black">
                <div className="animate-spin-slow">
                    <i className="fas fa-spinner text-4xl" style={{ color: '#C5A065' }}></i>
                </div>
            </div>
        );
    }

    return (
        <div
            className="bg-black text-white font-sans min-h-screen relative overflow-x-hidden pb-24"
            style={{
                backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuADcMcMvULRnCkOuNnvKcz20q7xc91Ny1SKpjOYIrQ-gV0s6qfoentnfeT5UAORtKRNwsG567g3tYos8sJ3x4kBKZfffCuZc_71JHRj6b7nN2S5VZbGYf_qnzRe9Cz1DuAnDTdnVtUv7p4_kxZhVk6j_9D-oqSpMa5zokMi7MLLQz1_-rGoV4T1dKMM7JfQ7J_vuSaVGz_JE0H_dRwmGT-h1-GublNb9QCpchFbn6U39VrmR4W1UwZ6IG79mzvY8vUihpb1o1RI_abM')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundAttachment: 'fixed',
            }}
        >
            {/* Main Content Container */}
            <main className="relative z-10 px-4 pt-6 max-w-md mx-auto">
                {/* Header */}
                <LibraryHeader />

                {/* Settings Section */}
                <motion.section
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                >
                    {/* Account Info */}
                    <div className="glass-card rounded-xl p-6">
                        <h2 className="font-serif text-xl mb-4" style={{ color: '#C5A065' }}>Account</h2>

                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between items-center py-2 border-b border-white/10">
                                <span className="text-gray-400">Name</span>
                                <span className="text-white">{session.clientName}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/10">
                                <span className="text-gray-400">Access Code</span>
                                <span className="font-mono text-white">{session.accessCode}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/10">
                                <span className="text-gray-400">Books Owned</span>
                                <span style={{ color: '#C5A065' }}>{session.ownedBookIds.length}</span>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="glass-card rounded-xl p-6">
                        <h2 className="font-serif text-xl mb-4" style={{ color: '#C5A065' }}>Actions</h2>

                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg border border-red-500/50 text-red-400 hover:bg-red-500/20 transition-colors"
                        >
                            <i className="fas fa-sign-out-alt"></i>
                            <span>Logout</span>
                        </button>
                    </div>

                    {/* App Info */}
                    <div className="glass-card rounded-xl p-6 text-center">
                        <p className="text-gray-500 text-xs">
                            Sisifos Kitapevi v1.0.0
                        </p>
                        <p className="text-gray-600 text-xs mt-1">
                            © 2024 All rights reserved
                        </p>
                    </div>
                </motion.section>
            </main>

            {/* Bottom Navigation */}
            <BottomNav />
        </div>
    );
}
