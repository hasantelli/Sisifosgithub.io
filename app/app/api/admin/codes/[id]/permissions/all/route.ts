/**
 * Bulk Code Permissions API
 * 
 * POST /api/admin/codes/[id]/permissions/all - Grant all books
 * DELETE /api/admin/codes/[id]/permissions/all - Revoke all books
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Mock data
const mockBooks = [
    'a1b2c3d4-1111-1111-1111-111111111111',
    'a1b2c3d4-2222-2222-2222-222222222222',
    'a1b2c3d4-3333-3333-3333-333333333333',
    'a1b2c3d4-4444-4444-4444-444444444444',
    'a1b2c3d4-5555-5555-5555-555555555555',
    'a1b2c3d4-6666-6666-6666-666666666666',
];

const mockPermissions: Record<string, string[]> = {};

interface RouteParams {
    params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const { id: codeId } = await params;

        if (!supabaseUrl || !supabaseServiceKey) {
            mockPermissions[codeId] = [...mockBooks];
            return NextResponse.json({ success: true });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        // Get all books
        const { data: books } = await supabase.from('books').select('id');
        const bookIds = books?.map(b => b.id) || [];

        // Insert all permissions
        const permissions = bookIds.map(book_id => ({
            access_code_id: codeId,
            book_id,
        }));

        await supabase
            .from('book_permissions')
            .upsert(permissions, { onConflict: 'access_code_id,book_id' });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to grant all books:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const { id: codeId } = await params;

        if (!supabaseUrl || !supabaseServiceKey) {
            mockPermissions[codeId] = [];
            return NextResponse.json({ success: true });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        await supabase
            .from('book_permissions')
            .delete()
            .eq('access_code_id', codeId);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to revoke all books:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
