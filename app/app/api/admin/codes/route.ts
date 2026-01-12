/**
 * Admin Codes API Route
 * 
 * GET /api/admin/codes - List all access codes
 * POST /api/admin/codes - Create new code
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Mock data for development
const mockCodes = [
    {
        id: 'code-1111',
        code: 'SISIFOS-PREMIUM-2024',
        is_active: true,
        client_id: 'client-1',
        client_name: 'Ahmet Yıldırım',
        books_count: 6,
        created_at: '2024-01-01T00:00:00Z',
    },
    {
        id: 'code-2222',
        code: 'OKUYUCU-BASIC-001',
        is_active: true,
        client_id: 'client-2',
        client_name: 'Elif Şahin',
        books_count: 2,
        created_at: '2024-01-02T00:00:00Z',
    },
    {
        id: 'code-3333',
        code: 'VIP-READER-GOLD',
        is_active: true,
        client_id: 'client-3',
        client_name: 'Mustafa Çelik',
        books_count: 4,
        created_at: '2024-01-03T00:00:00Z',
    },
    {
        id: 'code-4444',
        code: 'DEMO-ACCESS-FREE',
        is_active: true,
        client_id: 'client-4',
        client_name: 'Demo Kullanıcı',
        books_count: 1,
        created_at: '2024-01-04T00:00:00Z',
    },
];

export { mockCodes };

export async function GET() {
    try {
        if (!supabaseUrl || !supabaseServiceKey) {
            return NextResponse.json({
                success: true,
                codes: mockCodes,
            });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        const { data, error } = await supabase
            .from('access_codes')
            .select(`
        *,
        clients(name)
      `)
            .order('created_at', { ascending: false });

        if (error) throw error;

        // Transform to include client name and book count
        const codes = await Promise.all((data || []).map(async (code) => {
            const { count } = await supabase
                .from('book_permissions')
                .select('*', { count: 'exact', head: true })
                .eq('access_code_id', code.id);

            return {
                ...code,
                client_name: code.clients?.name,
                books_count: count || 0,
            };
        }));

        return NextResponse.json({
            success: true,
            codes,
        });

    } catch (error) {
        console.error('Failed to fetch codes:', error);
        return NextResponse.json({ error: 'Failed to fetch codes' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { code, client_id, is_active } = body;

        if (!code) {
            return NextResponse.json({ error: 'Code is required' }, { status: 400 });
        }

        if (!supabaseUrl || !supabaseServiceKey) {
            const newCode = {
                id: uuidv4(),
                code: code.toUpperCase(),
                client_id: client_id || null,
                client_name: '',
                is_active: is_active !== false,
                books_count: 0,
                created_at: new Date().toISOString(),
            };
            mockCodes.unshift(newCode);

            return NextResponse.json({
                success: true,
                code: newCode,
            });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        const { data, error } = await supabase
            .from('access_codes')
            .insert({
                code: code.toUpperCase(),
                client_id: client_id || null,
                is_active: is_active !== false,
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({
            success: true,
            code: data,
        });

    } catch (error) {
        console.error('Failed to create code:', error);
        return NextResponse.json({ error: 'Failed to create code' }, { status: 500 });
    }
}
