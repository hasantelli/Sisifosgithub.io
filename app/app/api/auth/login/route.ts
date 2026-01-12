/**
 * Login API Route
 * 
 * POST /api/auth/login
 * Validates an access code and returns user session data
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Create Supabase client with service role for full access
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function POST(request: NextRequest) {
    try {
        // Parse request body
        const body = await request.json();
        const { accessCode } = body;

        // Validate input
        if (!accessCode || typeof accessCode !== 'string') {
            return NextResponse.json(
                { error: 'Access code is required' },
                { status: 400 }
            );
        }

        // Trim and normalize the access code
        const normalizedCode = accessCode.trim().toUpperCase();

        if (normalizedCode.length < 3) {
            return NextResponse.json(
                { error: 'Access code is too short' },
                { status: 400 }
            );
        }

        // Check if Supabase is configured
        if (!supabaseUrl || !supabaseServiceKey) {
            // Development mode: Use mock data for testing
            console.warn('Supabase not configured, using mock authentication');
            return handleMockAuth(normalizedCode);
        }

        // Create Supabase client with service role
        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        // Call the validate_access_code function (parameter is p_code in the function)
        const { data, error } = await supabase
            .rpc('validate_access_code', { p_code: normalizedCode });

        if (error) {
            console.error('Supabase RPC error:', error);
            return NextResponse.json(
                { error: 'Authentication service unavailable' },
                { status: 503 }
            );
        }

        // Check if any user was found
        if (!data || data.length === 0) {
            return NextResponse.json(
                { error: 'Invalid access code. Please check and try again.' },
                { status: 401 }
            );
        }

        const result = data[0];

        // Return successful authentication response
        return NextResponse.json({
            success: true,
            user: {
                userId: result.access_code_id,
                clientName: result.client_name,
                ownedBookIds: result.owned_book_ids || [],
            },
        });

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            { error: 'An unexpected error occurred' },
            { status: 500 }
        );
    }
}

/**
 * Mock authentication for development/testing
 * Uses the sample data from the seed file
 */
function handleMockAuth(code: string) {
    // Mock users from seed data
    const mockUsers: Record<string, { userId: string; clientName: string; ownedBookIds: string[] }> = {
        'SISIFOS-PREMIUM-2024': {
            userId: 'u1111111-1111-1111-1111-111111111111',
            clientName: 'Ahmet Yıldırım',
            ownedBookIds: [
                'a1b2c3d4-1111-1111-1111-111111111111',
                'a1b2c3d4-2222-2222-2222-222222222222',
                'a1b2c3d4-3333-3333-3333-333333333333',
                'a1b2c3d4-4444-4444-4444-444444444444',
                'a1b2c3d4-5555-5555-5555-555555555555',
                'a1b2c3d4-6666-6666-6666-666666666666',
            ],
        },
        'OKUYUCU-BASIC-001': {
            userId: 'u2222222-2222-2222-2222-222222222222',
            clientName: 'Elif Şahin',
            ownedBookIds: [
                'a1b2c3d4-1111-1111-1111-111111111111',
                'a1b2c3d4-3333-3333-3333-333333333333',
            ],
        },
        'VIP-READER-GOLD': {
            userId: 'u3333333-3333-3333-3333-333333333333',
            clientName: 'Mustafa Çelik',
            ownedBookIds: [
                'a1b2c3d4-1111-1111-1111-111111111111',
                'a1b2c3d4-2222-2222-2222-222222222222',
                'a1b2c3d4-4444-4444-4444-444444444444',
                'a1b2c3d4-5555-5555-5555-555555555555',
            ],
        },
        'DEMO-ACCESS-FREE': {
            userId: 'u4444444-4444-4444-4444-444444444444',
            clientName: 'Demo Kullanıcı',
            ownedBookIds: [
                'a1b2c3d4-1111-1111-1111-111111111111',
            ],
        },
    };

    const user = mockUsers[code];

    if (!user) {
        return NextResponse.json(
            { error: 'Invalid access code. Please check and try again.' },
            { status: 401 }
        );
    }

    return NextResponse.json({
        success: true,
        user,
    });
}
