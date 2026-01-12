/**
 * Supabase Client Configuration
 * 
 * This module provides a configured Supabase client instance
 * for database operations in the e-book platform.
 */

import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types/database.types';

// Environment variables for Supabase connection
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Validate environment variables
if (!supabaseUrl || !supabaseAnonKey) {
    console.warn(
        'Missing Supabase environment variables. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY'
    );
}

/**
 * Supabase client for browser/client-side operations
 * Uses the anonymous key for public access
 */
export const supabase = createClient<Database>(
    supabaseUrl || 'https://placeholder.supabase.co',
    supabaseAnonKey || 'placeholder-key',
    {
        auth: {
            persistSession: false, // We manage our own sessions with access codes
            autoRefreshToken: false,
        },
    }
);

/**
 * Create a Supabase client with the service role key
 * Only use this on the server side for admin operations
 */
export function createServiceClient() {
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!serviceRoleKey) {
        throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY environment variable');
    }

    return createClient<Database>(supabaseUrl, serviceRoleKey, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
        },
    });
}

export default supabase;
