/**
 * BottomNav Component
 * 
 * Fixed bottom navigation bar with glassmorphism styling.
 * Shows Library, My Books, and Settings tabs.
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavItem {
    href: string;
    icon: string;
    label: string;
}

const navItems: NavItem[] = [
    { href: '/library', icon: 'fa-book-open', label: 'Library' },
    { href: '/my-books', icon: 'fa-tablet-screen-button', label: 'My Books' },
    { href: '/settings', icon: 'fa-gear', label: 'Settings' },
];

export default function BottomNav() {
    const pathname = usePathname();

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50">
            <div
                className="mx-auto max-w-md backdrop-blur-xl flex justify-around items-center h-20 pb-2 rounded-t-2xl"
                style={{
                    background: 'rgba(0, 0, 0, 0.8)',
                    borderTop: '1px solid rgba(197, 160, 101, 0.3)',
                }}
            >
                {navItems.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="flex flex-col items-center gap-1 group w-16"
                        >
                            <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${isActive
                                        ? 'border shadow-[0_0_10px_rgba(197,160,101,0.2)]'
                                        : 'hover:text-white'
                                    }`}
                                style={{
                                    backgroundColor: isActive ? 'rgba(197, 160, 101, 0.1)' : 'transparent',
                                    borderColor: isActive ? '#C5A065' : 'transparent',
                                    color: isActive ? '#C5A065' : '#9CA3AF',
                                }}
                            >
                                <i className={`fa-solid ${item.icon} ${isActive ? '' : 'text-lg'}`}></i>
                            </div>
                            <span
                                className={`text-[0.65rem] font-sans transition-colors ${isActive ? 'font-bold' : 'group-hover:text-white'
                                    }`}
                                style={{ color: isActive ? '#C5A065' : '#9CA3AF' }}
                            >
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
