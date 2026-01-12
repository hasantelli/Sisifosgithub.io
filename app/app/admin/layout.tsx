/**
 * Admin Layout
 * 
 * Shared layout for all admin pages with sidebar navigation.
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAdminAuthStore } from '@/store/adminAuthStore';

interface NavItem {
    href: string;
    icon: string;
    label: string;
}

const navItems: NavItem[] = [
    { href: '/admin/dashboard', icon: 'fa-chart-line', label: 'Dashboard' },
    { href: '/admin/books', icon: 'fa-book', label: 'Books' },
    { href: '/admin/codes', icon: 'fa-key', label: 'Access Codes' },
    { href: '/admin/clients', icon: 'fa-users', label: 'Clients' },
];

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const { session, logout } = useAdminAuthStore();
    const [mounted, setMounted] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Protect admin routes (except login page)
    useEffect(() => {
        if (mounted && !session.isAuthenticated && pathname !== '/admin') {
            router.push('/admin');
        }
    }, [mounted, session.isAuthenticated, pathname, router]);

    const handleLogout = () => {
        logout();
        router.push('/admin');
    };

    // Show login page without layout
    if (pathname === '/admin') {
        return <>{children}</>;
    }

    // Not authenticated
    if (!mounted || !session.isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
                <i className="fas fa-spinner animate-spin text-2xl" style={{ color: '#C5A065' }}></i>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0f0f14] text-white flex">
            {/* Mobile Menu Button */}
            <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 rounded-lg bg-black/50 flex items-center justify-center"
            >
                <i className={`fas fa-${sidebarOpen ? 'times' : 'bars'}`}></i>
            </button>

            {/* Sidebar Overlay (Mobile) */}
            {sidebarOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/60 z-30"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#0a0a0f] border-r border-white/10 transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                {/* Logo */}
                <div className="h-16 flex items-center justify-center border-b border-white/10">
                    <Link href="/admin/dashboard" className="flex items-center gap-3">
                        <i className="fas fa-book-reader text-xl" style={{ color: '#C5A065' }}></i>
                        <span className="font-serif text-lg">Sisifos Admin</span>
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="p-4 space-y-2">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setSidebarOpen(false)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                        ? 'bg-white/10'
                                        : 'hover:bg-white/5'
                                    }`}
                                style={{
                                    color: isActive ? '#C5A065' : '#9CA3AF',
                                    borderLeft: isActive ? '3px solid #C5A065' : '3px solid transparent',
                                }}
                            >
                                <i className={`fas ${item.icon} w-5`}></i>
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Logout Button */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                        <i className="fas fa-sign-out-alt w-5"></i>
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 min-h-screen lg:ml-0">
                {children}
            </main>
        </div>
    );
}
