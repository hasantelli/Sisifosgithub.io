/**
 * My Books Page
 * 
 * Shows only the books that the user owns (has access to).
 * Features reading progress tracking and quick access to continue reading.
 */

'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import LibraryHeader from '@/components/LibraryHeader';
import BottomNav from '@/components/BottomNav';
import ContentProtection from '@/components/ContentProtection';
import SearchBar from '@/components/SearchBar';

interface Book {
    id: string;
    title: string;
    author: string | null;
    description: string | null;
    cover_image_url: string | null;
}

interface ReadingProgress {
    book_id: string;
    current_page: number;
    total_pages: number;
    updated_at: string;
}

export default function MyBooksPage() {
    const router = useRouter();
    const { session } = useAuthStore();
    const [mounted, setMounted] = useState(false);
    const [books, setBooks] = useState<Book[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [readingProgress, setReadingProgress] = useState<Record<string, ReadingProgress>>({});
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

    // Fetch owned books
    const fetchOwnedBooks = useCallback(async () => {
        if (!session?.accessCode || !session?.ownedBookIds?.length) {
            setBooks([]);
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            setError(null);

            // Fetch all books and filter to owned ones
            const response = await fetch('/api/books', {
                headers: {
                    'x-access-code': session.accessCode,
                },
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to fetch books');
            }

            // Filter to only owned books
            const ownedBooks = (data.books || []).filter((book: Book) =>
                session.ownedBookIds.includes(book.id)
            );

            setBooks(ownedBooks);

            // Fetch reading progress from API
            try {
                const progressResponse = await fetch('/api/progress', {
                    headers: {
                        'x-access-code': session.accessCode,
                    },
                });

                if (progressResponse.ok) {
                    const progressData = await progressResponse.json();
                    const progressMap: Record<string, ReadingProgress> = {};

                    (progressData.progress || []).forEach((p: ReadingProgress) => {
                        progressMap[p.book_id] = {
                            book_id: p.book_id,
                            current_page: p.current_page,
                            total_pages: p.total_pages,
                            updated_at: p.updated_at || new Date().toISOString(),
                        };
                    });

                    setReadingProgress(progressMap);
                }
            } catch (progressErr) {
                console.error('Error fetching progress:', progressErr);
                // Continue without progress data
            }

        } catch (err) {
            console.error('Error fetching owned books:', err);
            setError(err instanceof Error ? err.message : 'Failed to load books');
        } finally {
            setIsLoading(false);
        }
    }, [session?.accessCode, session?.ownedBookIds]);

    useEffect(() => {
        if (mounted && session?.isAuthenticated) {
            fetchOwnedBooks();
        }
    }, [mounted, session?.isAuthenticated, fetchOwnedBooks]);

    // Calculate reading progress percentage
    const getProgressPercent = (bookId: string): number => {
        const progress = readingProgress[bookId];
        if (!progress) return 0;
        return Math.round((progress.current_page / progress.total_pages) * 100);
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
        <ContentProtection>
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

                    {/* Page Title */}
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-3 mb-6"
                    >
                        <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #C5A065 0%, #8B7355 100%)' }}
                        >
                            <i className="fas fa-book-bookmark text-white"></i>
                        </div>
                        <div>
                            <h1 className="font-serif text-xl font-semibold">Kitaplarım</h1>
                            <p className="text-sm text-gray-400">
                                {books.length} kitap erişiminizde
                            </p>
                        </div>
                    </motion.div>

                    {/* Search Bar */}
                    <SearchBar onSearch={handleSearch} className="mb-4" />

                    {/* Loading State */}
                    {isLoading && (
                        <div className="flex items-center justify-center py-12">
                            <div className="text-center">
                                <i className="fas fa-spinner animate-spin text-3xl mb-4" style={{ color: '#C5A065' }}></i>
                                <p className="text-gray-400">Kitaplarınız yükleniyor...</p>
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
                                onClick={fetchOwnedBooks}
                                className="px-4 py-2 rounded-lg border transition-colors hover:bg-white/10"
                                style={{ borderColor: '#C5A065', color: '#C5A065' }}
                            >
                                Tekrar Dene
                            </button>
                        </motion.div>
                    )}

                    {/* Books List */}
                    {!isLoading && !error && filteredBooks.length > 0 && (
                        <section className="space-y-4 pb-8">
                            {/* Search Results Count */}
                            {searchQuery && (
                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="text-sm text-gray-400"
                                >
                                    <span style={{ color: '#C5A065' }}>{filteredBooks.length}</span>
                                    {' '}sonuç bulundu
                                </motion.p>
                            )}
                            <AnimatePresence>
                                {filteredBooks.map((book, index) => {
                                    const progress = getProgressPercent(book.id);
                                    const hasProgress = progress > 0;

                                    return (
                                        <motion.div
                                            key={book.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                        >
                                            <Link href={`/reader/${book.id}`}>
                                                <div className="glass-card rounded-xl p-4 hover:bg-white/10 transition-all cursor-pointer group">
                                                    <div className="flex gap-4">
                                                        {/* Book Cover */}
                                                        <div
                                                            className="w-20 h-28 rounded-lg flex-shrink-0 overflow-hidden shadow-lg group-hover:shadow-xl transition-shadow"
                                                            style={{
                                                                background: book.cover_image_url
                                                                    ? `url(${book.cover_image_url}) center/cover`
                                                                    : 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
                                                            }}
                                                        >
                                                            {!book.cover_image_url && (
                                                                <div className="w-full h-full flex items-center justify-center">
                                                                    <i className="fas fa-book text-2xl" style={{ color: '#C5A065' }}></i>
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Book Info */}
                                                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                                                            <div>
                                                                <h3 className="font-serif font-semibold text-white truncate group-hover:text-[#C5A065] transition-colors">
                                                                    {book.title}
                                                                </h3>
                                                                {book.author && (
                                                                    <p className="text-sm text-gray-400 mt-1">
                                                                        {book.author}
                                                                    </p>
                                                                )}
                                                                {book.description && (
                                                                    <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                                                                        {book.description}
                                                                    </p>
                                                                )}
                                                            </div>

                                                            {/* Progress Bar or Read Now Button */}
                                                            <div className="mt-3">
                                                                {hasProgress ? (
                                                                    <div>
                                                                        <div className="flex items-center justify-between text-xs mb-1">
                                                                            <span className="text-gray-400">Okuma ilerlemesi</span>
                                                                            <span style={{ color: '#C5A065' }}>{progress}%</span>
                                                                        </div>
                                                                        <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                                                                            <motion.div
                                                                                initial={{ width: 0 }}
                                                                                animate={{ width: `${progress}%` }}
                                                                                transition={{ duration: 0.8, delay: index * 0.1 + 0.3 }}
                                                                                className="h-full rounded-full"
                                                                                style={{ background: 'linear-gradient(90deg, #C5A065 0%, #8B7355 100%)' }}
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-xs px-3 py-1 rounded-full bg-white/10 text-gray-300">
                                                                        <i className="fas fa-book-open mr-1.5"></i>
                                                                        Okumaya başla
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Arrow Icon */}
                                                        <div className="flex items-center">
                                                            <i className="fas fa-chevron-right text-gray-500 group-hover:text-[#C5A065] transition-colors"></i>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Link>
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </section>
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
                            <div
                                className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4"
                                style={{ background: 'linear-gradient(135deg, rgba(197,160,101,0.2) 0%, rgba(139,115,85,0.2) 100%)' }}
                            >
                                <i className="fas fa-book-open text-3xl" style={{ color: '#C5A065' }}></i>
                            </div>
                            <h3 className="font-serif text-xl mb-2">Henüz kitabınız yok</h3>
                            <p className="text-gray-400 mb-6">
                                Erişim kodunuzla kitaplara erişim sağlayabilirsiniz.
                            </p>
                            <Link href="/library">
                                <button
                                    className="px-6 py-2.5 rounded-lg font-medium transition-all hover:opacity-90"
                                    style={{ background: 'linear-gradient(135deg, #C5A065 0%, #8B7355 100%)' }}
                                >
                                    <i className="fas fa-books mr-2"></i>
                                    Kütüphaneye Git
                                </button>
                            </Link>
                        </motion.div>
                    )}

                    {/* Stats Section */}
                    {!isLoading && !error && books.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="glass-card rounded-xl p-4 mt-4"
                        >
                            <div className="grid grid-cols-3 gap-4 text-center">
                                <div>
                                    <div className="text-2xl font-bold" style={{ color: '#C5A065' }}>
                                        {books.length}
                                    </div>
                                    <div className="text-xs text-gray-400">Toplam Kitap</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold" style={{ color: '#C5A065' }}>
                                        {Object.keys(readingProgress).length}
                                    </div>
                                    <div className="text-xs text-gray-400">Okunan</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold" style={{ color: '#C5A065' }}>
                                        {books.length - Object.keys(readingProgress).length}
                                    </div>
                                    <div className="text-xs text-gray-400">Yeni</div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </main>

                {/* Bottom Navigation */}
                <BottomNav />
            </div>
        </ContentProtection>
    );
}
