/**
 * Add/Edit Client Page with Book Permissions
 * 
 * Manage client info, access codes, and book permissions.
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface Book {
    id: string;
    title: string;
    author: string | null;
    cover_image_url: string | null;
}

interface AccessCode {
    id: string;
    code: string;
    is_active: boolean;
}

interface BookPermission {
    book_id: string;
    granted: boolean;
}

export default function EditClientPage() {
    const router = useRouter();
    const params = useParams();
    const clientId = params.id as string;
    const isNew = clientId === 'new';

    const [form, setForm] = useState({ name: '', email: '' });
    const [accessCodes, setAccessCodes] = useState<AccessCode[]>([]);
    const [allBooks, setAllBooks] = useState<Book[]>([]);
    const [permissions, setPermissions] = useState<Record<string, boolean>>({});
    const [isLoading, setIsLoading] = useState(!isNew);
    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<'info' | 'books'>('info');

    useEffect(() => {
        fetchBooks();
        if (!isNew) {
            fetchClient();
            fetchClientCodes();
            fetchPermissions();
        }
    }, [isNew, clientId]);

    const fetchBooks = async () => {
        try {
            const response = await fetch('/api/admin/books');
            const data = await response.json();
            if (data.success) setAllBooks(data.books);
        } catch (error) {
            console.error('Failed to fetch books:', error);
        }
    };

    const fetchClient = async () => {
        try {
            const response = await fetch(`/api/admin/clients/${clientId}`);
            const data = await response.json();
            if (data.success && data.client) {
                setForm({ name: data.client.name || '', email: data.client.email || '' });
            }
        } catch (error) {
            console.error('Failed:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchClientCodes = async () => {
        try {
            const response = await fetch(`/api/admin/clients/${clientId}/codes`);
            const data = await response.json();
            if (data.success) setAccessCodes(data.codes);
        } catch (error) {
            console.error('Failed to fetch codes:', error);
        }
    };

    const fetchPermissions = async () => {
        try {
            const response = await fetch(`/api/admin/clients/${clientId}/permissions`);
            const data = await response.json();
            if (data.success) {
                const perms: Record<string, boolean> = {};
                data.permissions.forEach((p: { book_id: string }) => {
                    perms[p.book_id] = true;
                });
                setPermissions(perms);
            }
        } catch (error) {
            console.error('Failed to fetch permissions:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            const url = isNew ? '/api/admin/clients' : `/api/admin/clients/${clientId}`;
            const method = isNew ? 'POST' : 'PUT';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });

            if (response.ok) router.push('/admin/clients');
        } catch (error) {
            console.error('Failed:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const toggleBookPermission = async (bookId: string) => {
        const newValue = !permissions[bookId];

        // Optimistic update
        setPermissions({ ...permissions, [bookId]: newValue });

        try {
            await fetch(`/api/admin/clients/${clientId}/permissions`, {
                method: newValue ? 'POST' : 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ book_id: bookId }),
            });
        } catch (error) {
            // Revert on error
            setPermissions({ ...permissions, [bookId]: !newValue });
            console.error('Failed to update permission:', error);
        }
    };

    const grantAllBooks = async () => {
        const newPerms: Record<string, boolean> = {};
        allBooks.forEach(b => newPerms[b.id] = true);
        setPermissions(newPerms);

        try {
            await fetch(`/api/admin/clients/${clientId}/permissions/all`, {
                method: 'POST',
            });
        } catch (error) {
            console.error('Failed:', error);
        }
    };

    const revokeAllBooks = async () => {
        setPermissions({});

        try {
            await fetch(`/api/admin/clients/${clientId}/permissions/all`, {
                method: 'DELETE',
            });
        } catch (error) {
            console.error('Failed:', error);
        }
    };

    if (isLoading) {
        return (
            <div className="p-8 flex justify-center">
                <i className="fas fa-spinner animate-spin text-2xl" style={{ color: '#C5A065' }}></i>
            </div>
        );
    }

    const grantedCount = Object.values(permissions).filter(Boolean).length;

    return (
        <div className="p-4 lg:p-8 max-w-4xl mx-auto">
            <header className="mb-6">
                <Link href="/admin/clients" className="text-gray-400 hover:text-white text-sm mb-2 inline-block">
                    <i className="fas fa-arrow-left mr-2"></i>Back to Clients
                </Link>
                <h1 className="font-serif text-2xl">{isNew ? 'Add Client' : 'Edit Client'}</h1>
            </header>

            {/* Tabs (only show for existing clients) */}
            {!isNew && (
                <div className="flex gap-4 mb-6 border-b border-white/10">
                    <button
                        onClick={() => setActiveTab('info')}
                        className={`pb-3 px-2 text-sm font-medium transition-colors ${activeTab === 'info' ? 'border-b-2 text-white' : 'text-gray-400 hover:text-white'
                            }`}
                        style={{ borderColor: activeTab === 'info' ? '#C5A065' : 'transparent' }}
                    >
                        <i className="fas fa-user mr-2"></i>Client Info
                    </button>
                    <button
                        onClick={() => setActiveTab('books')}
                        className={`pb-3 px-2 text-sm font-medium transition-colors ${activeTab === 'books' ? 'border-b-2 text-white' : 'text-gray-400 hover:text-white'
                            }`}
                        style={{ borderColor: activeTab === 'books' ? '#C5A065' : 'transparent' }}
                    >
                        <i className="fas fa-book mr-2"></i>Book Access ({grantedCount}/{allBooks.length})
                    </button>
                </div>
            )}

            {/* Client Info Tab */}
            {(isNew || activeTab === 'info') && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Name *</label>
                            <input
                                type="text"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-white/30"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Email (Optional)</label>
                            <input
                                type="email"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-white/30"
                            />
                        </div>

                        {/* Access Codes (for existing clients) */}
                        {!isNew && accessCodes.length > 0 && (
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Access Codes</label>
                                <div className="flex flex-wrap gap-2">
                                    {accessCodes.map(code => (
                                        <div
                                            key={code.id}
                                            className={`px-3 py-1 rounded-full text-sm font-mono ${code.is_active ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'
                                                }`}
                                        >
                                            {code.code}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex gap-4 pt-4">
                            <Link href="/admin/clients" className="flex-1">
                                <button type="button" className="w-full py-3 rounded-lg border border-white/20 hover:bg-white/10">
                                    Cancel
                                </button>
                            </Link>
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="flex-1 py-3 rounded-lg font-medium text-black disabled:opacity-50"
                                style={{ background: 'linear-gradient(45deg, #C5A059, #E5C375)' }}
                            >
                                {isSaving ? 'Saving...' : (isNew ? 'Add Client' : 'Save')}
                            </button>
                        </div>
                    </form>
                </motion.div>
            )}

            {/* Book Access Tab */}
            {!isNew && activeTab === 'books' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {/* Quick Actions */}
                    <div className="flex gap-3 mb-6">
                        <button
                            onClick={grantAllBooks}
                            className="px-4 py-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 text-sm"
                        >
                            <i className="fas fa-check-double mr-2"></i>Grant All
                        </button>
                        <button
                            onClick={revokeAllBooks}
                            className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 text-sm"
                        >
                            <i className="fas fa-times mr-2"></i>Revoke All
                        </button>
                    </div>

                    {/* Books Grid */}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {allBooks.map((book) => {
                            const hasAccess = permissions[book.id];
                            return (
                                <div
                                    key={book.id}
                                    onClick={() => toggleBookPermission(book.id)}
                                    className={`relative rounded-xl border-2 overflow-hidden cursor-pointer transition-all hover:scale-[1.02] ${hasAccess
                                            ? 'border-green-500 bg-green-500/10'
                                            : 'border-white/10 bg-white/5'
                                        }`}
                                >
                                    {/* Cover */}
                                    <div className="aspect-[3/4] relative">
                                        {book.cover_image_url ? (
                                            <img
                                                src={book.cover_image_url}
                                                alt={book.title}
                                                className={`w-full h-full object-cover ${!hasAccess ? 'opacity-50' : ''}`}
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                                                <i className="fas fa-book text-3xl text-gray-600"></i>
                                            </div>
                                        )}

                                        {/* Access Badge */}
                                        <div className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center ${hasAccess ? 'bg-green-500' : 'bg-gray-600'
                                            }`}>
                                            <i className={`fas fa-${hasAccess ? 'check' : 'lock'} text-white text-sm`}></i>
                                        </div>
                                    </div>

                                    {/* Info */}
                                    <div className="p-3">
                                        <h3 className="font-medium text-sm truncate">{book.title}</h3>
                                        <p className="text-xs text-gray-500">{book.author || 'Unknown'}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {allBooks.length === 0 && (
                        <div className="text-center py-12 text-gray-500">
                            <i className="fas fa-book-open text-4xl mb-4"></i>
                            <p>No books available</p>
                        </div>
                    )}
                </motion.div>
            )}
        </div>
    );
}
