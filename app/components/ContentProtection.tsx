/**
 * Content Protection Component
 * 
 * Wraps content to prevent:
 * - Right-click context menu
 * - Text selection
 * - Drag and drop of images
 * - Print screen (partially)
 */

'use client';

import { useEffect, ReactNode } from 'react';

interface ContentProtectionProps {
    children: ReactNode;
}

export default function ContentProtection({ children }: ContentProtectionProps) {
    useEffect(() => {
        // Disable right-click context menu
        const handleContextMenu = (e: MouseEvent) => {
            e.preventDefault();
            return false;
        };

        // Disable keyboard shortcuts for copying
        const handleKeyDown = (e: KeyboardEvent) => {
            // Disable Ctrl+C, Ctrl+A, Ctrl+S, Ctrl+P
            if (e.ctrlKey && ['c', 'a', 's', 'p'].includes(e.key.toLowerCase())) {
                e.preventDefault();
                return false;
            }
            // Disable F12 (DevTools)
            if (e.key === 'F12') {
                e.preventDefault();
                return false;
            }
            // Disable Ctrl+Shift+I (DevTools)
            if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'i') {
                e.preventDefault();
                return false;
            }
        };

        // Disable drag start on images
        const handleDragStart = (e: DragEvent) => {
            e.preventDefault();
            return false;
        };

        // Disable text selection via selectstart event
        const handleSelectStart = (e: Event) => {
            e.preventDefault();
            return false;
        };

        // Add event listeners
        document.addEventListener('contextmenu', handleContextMenu);
        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('dragstart', handleDragStart);
        document.addEventListener('selectstart', handleSelectStart);

        // Cleanup on unmount
        return () => {
            document.removeEventListener('contextmenu', handleContextMenu);
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('dragstart', handleDragStart);
            document.removeEventListener('selectstart', handleSelectStart);
        };
    }, []);

    return (
        <div
            className="content-protected"
            style={{
                userSelect: 'none',
                WebkitUserSelect: 'none',
                MozUserSelect: 'none',
                msUserSelect: 'none',
            }}
            onCopy={(e) => e.preventDefault()}
            onCut={(e) => e.preventDefault()}
            onPaste={(e) => e.preventDefault()}
        >
            {children}
        </div>
    );
}
