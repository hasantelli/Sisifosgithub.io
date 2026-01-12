/**
 * Admin Dashboard Page
 * 
 * Overview of the platform with key statistics and quick actions.
 */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface Stats {
    totalBooks: number;
    totalClients: number;
    totalCodes: number;
    activeCodes: number;
}

interface Book {
    id: string;
    title: string;
    author: string | null;
    is_published: boolean;
}

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<Stats>({
        totalBooks: 0,
        totalClients: 0,
        totalCodes: 0,
        activeCodes: 0,
    });
    const [recentBooks, setRecentBooks] = useState<Book[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await fetch('/api/admin/stats');
            const data = await response.json();

            if (data.success) {
                setStats(data.stats);
                setRecentBooks(data.recentBooks || []);
            }
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const statCards = [
        { label: 'Total Books', value: stats.totalBooks, icon: 'fa-book', color: '#C5A065', href: '/admin/books' },
        { label: 'Clients', value: stats.totalClients, icon: 'fa-users', color: '#60A5FA', href: '/admin/clients' },
        { label: 'Access Codes', value: stats.totalCodes, icon: 'fa-key', color: '#34D399', href: '/admin/codes' },
        { label: 'Active Codes', value: stats.activeCodes, icon: 'fa-check-circle', color: '#A78BFA', href: '/admin/codes' },
    ];

    return (
        <div className="p-4 lg:p-8">
            {/* Header */}
            <header className="mb-8">
                <h1 className="font-serif text-2xl lg:text-3xl mb-2">Dashboard</h1>
                <p className="text-gray-400">Welcome to Sisifos Kitapevi Admin Panel</p>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {statCards.map((stat, index) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Link href={stat.href}>
                            <div className="bg-white/5 border border-white/10 rounded-xl p-4 lg:p-6 hover:bg-white/10 transition-colors cursor-pointer">
                                <div className="flex items-center justify-between mb-3">
                                    <i className={`fas ${stat.icon} text-lg lg:text-xl`} style={{ color: stat.color }}></i>
                                    <i className="fas fa-arrow-right text-xs text-gray-500"></i>
                                </div>
                                <p className="text-2xl lg:text-3xl font-bold mb-1">
                                    {isLoading ? '-' : stat.value}
                                </p>
                                <p className="text-xs lg:text-sm text-gray-400">{stat.label}</p>
                            </div>
                        </Link>
                    </motion.div>
                ))}
            </div>

            {/* Quick Actions & Recent Books */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Quick Actions */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white/5 border border-white/10 rounded-xl p-6"
                >
                    <h2 className="font-serif text-lg mb-4" style={{ color: '#C5A065' }}>Quick Actions</h2>
                    <div className="grid grid-cols-2 gap-3">
                        <Link href="/admin/books/new">
                            <button className="w-full p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-left">
                                <i className="fas fa-plus-circle mb-2 text-green-400"></i>
                                <p className="text-sm font-medium">Add Book</p>
                            </button>
                        </Link>
                        <Link href="/admin/codes/new">
                            <button className="w-full p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-left">
                                <i className="fas fa-key mb-2 text-blue-400"></i>
                                <p className="text-sm font-medium">New Code</p>
                            </button>
                        </Link>
                        <Link href="/admin/clients/new">
                            <button className="w-full p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-left">
                                <i className="fas fa-user-plus mb-2 text-purple-400"></i>
                                <p className="text-sm font-medium">Add Client</p>
                            </button>
                        </Link>
                        <Link href="/" target="_blank">
                            <button className="w-full p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-left">
                                <i className="fas fa-external-link-alt mb-2 text-yellow-400"></i>
                                <p className="text-sm font-medium">View Site</p>
                            </button>
                        </Link>
                    </div>
                </motion.div>

                {/* Recent Books */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-white/5 border border-white/10 rounded-xl p-6"
                >
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-serif text-lg" style={{ color: '#C5A065' }}>Recent Books</h2>
                        <Link href="/admin/books" className="text-xs text-gray-400 hover:text-white">
                            View All <i className="fas fa-arrow-right ml-1"></i>
                        </Link>
                    </div>

                    {isLoading ? (
                        <div className="text-center py-8 text-gray-500">
                            <i className="fas fa-spinner animate-spin"></i>
                        </div>
                    ) : recentBooks.length > 0 ? (
                        <div className="space-y-3">
                            {recentBooks.slice(0, 5).map((book) => (
                                <Link key={book.id} href={`/admin/books/${book.id}`}>
                                    <div className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors">
                                        <div>
                                            <p className="font-medium text-sm">{book.title}</p>
                                            <p className="text-xs text-gray-500">{book.author || 'Unknown'}</p>
                                        </div>
                                        <span className={`text-xs px-2 py-1 rounded-full ${book.is_published
                                                ? 'bg-green-500/20 text-green-400'
                                                : 'bg-yellow-500/20 text-yellow-400'
                                            }`}>
                                            {book.is_published ? 'Published' : 'Draft'}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            <i className="fas fa-book-open text-2xl mb-2"></i>
                            <p>No books yet</p>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
