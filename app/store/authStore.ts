/**
 * Authentication Store using Zustand
 * 
 * Manages the user's access code session with persistence
 * to localStorage for maintaining login state across page refreshes.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// =============================================
// Type Definitions
// =============================================

export interface AuthSession {
    userId: string;
    clientName: string;
    accessCode: string;
    ownedBookIds: string[];
    isAuthenticated: boolean;
    lastLoginAt: string;
}

interface AuthState {
    // Session data
    session: AuthSession | null;
    isLoading: boolean;
    error: string | null;

    // Actions
    login: (session: Omit<AuthSession, 'isAuthenticated' | 'lastLoginAt'>) => void;
    logout: () => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    clearError: () => void;

    // Helpers
    hasBookAccess: (bookId: string) => boolean;
    getOwnedBookIds: () => string[];
}

// =============================================
// Initial State
// =============================================

const initialState = {
    session: null,
    isLoading: false,
    error: null,
};

// =============================================
// Zustand Store with Persistence
// =============================================

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            ...initialState,

            /**
             * Login action - stores the session after successful access code validation
             */
            login: (sessionData) => {
                const fullSession: AuthSession = {
                    ...sessionData,
                    isAuthenticated: true,
                    lastLoginAt: new Date().toISOString(),
                };

                set({
                    session: fullSession,
                    isLoading: false,
                    error: null,
                });
            },

            /**
             * Logout action - clears the session and redirects to login
             */
            logout: () => {
                set({
                    session: null,
                    isLoading: false,
                    error: null,
                });
            },

            /**
             * Set loading state during API calls
             */
            setLoading: (loading) => {
                set({ isLoading: loading });
            },

            /**
             * Set error message for display
             */
            setError: (error) => {
                set({ error, isLoading: false });
            },

            /**
             * Clear any existing error
             */
            clearError: () => {
                set({ error: null });
            },

            /**
             * Check if the current user has access to a specific book
             */
            hasBookAccess: (bookId) => {
                const { session } = get();
                if (!session?.isAuthenticated) return false;
                return session.ownedBookIds.includes(bookId);
            },

            /**
             * Get the list of book IDs the user owns
             */
            getOwnedBookIds: () => {
                const { session } = get();
                return session?.ownedBookIds || [];
            },
        }),
        {
            name: 'sisifos-auth-storage', // localStorage key
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                session: state.session, // Only persist the session, not loading/error states
            }),
        }
    )
);

// =============================================
// Selector Hooks for Common Use Cases
// =============================================

/**
 * Hook to check if user is authenticated
 */
export const useIsAuthenticated = () => {
    return useAuthStore((state) => state.session?.isAuthenticated ?? false);
};

/**
 * Hook to get the current user's name
 */
export const useClientName = () => {
    return useAuthStore((state) => state.session?.clientName ?? null);
};

/**
 * Hook to get loading state
 */
export const useAuthLoading = () => {
    return useAuthStore((state) => state.isLoading);
};

/**
 * Hook to get error state
 */
export const useAuthError = () => {
    return useAuthStore((state) => state.error);
};

export default useAuthStore;
