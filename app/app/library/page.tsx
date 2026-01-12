/**
 * Library Dashboard Page
 * 
 * Shows all books in a grid with owned/locked states.
 * Features glassmorphism styling with gold accents.
 */

'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import LibraryHeader from '@/components/LibraryHeader';
import AccessCodeBanner from '@/components/AccessCodeBanner';
import BookCard from '@/components/BookCard';
import BottomNav from '@/components/BottomNav';
import SearchBar from '@/components/SearchBar';

interface Book {
    id: string;
    title: string;
    author: string | null;
    description: string | null;
    cover_image_url: string | null;
    is_published: boolean;
}

export default function LibraryPage() {
    const router = useRouter();
    const { session } = useAuthStore();
    const [mounted, setMounted] = useState(false);
    const [books, setBooks] = useState<Book[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        setMounted(true);
    }, []);

    // Redirect to login if not authenticated
    useEffect(() => {
        if (mounted && !session?.isAuthenticated) {
            router.push('/');
        }
    }, [mounted, session, router]);

    // Fetch all books
    const fetchBooks = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);

            const response = await fetch('/api/books');
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to fetch books');
            }

            setBooks(data.books || []);
        } catch (err) {
            console.error('Error fetching books:', err);
            setError(err instanceof Error ? err.message : 'Failed to load books');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (mounted && session?.isAuthenticated) {
            fetchBooks();
        }
    }, [mounted, session, fetchBooks]);

    // Check if user owns a book
    const isBookOwned = (bookId: string): boolean => {
        return session?.ownedBookIds?.includes(bookId) || false;
    };

    // Handle search
    const handleSearch = useCallback((query: string) => {
        setSearchQuery(query);
    }, []);

    // Filter books by search query
    const filteredBooks = useMemo(() => {
        if (!searchQuery.trim()) return books;

        const query = searchQuery.toLowerCase().trim();
        return books.filter(book =>
            book.title.toLowerCase().includes(query) ||
            (book.author && book.author.toLowerCase().includes(query))
        );
    }, [books, searchQuery]);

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

                {/* Access Code Banner */}
                <AccessCodeBanner />

                {/* Search Bar */}
                <SearchBar onSearch={handleSearch} className="mb-4" />

                {/* Books Grid */}
                <section className="pb-24">
                    {/* Loading State */}
                    {isLoading && (
                        <div className="flex items-center justify-center py-12">
                            <div className="text-center">
                                <i className="fas fa-spinner animate-spin text-3xl mb-4" style={{ color: '#C5A065' }}></i>
                                <p className="text-gray-400">Loading your library...</p>
                            </div>
                        </div>
                    )}

                    {/* Error State */}
                    {error && !isLoading && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="glass-card rounded-xl p-6 text-center"
                        >
                            <i className="fas fa-exclamation-triangle text-3xl text-red-400 mb-4"></i>
                            <p className="text-red-400 mb-4">{error}</p>
                            <button
                                onClick={fetchBooks}
                                className="px-4 py-2 rounded-lg border border-gold-500 text-gold-500 hover:bg-gold-500 hover:text-black transition-colors"
                                style={{ borderColor: '#C5A065', color: '#C5A065' }}
                            >
                                Try Again
                            </button>
                        </motion.div>
                    )}

                    {/* Books Grid */}
                    {!isLoading && !error && filteredBooks.length > 0 && (
                        <>
                            {/* Search Results Count */}
                            {searchQuery && (
                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="text-sm text-gray-400 mb-3"
                                >
                                    <span style={{ color: '#C5A065' }}>{filteredBooks.length}</span>
                                    {' '}sonuç bulundu
                                </motion.p>
                            )}
                            <div className="grid grid-cols-3 gap-3">
                                {filteredBooks.map((book, index) => (
                                    <BookCard
                                        key={book.id}
                                        id={book.id}
                                        title={book.title}
                                        author={book.author}
                                        coverImageUrl={book.cover_image_url}
                                        isOwned={isBookOwned(book.id)}
                                        index={index}
                                    />
                                ))}
                            </div>
                        </>
                    )}

                    {/* No Search Results */}
                    {!isLoading && !error && searchQuery && filteredBooks.length === 0 && books.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="glass-card rounded-xl p-8 text-center"
                        >
                            <i className="fas fa-search text-4xl mb-4" style={{ color: '#C5A065', opacity: 0.5 }}></i>
                            <h3 className="font-serif text-xl mb-2">Sonuç bulunamadı</h3>
                            <p className="text-gray-400">
                                &quot;{searchQuery}&quot; için eşleşen kitap yok.
                            </p>
                        </motion.div>
                    )}

                    {/* Empty State (no books at all) */}
                    {!isLoading && !error && books.length === 0 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="glass-card rounded-xl p-8 text-center"
                        >
                            <i className="fas fa-book-open text-4xl mb-4" style={{ color: '#C5A065' }}></i>
                            <h3 className="font-serif text-xl mb-2">No Books Available</h3>
                            <p className="text-gray-400">Check back soon for new additions to the library.</p>
                        </motion.div>
                    )}

                    {/* Stats Footer */}
                    {!isLoading && !error && books.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="mt-6 text-center text-sm text-gray-400"
                        >
                            <span style={{ color: '#C5A065' }}>{session.ownedBookIds.length}</span>
                            {' / '}
                            {books.length} books unlocked
                        </motion.div>
                    )}
                </section>
            </main>

            {/* Bottom Navigation */}
            <BottomNav />
        </div>
    );
}
