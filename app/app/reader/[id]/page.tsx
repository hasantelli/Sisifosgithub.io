/**
 * Flipbook Reader Page - Fully Responsive Version
 * 
 * Realistic book-like reader with page flip animation.
 * Adapts to desktop (two-page) and mobile (single-page) views.
 */

'use client';

import { useEffect, useState, useCallback, useRef, forwardRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useAuthStore } from '@/store/authStore';
import ContentProtection from '@/components/ContentProtection';

// Import HTMLFlipBook dynamically to avoid SSR issues
const HTMLFlipBook = dynamic(
    () => import('react-pageflip').then((mod) => mod.default),
    { ssr: false }
);

interface Chapter {
    id: number;
    title: string;
    content: string;
}

interface Book {
    id: string;
    title: string;
    author: string | null;
    description: string | null;
    cover_image_url: string | null;
    content_source: {
        chapters: Chapter[];
    } | null;
}

interface Bookmark {
    id: string;
    page_number: number;
    created_at: string;
}

interface Note {
    id: string;
    page_number: number;
    content: string;
    color: string;
    created_at: string;
    updated_at: string;
}

// Page component for the flipbook
interface PageProps {
    children: React.ReactNode;
    number?: number;
    isTitle?: boolean;
    isMobile?: boolean;
}

const Page = forwardRef<HTMLDivElement, PageProps>(({ children, number, isTitle, isMobile }, ref) => {
    return (
        <div
            ref={ref}
            className="page-content"
            style={{
                width: '100%',
                height: '100%',
                backgroundColor: '#fdfbf7',
                backgroundImage: 'linear-gradient(to right, rgba(0,0,0,0.02) 0%, transparent 5%, transparent 95%, rgba(0,0,0,0.02) 100%)',
                display: 'flex',
                flexDirection: 'column',
                padding: isTitle ? '0' : (isMobile ? '24px 20px' : '40px 45px'),
                boxSizing: 'border-box',
                overflow: 'hidden',
                boxShadow: 'inset -2px 0 5px rgba(0,0,0,0.05)',
                fontFamily: "'Playfair Display', Georgia, serif",
                position: 'relative',
            }}
        >
            {children}
            {number !== undefined && !isTitle && (
                <div
                    style={{
                        position: 'absolute',
                        bottom: isMobile ? '12px' : '20px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        fontSize: isMobile ? '10px' : '12px',
                        color: '#999',
                    }}
                >
                    {number}
                </div>
            )}
        </div>
    );
});
Page.displayName = 'Page';

