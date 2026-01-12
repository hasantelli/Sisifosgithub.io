/**
 * Admin Books List Page
 * 
 * View, search, and manage all books in the system.
 */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface Book {
    id: string;
    title: string;
    author: string | null;
    description: string | null;
    cover_image_url: string | null;
    is_published: boolean;
    created_at: string;
}

export default function AdminBooksPage() {
    const [books, setBooks] = useState<Book[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchBooks();
    }, []);

    const fetchBooks = async () => {
        try {
            const response = await fetch('/api/admin/books');
            const data = await response.json();
            if (data.success) {
                setBooks(data.books);
            }
        } catch (error) {
            console.error('Failed to fetch books:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const deleteBook = async (id: string) => {
        if (!confirm('Are you sure you want to delete this book?')) return;

        try {
            const response = await fetch(`/api/admin/books/${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                setBooks(books.filter(b => b.id !== id));
            }
        } catch (error) {
            console.error('Failed to delete book:', error);
        }
    };

    const filteredBooks = books.filter(book =>
        book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        book.author?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="p-4 lg:p-8">
            {/* Header */}
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="font-serif text-2xl lg:text-3xl mb-1">Books</h1>
                    <p className="text-gray-400 text-sm">{books.length} total books</p>
                </div>
                <Link href="/admin/books/new">
                    <button className="px-4 py-2 rounded-lg font-medium text-black flex items-center gap-2"
                        style={{ background: 'linear-gradient(45deg, #C5A059, #E5C375)' }}>
                        <i className="fas fa-plus"></i>
                        Add Book
                    </button>
                </Link>
            </header>

            {/* Search */}
            <div className="mb-6">
                <div className="relative max-w-md">
                    <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"></i>
                    <input
                        type="text"
                        placeholder="Search books..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-white/30"
                    />
                </div>
            </div>

            {/* Books Grid */}
            {isLoading ? (
                <div className="text-center py-12">
                    <i className="fas fa-spinner animate-spin text-2xl" style={{ color: '#C5A065' }}></i>
                </div>
            ) : filteredBooks.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredBooks.map((book, index) => (
                        <motion.div
                            key={book.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="bg-white/5 border border-white/10 rounded-xl overflow-hidden group"
                        >
                            {/* Cover Image */}
                            <div className="aspect-[2/3] relative bg-gray-800">
                                {book.cover_image_url ? (
                                    <img
                                        src={book.cover_image_url}
                                        alt={book.title}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <i className="fas fa-book text-4xl text-gray-600"></i>
                                    </div>
                                )}
                                {/* Status Badge */}
                                <div className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-medium ${book.is_published
                                        ? 'bg-green-500/20 text-green-400'
                                        : 'bg-yellow-500/20 text-yellow-400'
                                    }`}>
                                    {book.is_published ? 'Published' : 'Draft'}
                                </div>
                            </div>

                            {/* Info */}
                            <div className="p-4">
                                <h3 className="font-medium text-sm mb-1 truncate">{book.title}</h3>
                                <p className="text-xs text-gray-500 mb-3">{book.author || 'Unknown'}</p>

                                {/* Actions */}
                                <div className="flex gap-2">
                                    <Link href={`/admin/books/${book.id}`} className="flex-1">
                                        <button className="w-full py-2 text-xs rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
                                            <i className="fas fa-edit mr-1"></i> Edit
                                        </button>
                                    </Link>
                                    <button
                                        onClick={() => deleteBook(book.id)}
                                        className="py-2 px-3 text-xs rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                                    >
                                        <i className="fas fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 text-gray-500">
                    <i className="fas fa-book-open text-4xl mb-4"></i>
                    <p>{searchQuery ? 'No books found' : 'No books yet'}</p>
                    {!searchQuery && (
                        <Link href="/admin/books/new">
                            <button className="mt-4 px-4 py-2 rounded-lg border border-white/20 hover:bg-white/10 transition-colors">
                                Add your first book
                            </button>
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
}
