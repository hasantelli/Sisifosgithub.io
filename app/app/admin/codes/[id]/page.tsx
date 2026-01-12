/**
 * Add/Edit Code Page with Book Permissions
 * 
 * Manage access code info and book permissions.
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

export default function EditCodePage() {
    const router = useRouter();
    const params = useParams();
    const codeId = params.id as string;
    const isNew = codeId === 'new';

    const [form, setForm] = useState({ code: '', client_id: '', is_active: true });
    const [clients, setClients] = useState<{ id: string; name: string }[]>([]);
    const [allBooks, setAllBooks] = useState<Book[]>([]);
    const [permissions, setPermissions] = useState<Record<string, boolean>>({});
    const [isLoading, setIsLoading] = useState(!isNew);
    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<'info' | 'books'>('info');

    useEffect(() => {
        fetchClients();
        fetchBooks();
        if (!isNew) {
            fetchCode();
            fetchPermissions();
        }
    }, [isNew, codeId]);

    const fetchClients = async () => {
        const response = await fetch('/api/admin/clients');
        const data = await response.json();
        if (data.success) setClients(data.clients);
    };

    const fetchBooks = async () => {
        const response = await fetch('/api/admin/books');
        const data = await response.json();
        if (data.success) setAllBooks(data.books);
    };

    const fetchCode = async () => {
        try {
            const response = await fetch(`/api/admin/codes/${codeId}`);
            const data = await response.json();
            if (data.success && data.code) {
                setForm({
                    code: data.code.code || '',
                    client_id: data.code.client_id || '',
                    is_active: data.code.is_active !== false,
                });
            }
        } catch (error) {
            console.error('Failed to fetch code:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchPermissions = async () => {
        try {
            const response = await fetch(`/api/admin/codes/${codeId}/permissions`);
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
            const url = isNew ? '/api/admin/codes' : `/api/admin/codes/${codeId}`;
            const method = isNew ? 'POST' : 'PUT';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });

            if (response.ok) router.push('/admin/codes');
        } catch (error) {
            console.error('Failed:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const toggleBookPermission = async (bookId: string) => {
        const newValue = !permissions[bookId];
        setPermissions({ ...permissions, [bookId]: newValue });

        try {
            await fetch(`/api/admin/codes/${codeId}/permissions`, {
                method: newValue ? 'POST' : 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ book_id: bookId }),
            });
        } catch (error) {
            setPermissions({ ...permissions, [bookId]: !newValue });
            console.error('Failed to update permission:', error);
        }
    };

    const grantAllBooks = async () => {
        const newPerms: Record<string, boolean> = {};
        allBooks.forEach(b => newPerms[b.id] = true);
        setPermissions(newPerms);

        try {
            await fetch(`/api/admin/codes/${codeId}/permissions/all`, { method: 'POST' });
        } catch (error) {
            console.error('Failed:', error);
        }
    };

    const revokeAllBooks = async () => {
        setPermissions({});
        try {
            await fetch(`/api/admin/codes/${codeId}/permissions/all`, { method: 'DELETE' });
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
                <Link href="/admin/codes" className="text-gray-400 hover:text-white text-sm mb-2 inline-block">
                    <i className="fas fa-arrow-left mr-2"></i>Back to Codes
                </Link>
                <h1 className="font-serif text-2xl">{isNew ? 'Create Access Code' : 'Edit Access Code'}</h1>
            </header>

            {/* Tabs (only show for existing codes) */}
            {!isNew && (
                <div className="flex gap-4 mb-6 border-b border-white/10">
                    <button
                        onClick={() => setActiveTab('info')}
                        className={`pb-3 px-2 text-sm font-medium transition-colors ${activeTab === 'info' ? 'border-b-2 text-white' : 'text-gray-400 hover:text-white'
                            }`}
                        style={{ borderColor: activeTab === 'info' ? '#C5A065' : 'transparent' }}
                    >
                        <i className="fas fa-key mr-2"></i>Code Info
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

            {/* Code Info Tab */}
            {(isNew || activeTab === 'info') && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Access Code *</label>
                            <input
                                type="text"
                                value={form.code}
                                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                                placeholder="e.g. PREMIUM-2024"
                                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white font-mono focus:outline-none focus:border-white/30"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Client (Optional)</label>
                            <select
                                value={form.client_id}
                                onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-white/30"
                            >
                                <option value="">No client</option>
                                {clients.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="is_active"
                                checked={form.is_active}
                                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                                className="w-4 h-4 rounded accent-[#C5A065]"
                            />
                            <label htmlFor="is_active" className="text-sm">Active (can be used for login)</label>
                        </div>

                        <div className="flex gap-4 pt-4">
                            <Link href="/admin/codes" className="flex-1">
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
                                {isSaving ? 'Saving...' : (isNew ? 'Create Code' : 'Save')}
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
