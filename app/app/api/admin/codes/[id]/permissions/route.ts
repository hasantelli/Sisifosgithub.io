/**
 * Access Code Permissions API
 * 
 * GET /api/admin/codes/[id]/permissions - Get book permissions
 * POST /api/admin/codes/[id]/permissions - Grant book access
 * DELETE /api/admin/codes/[id]/permissions - Revoke book access
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Mock permissions storage
const mockPermissions: Record<string, string[]> = {
    'code-1111': [
        'a1b2c3d4-1111-1111-1111-111111111111',
        'a1b2c3d4-2222-2222-2222-222222222222',
        'a1b2c3d4-3333-3333-3333-333333333333',
        'a1b2c3d4-4444-4444-4444-444444444444',
        'a1b2c3d4-5555-5555-5555-555555555555',
        'a1b2c3d4-6666-6666-6666-666666666666',
    ],
    'code-2222': [
        'a1b2c3d4-1111-1111-1111-111111111111',
        'a1b2c3d4-3333-3333-3333-333333333333',
    ],
    'code-3333': [
        'a1b2c3d4-1111-1111-1111-111111111111',
        'a1b2c3d4-2222-2222-2222-222222222222',
        'a1b2c3d4-4444-4444-4444-444444444444',
        'a1b2c3d4-5555-5555-5555-555555555555',
    ],
    'code-4444': [
        'a1b2c3d4-1111-1111-1111-111111111111',
    ],
};

interface RouteParams {
    params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id: codeId } = await params;

        if (!supabaseUrl || !supabaseServiceKey) {
            const bookIds = mockPermissions[codeId] || [];
            const permissions = bookIds.map(book_id => ({ book_id }));
            return NextResponse.json({ success: true, permissions });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        const { data, error } = await supabase
            .from('book_permissions')
            .select('book_id')
            .eq('access_code_id', codeId);

        if (error) throw error;

        return NextResponse.json({
            success: true,
            permissions: data || [],
        });
    } catch (error) {
        console.error('Failed to fetch permissions:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const { id: codeId } = await params;
        const body = await request.json();
        const { book_id } = body;

        if (!book_id) {
            return NextResponse.json({ error: 'book_id required' }, { status: 400 });
        }

        if (!supabaseUrl || !supabaseServiceKey) {
            if (!mockPermissions[codeId]) {
                mockPermissions[codeId] = [];
            }
            if (!mockPermissions[codeId].includes(book_id)) {
                mockPermissions[codeId].push(book_id);
            }
            return NextResponse.json({ success: true });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        await supabase
            .from('book_permissions')
            .upsert({ access_code_id: codeId, book_id }, { onConflict: 'access_code_id,book_id' });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to grant permission:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const { id: codeId } = await params;
        const body = await request.json();
        const { book_id } = body;

        if (!book_id) {
            return NextResponse.json({ error: 'book_id required' }, { status: 400 });
        }

        if (!supabaseUrl || !supabaseServiceKey) {
            if (mockPermissions[codeId]) {
                mockPermissions[codeId] = mockPermissions[codeId].filter(id => id !== book_id);
            }
            return NextResponse.json({ success: true });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        await supabase
            .from('book_permissions')
            .delete()
            .eq('access_code_id', codeId)
            .eq('book_id', book_id);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to revoke permission:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
