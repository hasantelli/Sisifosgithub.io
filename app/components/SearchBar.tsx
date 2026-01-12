/**
 * SearchBar Component
 * 
 * Reusable search input with glass-morphism styling.
 * Features debounced input, clear button, and animated focus states.
 */

'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface SearchBarProps {
    onSearch: (query: string) => void;
    placeholder?: string;
    className?: string;
}

export default function SearchBar({
    onSearch,
    placeholder = 'Kitap ara...',
    className = '',
}: SearchBarProps) {
    const [query, setQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const debounceRef = useRef<NodeJS.Timeout | null>(null);

    // Debounced search
    useEffect(() => {
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(() => {
            onSearch(query);
        }, 300);

        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        };
    }, [query, onSearch]);

    const handleClear = () => {
        setQuery('');
        onSearch('');
        inputRef.current?.focus();
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`relative ${className}`}
        >
            <div
                className="glass-card rounded-xl px-4 py-3 flex items-center gap-3 transition-all duration-300"
                style={{
                    border: isFocused
                        ? '1px solid #C5A065'
                        : '1px solid rgba(197, 160, 101, 0.3)',
                    boxShadow: isFocused
                        ? '0 0 20px rgba(197, 160, 101, 0.2)'
                        : 'none',
                }}
            >
                {/* Search Icon */}
                <i
                    className="fas fa-search text-sm transition-colors duration-300"
                    style={{ color: isFocused ? '#C5A065' : '#9ca3af' }}
                />

                {/* Input */}
                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder={placeholder}
                    className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none text-sm font-sans"
                    style={{ caretColor: '#C5A065' }}
                />

                {/* Clear Button */}
                <AnimatePresence>
                    {query && (
                        <motion.button
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            onClick={handleClear}
                            className="w-6 h-6 rounded-full flex items-center justify-center transition-colors"
                            style={{
                                backgroundColor: 'rgba(197, 160, 101, 0.2)',
                                color: '#C5A065',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = '#C5A065';
                                e.currentTarget.style.color = '#1a1a1a';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = 'rgba(197, 160, 101, 0.2)';
                                e.currentTarget.style.color = '#C5A065';
                            }}
                        >
                            <i className="fas fa-times text-xs" />
                        </motion.button>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
}