export default function FlipbookReaderPage() {
    const router = useRouter();
    const params = useParams();
    const bookId = params.id as string;
    const flipBookRef = useRef<{ pageFlip: () => { flipNext: () => void; flipPrev: () => void; turnToPage: (page: number) => void; getCurrentPageIndex: () => number; getPageCount: () => number } }>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const { session } = useAuthStore();
    const [mounted, setMounted] = useState(false);
    const [book, setBook] = useState<Book | null>(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [showThumbnails, setShowThumbnails] = useState(false);
    const [savedProgress, setSavedProgress] = useState<number | null>(null);
    const [showResumeIndicator, setShowResumeIndicator] = useState(false);
    const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Responsive dimensions
    const [isMobile, setIsMobile] = useState(false);
    const [dimensions, setDimensions] = useState({ width: 500, height: 700 });

    // Bookmarks & Notes
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
    const [notes, setNotes] = useState<Note[]>([]);
    const [showNotesPanel, setShowNotesPanel] = useState(false);
    const [noteContent, setNoteContent] = useState('');
    const [noteColor, setNoteColor] = useState('yellow');

    // Calculate responsive dimensions
    useEffect(() => {
        const updateDimensions = () => {
            const screenWidth = window.innerWidth;
            const screenHeight = window.innerHeight;
            const mobile = screenWidth < 768;
            setIsMobile(mobile);

            // Reserve space for toolbars (top: 48px, bottom: 56px)
            const availableHeight = screenHeight - 120;
            const availableWidth = screenWidth - (mobile ? 20 : 100);

            if (mobile) {
                // Single page view for mobile - use most of the screen
                const pageRatio = 0.7; // width/height ratio
                let width = Math.min(availableWidth, 450);
                let height = width / pageRatio;

                if (height > availableHeight) {
                    height = availableHeight;
                    width = height * pageRatio;
                }

                setDimensions({ width: Math.floor(width), height: Math.floor(height) });
            } else {
                // Two-page spread for desktop - larger book
                const pageRatio = 0.65; // width/height ratio per page
                let height = Math.min(availableHeight, 800);
                let singlePageWidth = height * pageRatio;

                // Make sure two pages fit
                if (singlePageWidth * 2 > availableWidth) {
                    singlePageWidth = availableWidth / 2;
                    height = singlePageWidth / pageRatio;
                }

                setDimensions({ width: Math.floor(singlePageWidth), height: Math.floor(height) });
            }
        };

        updateDimensions();
        window.addEventListener('resize', updateDimensions);
        return () => window.removeEventListener('resize', updateDimensions);
    }, []);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Redirect to login if not authenticated
    useEffect(() => {
        if (mounted && !session?.isAuthenticated) {
            router.push('/');
        }
    }, [mounted, session, router]);

    // Fetch book
    const fetchBook = useCallback(async () => {
        if (!session?.accessCode || !bookId) return;

        try {
            setIsLoading(true);
            setError(null);

            const response = await fetch(`/api/books/${bookId}`, {
                headers: {
                    'x-access-code': session.accessCode,
                },
            });

            const data = await response.json();

            if (response.status === 403) {
                setError('You do not have permission to read this book.');
                return;
            }

            if (response.status === 404) {
                setError('Book not found.');
                return;
            }

            if (!response.ok) {
                throw new Error(data.error || 'Failed to load book');
            }

            setBook(data.book);
        } catch (err) {
            console.error('Error fetching book:', err);
            setError(err instanceof Error ? err.message : 'Failed to load book');
        } finally {
            setIsLoading(false);
        }
    }, [session, bookId]);

    useEffect(() => {
        if (mounted && session?.isAuthenticated && bookId) {
            fetchBook();
        }
    }, [mounted, session, bookId, fetchBook]);

    // Load saved reading progress
    const loadProgress = useCallback(async () => {
        if (!session?.accessCode || !bookId) return;

        try {
            const response = await fetch(`/api/progress/${bookId}`, {
                headers: {
                    'x-access-code': session.accessCode,
                },
            });

            if (response.ok) {
                const data = await response.json();
                if (data.progress?.current_page && data.progress.current_page > 1) {
                    setSavedProgress(data.progress.current_page - 1); // Convert to 0-indexed
                    setShowResumeIndicator(true);
                    // Auto-hide resume indicator after 5 seconds
                    setTimeout(() => setShowResumeIndicator(false), 5000);
                }
            }
        } catch (err) {
            console.error('Error loading progress:', err);
        }
    }, [session, bookId]);

    // Save reading progress (debounced)
    const saveProgress = useCallback(async (pageNum: number, total: number) => {
        if (!session?.accessCode || !bookId || total === 0) return;

        // Clear any pending save
        if (saveTimeoutRef.current) {
            clearTimeout(saveTimeoutRef.current);
        }

        // Debounce: wait 2 seconds before saving
        saveTimeoutRef.current = setTimeout(async () => {
            try {
                await fetch('/api/progress', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-access-code': session.accessCode,
                    },
                    body: JSON.stringify({
                        book_id: bookId,
                        current_page: pageNum + 1, // Convert to 1-indexed
                        total_pages: total,
                        current_chapter: 1, // Could be calculated from page
                    }),
                });
            } catch (err) {
                console.error('Error saving progress:', err);
            }
        }, 2000);
    }, [session, bookId]);

    // Load progress when book is loaded
    useEffect(() => {
        if (book && mounted) {
            loadProgress();
        }
    }, [book, mounted, loadProgress]);

    // Resume from saved position
    const resumeReading = useCallback(() => {
        if (savedProgress !== null && flipBookRef.current?.pageFlip) {
            flipBookRef.current.pageFlip().turnToPage(savedProgress);
            setShowResumeIndicator(false);
        }
    }, [savedProgress]);

    // Load bookmarks for this book
    const loadBookmarks = useCallback(async () => {
        if (!session?.accessCode || !bookId) return;

        try {
            const response = await fetch(`/api/bookmarks?book_id=${bookId}`, {
                headers: { 'x-access-code': session.accessCode },
            });

            if (response.ok) {
                const data = await response.json();
                setBookmarks(data.bookmarks || []);
            }
        } catch (err) {
            console.error('Error loading bookmarks:', err);
        }
    }, [session, bookId]);

    // Load notes for this book
    const loadNotes = useCallback(async () => {
        if (!session?.accessCode || !bookId) return;

        try {
            const response = await fetch(`/api/notes?book_id=${bookId}`, {
                headers: { 'x-access-code': session.accessCode },
            });

            if (response.ok) {
                const data = await response.json();
                setNotes(data.notes || []);
            }
        } catch (err) {
            console.error('Error loading notes:', err);
        }
    }, [session, bookId]);

    // Check if current page is bookmarked
    const isPageBookmarked = useCallback((pageNum: number) => {
        return bookmarks.some(b => b.page_number === pageNum);
    }, [bookmarks]);

    // Toggle bookmark on current page
    const toggleBookmark = useCallback(async () => {
        if (!session?.accessCode || !bookId) return;

        const pageNum = currentPage + 1; // 1-indexed for storage
        const isBookmarked = isPageBookmarked(pageNum);

        try {
            if (isBookmarked) {
                // Remove bookmark
                await fetch(`/api/bookmarks?book_id=${bookId}&page_number=${pageNum}`, {
                    method: 'DELETE',
                    headers: { 'x-access-code': session.accessCode },
                });
                setBookmarks(prev => prev.filter(b => b.page_number !== pageNum));
            } else {
                // Add bookmark
                const response = await fetch('/api/bookmarks', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-access-code': session.accessCode,
                    },
                    body: JSON.stringify({ book_id: bookId, page_number: pageNum }),
                });

                if (response.ok) {
                    const data = await response.json();
                    setBookmarks(prev => [...prev, data.bookmark]);
                }
            }
        } catch (err) {
            console.error('Error toggling bookmark:', err);
        }
    }, [session, bookId, currentPage, isPageBookmarked]);

    // Add note to current page
    const addNote = useCallback(async () => {
        if (!session?.accessCode || !bookId || !noteContent.trim()) return;

        const pageNum = currentPage + 1; // 1-indexed for storage

        try {
            const response = await fetch('/api/notes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-access-code': session.accessCode,
                },
                body: JSON.stringify({
                    book_id: bookId,
                    page_number: pageNum,
                    content: noteContent.trim(),
                    color: noteColor,
                }),
            });

            if (response.ok) {
                const data = await response.json();
                setNotes(prev => [...prev, data.note]);
                setNoteContent('');
            }
        } catch (err) {
            console.error('Error adding note:', err);
        }
    }, [session, bookId, currentPage, noteContent, noteColor]);

    // Delete note
    const deleteNote = useCallback(async (noteId: string) => {
        if (!session?.accessCode) return;

        try {
            await fetch(`/api/notes?id=${noteId}`, {
                method: 'DELETE',
                headers: { 'x-access-code': session.accessCode },
            });
            setNotes(prev => prev.filter(n => n.id !== noteId));
        } catch (err) {
            console.error('Error deleting note:', err);
        }
    }, [session]);

    // Get notes for current page
    const currentPageNotes = notes.filter(n => n.page_number === currentPage + 1);

    // Load bookmarks and notes when book is loaded
    useEffect(() => {
        if (book && mounted) {
            loadBookmarks();
            loadNotes();
        }
    }, [book, mounted, loadBookmarks, loadNotes]);

    // Save progress on unmount
    useEffect(() => {
        return () => {
            if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current);
            }
        };
    }, []);

    // Generate pages from chapters - smart word-based splitting
    const generatePages = useCallback(() => {
        if (!book?.content_source?.chapters) return [];

        const pages: { type: 'cover' | 'title' | 'chapter-title' | 'content' | 'back'; content: string; title?: string; chapterNum?: number }[] = [];

        // Calculate limits dynamically based on page dimensions
        // Page padding: mobile 24px 20px, desktop 40px 45px
        const paddingX = isMobile ? 40 : 90; // both sides
        const paddingY = isMobile ? 48 : 80; // top + bottom (includes page number area)
        const fontSize = isMobile ? 14 : 16;
        const lineHeight = 1.7;

        // Available content area
        const contentWidth = dimensions.width - paddingX;
        const contentHeight = dimensions.height - paddingY - 30; // extra 30px for page number

        // Estimate characters per line based on approximate character width
        // Average character width is approximately 0.5x font size for serif fonts
        const avgCharWidth = fontSize * 0.48;
        const charsPerLine = Math.floor(contentWidth / avgCharWidth);

        // Estimate lines per page
        const lineHeightPx = fontSize * lineHeight;
        const linesPerPage = Math.floor(contentHeight / lineHeightPx);

        // Calculate max chars per page with some safety margin (90%)
        const safetyFactor = 0.85;
        const maxCharsPerPage = Math.floor(charsPerLine * linesPerPage * safetyFactor);
        const maxLinesPerPage = Math.floor(linesPerPage * safetyFactor);

        // Use calculated values with minimum fallbacks
        const effectiveMaxChars = Math.max(maxCharsPerPage, isMobile ? 400 : 800);
        const effectiveMaxLines = Math.max(maxLinesPerPage, isMobile ? 12 : 20);
        const effectiveCharsPerLine = Math.max(charsPerLine, isMobile ? 30 : 50);

        // Helper function to split text by words, respecting page limits
        const splitTextIntoPages = (text: string): string[] => {
            const result: string[] = [];

            // First split by paragraphs to preserve structure
            const paragraphs = text.split(/\n+/).filter(p => p.trim());
            let currentPage = '';
            let currentLineCount = 0;

            for (const paragraph of paragraphs) {
                // Estimate line count for this paragraph
                const paragraphLines = Math.ceil(paragraph.length / effectiveCharsPerLine) + 1; // +1 for paragraph spacing

                // Check if adding this paragraph would exceed limits
                if (currentPage.length > 0 &&
                    (currentPage.length + paragraph.length > effectiveMaxChars ||
                        currentLineCount + paragraphLines > effectiveMaxLines)) {
                    // Save current page and start new one
                    result.push(currentPage.trim());
                    currentPage = '';
                    currentLineCount = 0;
                }

                // If paragraph itself is too long, split it by words
                if (paragraph.length > effectiveMaxChars) {
                    // Save any pending content first
                    if (currentPage.trim()) {
                        result.push(currentPage.trim());
                        currentPage = '';
                        currentLineCount = 0;
                    }

                    // Split long paragraph by words
                    const words = paragraph.split(/\s+/);
                    let chunk = '';

                    for (const word of words) {
                        const chunkLines = Math.ceil(chunk.length / effectiveCharsPerLine);
                        if ((chunk.length + word.length + 1 > effectiveMaxChars || chunkLines >= effectiveMaxLines) && chunk) {
                            result.push(chunk.trim());
                            chunk = word;
                        } else {
                            chunk += (chunk ? ' ' : '') + word;
                        }
                    }

                    if (chunk.trim()) {
                        currentPage = chunk;
                        currentLineCount = Math.ceil(chunk.length / effectiveCharsPerLine);
                    }
                } else {
                    currentPage += (currentPage ? '\n\n' : '') + paragraph;
                    currentLineCount += paragraphLines;
                }
            }

            if (currentPage.trim()) {
                result.push(currentPage.trim());
            }

            return result.length > 0 ? result : [''];
        };

        // Cover page
        pages.push({ type: 'cover', content: '', title: book.title });

        // Title page
        pages.push({ type: 'title', content: '', title: book.title });

        // Chapter pages
        book.content_source.chapters.forEach((chapter, idx) => {
            // Chapter title page
            pages.push({
                type: 'chapter-title',
                content: '',
                title: chapter.title,
                chapterNum: idx + 1,
            });

            // Split chapter content into pages
            const contentPages = splitTextIntoPages(chapter.content);
            contentPages.forEach(pageContent => {
                pages.push({ type: 'content', content: pageContent });
            });
        });

        // Back cover
        pages.push({ type: 'back', content: '' });

        return pages;
    }, [book, isMobile]);

    const pages = generatePages();

    useEffect(() => {
        setTotalPages(pages.length);
    }, [pages.length]);

    // Navigation handlers
    const nextPage = () => {
        if (flipBookRef.current?.pageFlip) {
            flipBookRef.current.pageFlip().flipNext();
        }
    };

    const prevPage = () => {
        if (flipBookRef.current?.pageFlip) {
            flipBookRef.current.pageFlip().flipPrev();
        }
    };

    const goToPage = (pageNum: number) => {
        if (flipBookRef.current?.pageFlip) {
            flipBookRef.current.pageFlip().turnToPage(pageNum);
            setShowThumbnails(false);
        }
    };

    const onPageFlip = useCallback((e: { data: number }) => {
        setCurrentPage(e.data);
        // Save progress when page changes
        if (totalPages > 0) {
            saveProgress(e.data, totalPages);
        }
    }, [totalPages, saveProgress]);

    // Fullscreen toggle
    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    // Loading state
    if (!mounted || !session?.isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#2a2a2a]">
                <div className="animate-spin-slow">
                    <i className="fas fa-spinner text-4xl" style={{ color: '#C5A065' }}></i>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="min-h-screen bg-[#2a2a2a] text-white flex items-center justify-center p-4">
                <div className="glass-card rounded-2xl p-8 max-w-md text-center">
                    <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                        <i className="fas fa-lock text-2xl text-red-400"></i>
                    </div>
                    <h2 className="font-serif text-xl mb-2">Access Denied</h2>
                    <p className="text-gray-400 mb-6">{error}</p>
                    <Link href="/library">
                        <button className="px-6 py-3 rounded-lg border transition-colors"
                            style={{ borderColor: '#C5A065', color: '#C5A065' }}
                        >
                            <i className="fas fa-arrow-left mr-2"></i>
                            Back to Library
                        </button>
                    </Link>
                </div>
            </div>
        );
    }

    // Loading book
    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#2a2a2a] text-white flex flex-col items-center justify-center">
                <i className="fas fa-book-open text-4xl mb-4 animate-pulse" style={{ color: '#C5A065' }}></i>
                <p className="text-gray-400">Loading book...</p>
            </div>
        );
    }

    const fontSize = isMobile ? 14 : 16;
    const titleFontSize = isMobile ? 20 : 28;

    return (
        <ContentProtection>
            <div
                className="min-h-screen bg-[#323232] text-white flex flex-col overflow-hidden"
                style={{
                    backgroundImage: 'radial-gradient(ellipse at center, #3a3a3a 0%, #2a2a2a 50%, #1a1a1a 100%)',
                    height: '100dvh',
                }}
            >
                {/* Top Toolbar */}
                <header className="h-12 bg-black/70 backdrop-blur flex items-center justify-between px-3 sm:px-4 z-50 flex-shrink-0">
                    <Link href="/library" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
                        <i className="fas fa-arrow-left"></i>
                        <span className="hidden sm:inline text-sm">Library</span>
                    </Link>

                    <h1 className="font-serif text-xs sm:text-sm truncate max-w-[150px] sm:max-w-[300px]" style={{ color: '#C5A065' }}>
                        {book?.title}
                    </h1>

                    <div className="flex items-center gap-2 sm:gap-3">
                        {/* Bookmark Toggle */}
                        <button
                            onClick={toggleBookmark}
                            className={`w-8 h-8 flex items-center justify-center transition-colors ${isPageBookmarked(currentPage + 1) ? 'text-[#C5A065]' : 'text-gray-400 hover:text-white'
                                }`}
                            title={isPageBookmarked(currentPage + 1) ? 'Yer işaretini kaldır' : 'Yer işareti ekle'}
                        >
                            <i className={`fas fa-bookmark text-sm`}></i>
                        </button>

                        {/* Notes Panel Toggle */}
                        <button
                            onClick={() => setShowNotesPanel(!showNotesPanel)}
                            className={`w-8 h-8 flex items-center justify-center transition-colors relative ${showNotesPanel ? 'text-[#C5A065]' : 'text-gray-400 hover:text-white'
                                }`}
                            title="Notlar"
                        >
                            <i className="fas fa-sticky-note text-sm"></i>
                            {notes.length > 0 && (
                                <span
                                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] flex items-center justify-center"
                                    style={{ backgroundColor: '#C5A065', color: '#1a1a1a' }}
                                >
                                    {notes.length}
                                </span>
                            )}
                        </button>

                        {/* Thumbnails */}
                        <button
                            onClick={() => setShowThumbnails(!showThumbnails)}
                            className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                            title="Sayfalar"
                        >
                            <i className="fas fa-th-large text-sm"></i>
                        </button>

                        {/* Fullscreen */}
                        <button
                            onClick={toggleFullscreen}
                            className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors hidden sm:flex"
                            title="Tam Ekran"
                        >
                            <i className={`fas fa-${isFullscreen ? 'compress' : 'expand'} text-sm`}></i>
                        </button>
                    </div>
                </header>

                {/* Resume Indicator */}
                {showResumeIndicator && savedProgress !== null && (
                    <div className="fixed top-16 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
                        <button
                            onClick={resumeReading}
                            className="flex items-center gap-2 px-4 py-2 rounded-full shadow-lg transition-all hover:scale-105"
                            style={{
                                background: 'linear-gradient(135deg, #C5A065 0%, #E5C375 100%)',
                                color: '#1a1a1a',
                            }}
                        >
                            <i className="fas fa-bookmark"></i>
                            <span className="text-sm font-medium">
                                Sayfa {savedProgress + 1}&apos;den devam et
                            </span>
                            <i className="fas fa-chevron-right text-xs"></i>
                        </button>
                    </div>
                )}

                {/* Thumbnail Panel */}
                {showThumbnails && (
                    <div className="fixed inset-0 z-40 bg-black/90 backdrop-blur overflow-auto p-4 sm:p-8 pt-16">
                        <div className="max-w-4xl mx-auto">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="font-serif text-lg sm:text-xl" style={{ color: '#C5A065' }}>Pages</h2>
                                <button
                                    onClick={() => setShowThumbnails(false)}
                                    className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-gray-400 hover:text-white"
                                >
                                    <i className="fas fa-times"></i>
                                </button>
                            </div>
                            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 sm:gap-3">
                                {pages.map((page, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => goToPage(idx)}
                                        className={`aspect-[3/4] rounded border transition-all hover:scale-105 ${idx === currentPage ? 'border-2 shadow-lg' : 'border-white/20'
                                            }`}
                                        style={{
                                            backgroundColor: '#fdfbf7',
                                            borderColor: idx === currentPage ? '#C5A065' : undefined,
                                        }}
                                    >
                                        <div className="w-full h-full flex items-center justify-center text-gray-800 text-xs">
                                            {idx + 1}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Notes Panel */}
                {showNotesPanel && (
                    <div className="fixed inset-y-0 right-0 w-80 sm:w-96 z-40 bg-black/95 backdrop-blur border-l border-white/10 flex flex-col">
                        {/* Header */}
                        <div className="h-12 flex items-center justify-between px-4 border-b border-white/10">
                            <h2 className="font-serif text-lg" style={{ color: '#C5A065' }}>
                                <i className="fas fa-sticky-note mr-2"></i>
                                Notlar
                            </h2>
                            <button
                                onClick={() => setShowNotesPanel(false)}
                                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-gray-400 hover:text-white"
                            >
                                <i className="fas fa-times"></i>
                            </button>
                        </div>

                        {/* Add Note Form */}
                        <div className="p-4 border-b border-white/10">
                            <p className="text-xs text-gray-400 mb-2">
                                Sayfa {currentPage + 1} için not ekle
                            </p>
                            <textarea
                                value={noteContent}
                                onChange={(e) => setNoteContent(e.target.value)}
                                placeholder="Notunuzu yazın..."
                                className="w-full h-20 bg-white/5 border border-white/10 rounded-lg p-3 text-sm text-white placeholder-gray-500 resize-none focus:outline-none focus:border-[#C5A065]"
                            />
                            <div className="flex items-center justify-between mt-2">
                                {/* Color Picker */}
                                <div className="flex items-center gap-2">
                                    {['yellow', 'blue', 'green', 'pink'].map((color) => (
                                        <button
                                            key={color}
                                            onClick={() => setNoteColor(color)}
                                            className={`w-6 h-6 rounded-full border-2 transition-transform ${noteColor === color ? 'scale-110 border-white' : 'border-transparent'
                                                }`}
                                            style={{
                                                backgroundColor:
                                                    color === 'yellow' ? '#fef08a' :
                                                        color === 'blue' ? '#93c5fd' :
                                                            color === 'green' ? '#86efac' :
                                                                '#f9a8d4'
                                            }}
                                        />
                                    ))}
                                </div>
                                <button
                                    onClick={addNote}
                                    disabled={!noteContent.trim()}
                                    className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${noteContent.trim()
                                            ? 'bg-[#C5A065] text-black hover:bg-[#D5B075]'
                                            : 'bg-white/10 text-gray-500 cursor-not-allowed'
                                        }`}
                                >
                                    Ekle
                                </button>
                            </div>
                        </div>

                        {/* Notes List */}
                        <div className="flex-1 overflow-auto p-4 space-y-3">
                            {notes.length === 0 ? (
                                <div className="text-center text-gray-500 py-8">
                                    <i className="fas fa-sticky-note text-4xl mb-3 opacity-50"></i>
                                    <p>Henüz not eklenmemiş</p>
                                </div>
                            ) : (
                                notes.map((note) => (
                                    <div
                                        key={note.id}
                                        className="rounded-lg p-3 relative group"
                                        style={{
                                            backgroundColor:
                                                note.color === 'yellow' ? 'rgba(254, 240, 138, 0.15)' :
                                                    note.color === 'blue' ? 'rgba(147, 197, 253, 0.15)' :
                                                        note.color === 'green' ? 'rgba(134, 239, 172, 0.15)' :
                                                            'rgba(249, 168, 212, 0.15)',
                                            borderLeft: `3px solid ${note.color === 'yellow' ? '#fef08a' :
                                                    note.color === 'blue' ? '#93c5fd' :
                                                        note.color === 'green' ? '#86efac' :
                                                            '#f9a8d4'
                                                }`
                                        }}
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <button
                                                onClick={() => goToPage(note.page_number - 1)}
                                                className="text-xs px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 transition-colors"
                                                style={{ color: '#C5A065' }}
                                            >
                                                Sayfa {note.page_number}
                                            </button>
                                            <button
                                                onClick={() => deleteNote(note.id)}
                                                className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center text-red-400 hover:bg-red-500/40 transition-all"
                                            >
                                                <i className="fas fa-trash-alt text-xs"></i>
                                            </button>
                                        </div>
                                        <p className="text-sm text-gray-300 mt-2 whitespace-pre-wrap">
                                            {note.content}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Bookmarks Section */}
                        {bookmarks.length > 0 && (
                            <div className="border-t border-white/10 p-4">
                                <h3 className="text-sm font-medium text-gray-400 mb-2">
                                    <i className="fas fa-bookmark mr-2" style={{ color: '#C5A065' }}></i>
                                    Yer İşaretleri ({bookmarks.length})
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {bookmarks.map((bookmark) => (
                                        <button
                                            key={bookmark.id}
                                            onClick={() => {
                                                goToPage(bookmark.page_number - 1);
                                                setShowNotesPanel(false);
                                            }}
                                            className="px-3 py-1 rounded-full text-xs bg-[#C5A065]/20 text-[#C5A065] hover:bg-[#C5A065]/40 transition-colors"
                                        >
                                            Sayfa {bookmark.page_number}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Main Flipbook Area */}
                <main
                    ref={containerRef}
                    className="flex-1 flex items-center justify-center relative overflow-hidden"
                    style={{ minHeight: 0 }}
                >
                    {/* Left Navigation Arrow */}
                    <button
                        onClick={prevPage}
                        disabled={currentPage === 0}
                        className={`absolute left-1 sm:left-4 top-1/2 -translate-y-1/2 w-8 sm:w-12 h-16 sm:h-24 flex items-center justify-center transition-opacity z-20 ${currentPage === 0 ? 'opacity-20 cursor-not-allowed' : 'opacity-60 hover:opacity-100'
                            }`}
                    >
                        <i className="fas fa-chevron-left text-xl sm:text-3xl text-white"></i>
                    </button>

                    {/* Flipbook Container */}
                    <div
                        className="flipbook-container relative"
                        style={{ perspective: '2500px' }}
                    >
                        {mounted && pages.length > 0 && (
                            <HTMLFlipBook
                                ref={flipBookRef as React.RefObject<never>}
                                width={dimensions.width}
                                height={dimensions.height}
                                size="fixed"
                                minWidth={200}
                                maxWidth={800}
                                minHeight={300}
                                maxHeight={1000}
                                showCover={true}
                                mobileScrollSupport={true}
                                onFlip={onPageFlip}
                                className="flipbook"
                                style={{}}
                                startPage={0}
                                drawShadow={true}
                                flippingTime={600}
                                usePortrait={isMobile}
                                startZIndex={0}
                                autoSize={false}
                                maxShadowOpacity={0.5}
                                showPageCorners={true}
                                disableFlipByClick={false}
                                swipeDistance={30}
                                clickEventForward={true}
                                useMouseEvents={true}
                            >
                                {pages.map((page, idx) => (
                                    <div key={idx} className="page">
                                        {page.type === 'cover' ? (
                                            <Page isTitle isMobile={isMobile}>
                                                <div
                                                    className="w-full h-full flex flex-col items-center justify-center text-center p-4"
                                                    style={{
                                                        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
                                                        color: '#C5A065',
                                                    }}
                                                >
                                                    <h1
                                                        className="font-serif font-bold mb-4 px-4 leading-tight"
                                                        style={{
                                                            fontSize: `${titleFontSize}px`,
                                                            textShadow: '0 2px 10px rgba(0,0,0,0.5)',
                                                        }}
                                                    >
                                                        {page.title}
                                                    </h1>
                                                    <p className="text-sm text-gray-400">{book?.author}</p>
                                                </div>
                                            </Page>
                                        ) : page.type === 'title' ? (
                                            <Page isTitle isMobile={isMobile}>
                                                <div className="w-full h-full flex flex-col items-center justify-center text-center bg-[#fdfbf7] p-4">
                                                    <div className="w-12 sm:w-16 h-1 mb-6 sm:mb-8" style={{ backgroundColor: '#C5A065' }}></div>
                                                    <h1
                                                        className="font-serif font-bold mb-4 text-gray-800 px-2 leading-tight"
                                                        style={{ fontSize: `${titleFontSize - 4}px` }}
                                                    >
                                                        {page.title}
                                                    </h1>
                                                    <p className="text-sm text-gray-500">{book?.author}</p>
                                                    <div className="w-12 sm:w-16 h-1 mt-6 sm:mt-8" style={{ backgroundColor: '#C5A065' }}></div>
                                                </div>
                                            </Page>
                                        ) : page.type === 'chapter-title' ? (
                                            <Page number={idx} isMobile={isMobile}>
                                                <div className="w-full h-full flex flex-col items-center justify-center text-center">
                                                    <span className="text-xs uppercase tracking-widest text-gray-400 mb-2">
                                                        Chapter {page.chapterNum}
                                                    </span>
                                                    <h2
                                                        className="font-serif font-bold text-gray-800 px-2 leading-tight"
                                                        style={{ fontSize: `${isMobile ? 16 : 20}px` }}
                                                    >
                                                        {page.title}
                                                    </h2>
                                                    <div className="w-10 sm:w-12 h-0.5 mt-4 sm:mt-6" style={{ backgroundColor: '#C5A065' }}></div>
                                                </div>
                                            </Page>
                                        ) : page.type === 'back' ? (
                                            <Page isTitle isMobile={isMobile}>
                                                <div
                                                    className="w-full h-full flex flex-col items-center justify-center text-center"
                                                    style={{
                                                        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
                                                        color: '#C5A065',
                                                    }}
                                                >
                                                    <i className="fas fa-book text-3xl sm:text-4xl mb-4"></i>
                                                    <p className="text-sm text-gray-400">Son</p>
                                                </div>
                                            </Page>
                                        ) : (
                                            <Page number={idx} isMobile={isMobile}>
                                                <div
                                                    className="text-gray-800 leading-relaxed overflow-hidden h-full"
                                                    style={{ fontSize: `${fontSize}px`, lineHeight: 1.7 }}
                                                >
                                                    {page.content.split('\n\n').map((p, pIdx) => (
                                                        <p
                                                            key={pIdx}
                                                            className="mb-3 sm:mb-4 text-justify"
                                                            style={{ textIndent: '1.5em' }}
                                                        >
                                                            {p}
                                                        </p>
                                                    ))}
                                                </div>
                                            </Page>
                                        )}
                                    </div>
                                ))}
                            </HTMLFlipBook>
                        )}
                    </div>

                    {/* Right Navigation Arrow */}
                    <button
                        onClick={nextPage}
                        disabled={currentPage >= totalPages - 1}
                        className={`absolute right-1 sm:right-4 top-1/2 -translate-y-1/2 w-8 sm:w-12 h-16 sm:h-24 flex items-center justify-center transition-opacity z-20 ${currentPage >= totalPages - 1 ? 'opacity-20 cursor-not-allowed' : 'opacity-60 hover:opacity-100'
                            }`}
                    >
                        <i className="fas fa-chevron-right text-xl sm:text-3xl text-white"></i>
                    </button>
                </main>

                {/* Bottom Toolbar */}
                <footer className="h-14 bg-black/70 backdrop-blur flex items-center justify-center gap-3 sm:gap-6 px-4 z-50 flex-shrink-0">
                    {/* First Page */}
                    <button
                        onClick={() => goToPage(0)}
                        className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                        title="First Page"
                    >
                        <i className="fas fa-step-backward text-sm"></i>
                    </button>

                    {/* Previous */}
                    <button
                        onClick={prevPage}
                        className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                        title="Previous Page"
                    >
                        <i className="fas fa-chevron-left text-sm"></i>
                    </button>

                    {/* Page Counter */}
                    <div className="text-sm text-gray-400 min-w-[60px] sm:min-w-[80px] text-center">
                        <span style={{ color: '#C5A065' }}>{currentPage + 1}</span> / {totalPages}
                    </div>

                    {/* Next */}
                    <button
                        onClick={nextPage}
                        className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                        title="Next Page"
                    >
                        <i className="fas fa-chevron-right text-sm"></i>
                    </button>

                    {/* Last Page */}
                    <button
                        onClick={() => goToPage(totalPages - 1)}
                        className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                        title="Last Page"
                    >
                        <i className="fas fa-step-forward text-sm"></i>
                    </button>
                </footer>

                {/* Flipbook Styles */}
                <style jsx global>{`
          .flipbook {
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
          }
          
          .flipbook .page {
            background: #fdfbf7;
          }
          
          .page-content {
            position: relative;
          }
        `}</style>
            </div>
        </ContentProtection>
    );
}
