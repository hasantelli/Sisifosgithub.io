/**
 * Add/Edit Book Page
 * 
 * Form for creating new books or editing existing ones.
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface Chapter {
    id: number;
    title: string;
    content: string;
}

interface BookForm {
    title: string;
    author: string;
    description: string;
    cover_image_url: string;
    is_published: boolean;
    content_source: {
        chapters: Chapter[];
    };
}

export default function EditBookPage() {
    const router = useRouter();
    const params = useParams();
    const bookId = params.id as string;
    const isNew = bookId === 'new';

    const [form, setForm] = useState<BookForm>({
        title: '',
        author: '',
        description: '',
        cover_image_url: '',
        is_published: false,
        content_source: { chapters: [] },
    });
    const [isLoading, setIsLoading] = useState(!isNew);
    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<'details' | 'chapters'>('details');

    useEffect(() => {
        if (!isNew) {
            fetchBook();
        }
    }, [isNew, bookId]);

    const fetchBook = async () => {
        try {
            const response = await fetch(`/api/admin/books/${bookId}`);
            const data = await response.json();
            if (data.success && data.book) {
                setForm({
                    title: data.book.title || '',
                    author: data.book.author || '',
                    description: data.book.description || '',
                    cover_image_url: data.book.cover_image_url || '',
                    is_published: data.book.is_published || false,
                    content_source: data.book.content_source || { chapters: [] },
                });
            }
        } catch (error) {
            console.error('Failed to fetch book:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            const url = isNew ? '/api/admin/books' : `/api/admin/books/${bookId}`;
            const method = isNew ? 'POST' : 'PUT';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });

            if (response.ok) {
                router.push('/admin/books');
            }
        } catch (error) {
            console.error('Failed to save book:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const addChapter = () => {
        const newChapter: Chapter = {
            id: Date.now(),
            title: `Chapter ${form.content_source.chapters.length + 1}`,
            content: '',
        };
        setForm({
            ...form,
            content_source: {
                chapters: [...form.content_source.chapters, newChapter],
            },
        });
    };

    const updateChapter = (index: number, field: keyof Chapter, value: string | number) => {
        const chapters = [...form.content_source.chapters];
        chapters[index] = { ...chapters[index], [field]: value };
        setForm({
            ...form,
            content_source: { chapters },
        });
    };

    const removeChapter = (index: number) => {
        const chapters = form.content_source.chapters.filter((_, i) => i !== index);
        setForm({
            ...form,
            content_source: { chapters },
        });
    };

    if (isLoading) {
        return (
            <div className="p-8 flex justify-center">
                <i className="fas fa-spinner animate-spin text-2xl" style={{ color: '#C5A065' }}></i>
            </div>
        );
    }

    return (
        <div className="p-4 lg:p-8 max-w-4xl mx-auto">
            {/* Header */}
            <header className="mb-6">
                <Link href="/admin/books" className="text-gray-400 hover:text-white text-sm mb-2 inline-block">
                    <i className="fas fa-arrow-left mr-2"></i>Back to Books
                </Link>
                <h1 className="font-serif text-2xl lg:text-3xl">
                    {isNew ? 'Add New Book' : 'Edit Book'}
                </h1>
            </header>

            {/* Tabs */}
            <div className="flex gap-4 mb-6 border-b border-white/10">
                <button
                    onClick={() => setActiveTab('details')}
                    className={`pb-3 px-2 text-sm font-medium transition-colors ${activeTab === 'details'
                            ? 'border-b-2 text-white'
                            : 'text-gray-400 hover:text-white'
                        }`}
                    style={{ borderColor: activeTab === 'details' ? '#C5A065' : 'transparent' }}
                >
                    <i className="fas fa-info-circle mr-2"></i>Details
                </button>
                <button
                    onClick={() => setActiveTab('chapters')}
                    className={`pb-3 px-2 text-sm font-medium transition-colors ${activeTab === 'chapters'
                            ? 'border-b-2 text-white'
                            : 'text-gray-400 hover:text-white'
                        }`}
                    style={{ borderColor: activeTab === 'chapters' ? '#C5A065' : 'transparent' }}
                >
                    <i className="fas fa-list mr-2"></i>Chapters ({form.content_source.chapters.length})
                </button>
            </div>

            <form onSubmit={handleSubmit}>
                {/* Details Tab */}
                {activeTab === 'details' && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-6"
                    >
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Title *</label>
                                <input
                                    type="text"
                                    value={form.title}
                                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-white/30"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Author</label>
                                <input
                                    type="text"
                                    value={form.author}
                                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-white/30"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Description</label>
                            <textarea
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                                rows={4}
                                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-white/30 resize-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-gray-400 mb-2">Cover Image URL</label>
                            <input
                                type="url"
                                value={form.cover_image_url}
                                onChange={(e) => setForm({ ...form, cover_image_url: e.target.value })}
                                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-white/30"
                                placeholder="https://..."
                            />
                            {form.cover_image_url && (
                                <div className="mt-3">
                                    <img src={form.cover_image_url} alt="Preview" className="h-32 rounded-lg object-cover" />
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox"
                                id="is_published"
                                checked={form.is_published}
                                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                                className="w-4 h-4 rounded accent-[#C5A065]"
                            />
                            <label htmlFor="is_published" className="text-sm">Published (visible to readers)</label>
                        </div>
                    </motion.div>
                )}

                {/* Chapters Tab */}
                {activeTab === 'chapters' && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-4"
                    >
                        {form.content_source.chapters.length === 0 ? (
                            <div className="text-center py-12 text-gray-500 bg-white/5 rounded-xl">
                                <i className="fas fa-file-alt text-4xl mb-4"></i>
                                <p>No chapters yet</p>
                            </div>
                        ) : (
                            form.content_source.chapters.map((chapter, index) => (
                                <div key={chapter.id} className="bg-white/5 border border-white/10 rounded-xl p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-sm text-gray-400">Chapter {index + 1}</span>
                                        <button
                                            type="button"
                                            onClick={() => removeChapter(index)}
                                            className="text-red-400 hover:text-red-300 text-sm"
                                        >
                                            <i className="fas fa-trash"></i>
                                        </button>
                                    </div>
                                    <input
                                        type="text"
                                        value={chapter.title}
                                        onChange={(e) => updateChapter(index, 'title', e.target.value)}
                                        placeholder="Chapter title"
                                        className="w-full px-3 py-2 mb-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-white/30 text-sm"
                                    />
                                    <textarea
                                        value={chapter.content}
                                        onChange={(e) => updateChapter(index, 'content', e.target.value)}
                                        placeholder="Chapter content... (Use double line breaks for paragraphs)"
                                        rows={6}
                                        className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-white/30 text-sm resize-none"
                                    />
                                </div>
                            ))
                        )}

                        <button
                            type="button"
                            onClick={addChapter}
                            className="w-full py-3 rounded-lg border border-dashed border-white/20 text-gray-400 hover:text-white hover:border-white/40 transition-colors"
                        >
                            <i className="fas fa-plus mr-2"></i>Add Chapter
                        </button>
                    </motion.div>
                )}

                {/* Actions */}
                <div className="flex gap-4 mt-8 pt-6 border-t border-white/10">
                    <Link href="/admin/books" className="flex-1">
                        <button type="button" className="w-full py-3 rounded-lg border border-white/20 hover:bg-white/10 transition-colors">
                            Cancel
                        </button>
                    </Link>
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="flex-1 py-3 rounded-lg font-medium text-black disabled:opacity-50"
                        style={{ background: 'linear-gradient(45deg, #C5A059, #E5C375)' }}
                    >
                        {isSaving ? (
                            <span><i className="fas fa-spinner animate-spin mr-2"></i>Saving...</span>
                        ) : (
                            <span><i className="fas fa-save mr-2"></i>{isNew ? 'Create Book' : 'Save Changes'}</span>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
