/**
 * Admin Authentication Store
 * 
 * Manages admin session state with localStorage persistence.
 * Uses a simple password-based authentication for the admin panel.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AdminSession {
    isAuthenticated: boolean;
    loginTime: number | null;
}

interface AdminAuthState {
    session: AdminSession;
    login: (password: string) => boolean;
    logout: () => void;
}

// Admin password - in production, this should be environment variable
const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'sisifos-admin-2024';

const initialSession: AdminSession = {
    isAuthenticated: false,
    loginTime: null,
};

export const useAdminAuthStore = create<AdminAuthState>()(
    persist(
        (set) => ({
            session: initialSession,

            login: (password: string) => {
                if (password === ADMIN_PASSWORD) {
                    set({
                        session: {
                            isAuthenticated: true,
                            loginTime: Date.now(),
                        },
                    });
                    return true;
                }
                return false;
            },

            logout: () => {
                set({ session: initialSession });
            },
        }),
        {
            name: 'sisifos-admin-auth',
        }
    )
);
