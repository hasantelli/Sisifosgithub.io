/**
 * BookCard Component
 * 
 * Displays a book in the library grid with owned/locked states.
 * Features glassmorphism styling with gold accents.
 */

'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

interface BookCardProps {
    id: string;
    title: string;
    author: string | null;
    coverImageUrl: string | null;
    isOwned: boolean;
    index: number;
}

export default function BookCard({
    id,
    title,
    author,
    coverImageUrl,
    isOwned,
    index,
}: BookCardProps) {
    // Default cover image if none provided
    const coverImage = coverImageUrl || '/images/default-cover.jpg';

    return (
        <motion.article
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            className={`glass-card rounded-lg overflow-hidden flex flex-col h-full group ${!isOwned ? 'opacity-80' : ''
                }`}
        >
            {/* Book Cover Image */}
            <div className={`relative aspect-[2/3] w-full overflow-hidden ${!isOwned ? 'grayscale' : ''}`}>
                <img
                    alt={title}
                    className={`w-full h-full object-cover ${isOwned ? 'group-hover:scale-105' : ''
                        } transition-transform duration-500`}
                    src={coverImage}
                />

                {/* Status Badge */}
                {isOwned ? (
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md px-3 py-1 rounded-full border border-gold/60 shadow-lg">
                        <span className="text-[0.6rem] font-bold glow-text tracking-widest uppercase" style={{ color: '#C5A065' }}>
                            UNLOCKED
                        </span>
                    </div>
                ) : (
                    /* Locked Overlay */
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-black/40 border flex items-center justify-center backdrop-blur-sm" style={{ borderColor: '#C5A065' }}>
                            <i className="fa-solid fa-lock text-sm" style={{ color: '#C5A065' }}></i>
                        </div>
                    </div>
                )}
            </div>

            {/* Book Info */}
            <div className="p-2 flex flex-col flex-grow justify-between gap-2">
                <div className="text-center">
                    <h4 className={`font-serif text-xs font-bold leading-tight line-clamp-2 mb-1 ${isOwned ? 'text-white' : 'text-gray-300'
                        }`}>
                        {title}
                    </h4>
                    <p className={`text-[0.6rem] font-sans ${isOwned ? 'text-gray-400' : 'text-gray-500'}`}>
                        {author || 'Unknown Author'}
                    </p>
                </div>

                {/* Action Button */}
                {isOwned ? (
                    <Link href={`/reader/${id}`}>
                        <button className="w-full text-[0.6rem] font-bold uppercase tracking-wide border rounded-full hover:text-black transition-colors mt-auto py-1.5"
                            style={{
                                borderColor: '#C5A065',
                                color: '#C5A065',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = '#C5A065';
                                e.currentTarget.style.color = 'black';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'transparent';
                                e.currentTarget.style.color = '#C5A065';
                            }}
                        >
                            Read Now
                        </button>
                    </Link>
                ) : (
                    <button
                        className="w-full text-[0.6rem] font-bold uppercase tracking-wide border border-gray-600 text-gray-400 rounded-full transition-colors mt-auto py-1.5 cursor-not-allowed"
                        disabled
                    >
                        Locked
                    </button>
                )}
            </div>
        </motion.article>
    );
}
