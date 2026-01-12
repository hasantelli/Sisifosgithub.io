/**
 * LibraryHeader Component
 * 
 * Header with user avatar, greeting, and notification bell.
 * Features glassmorphism styling with gold accents.
 */

'use client';

import { useAuthStore } from '@/store/authStore';

export default function LibraryHeader() {
    const { session } = useAuthStore();

    // Generate initials for avatar placeholder
    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const clientName = session?.clientName || 'Guest';
    const initials = getInitials(clientName);

    return (
        <header
            className="glass-card rounded-2xl p-4 flex items-center justify-between mb-6"
        >
            {/* Left: Avatar & Greeting */}
            <div className="flex items-center gap-3">
                {/* Avatar */}
                <div className="relative">
                    <div
                        className="w-12 h-12 rounded-full border-2 flex items-center justify-center font-serif font-bold text-lg"
                        style={{
                            borderColor: '#C5A065',
                            background: 'linear-gradient(135deg, rgba(197, 160, 101, 0.3), rgba(197, 160, 101, 0.1))',
                            color: '#C5A065',
                        }}
                    >
                        {initials}
                    </div>
                    {/* Online indicator */}
                    <div
                        className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-black"
                        style={{ backgroundColor: '#22c55e' }}
                    ></div>
                </div>

                {/* Greeting */}
                <div className="flex flex-col">
                    <span className="text-[10px] text-gray-400 font-sans tracking-widest uppercase">
                        WELCOME BACK
                    </span>
                    <span className="font-serif text-xl font-medium text-white">
                        {clientName}
                    </span>
                </div>
            </div>

            {/* Right: Notification Bell */}
            <button
                className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center transition-colors"
                style={{
                    border: '1px solid rgba(197, 160, 101, 0.3)',
                    color: '#C5A065',
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#C5A065';
                    e.currentTarget.style.color = 'black';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                    e.currentTarget.style.color = '#C5A065';
                }}
            >
                <i className="fa-regular fa-bell text-lg"></i>
            </button>
        </header>
    );
}
