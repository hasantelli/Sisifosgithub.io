/**
 * Client Permissions API
 * 
 * GET /api/admin/clients/[id]/permissions - Get book permissions
 * POST /api/admin/clients/[id]/permissions - Grant book access
 * DELETE /api/admin/clients/[id]/permissions - Revoke book access
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Mock permissions storage (in-memory for dev)
const mockPermissions: Record<string, string[]> = {
    'client-1': [
        'a1b2c3d4-1111-1111-1111-111111111111',
        'a1b2c3d4-2222-2222-2222-222222222222',
        'a1b2c3d4-3333-3333-3333-333333333333',
        'a1b2c3d4-4444-4444-4444-444444444444',
        'a1b2c3d4-5555-5555-5555-555555555555',
        'a1b2c3d4-6666-6666-6666-666666666666',
    ],
    'client-2': [
        'a1b2c3d4-1111-1111-1111-111111111111',
        'a1b2c3d4-3333-3333-3333-333333333333',
    ],
    'client-3': [
        'a1b2c3d4-1111-1111-1111-111111111111',
        'a1b2c3d4-2222-2222-2222-222222222222',
        'a1b2c3d4-4444-4444-4444-444444444444',
        'a1b2c3d4-5555-5555-5555-555555555555',
    ],
    'client-4': [
        'a1b2c3d4-1111-1111-1111-111111111111',
    ],
};

// Also export the mock permissions so the login API can use them
export { mockPermissions };

interface RouteParams {
    params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id: clientId } = await params;

        if (!supabaseUrl || !supabaseServiceKey) {
            const bookIds = mockPermissions[clientId] || [];
            const permissions = bookIds.map(book_id => ({ book_id }));
            return NextResponse.json({ success: true, permissions });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        // Get access codes for this client
        const { data: codes } = await supabase
            .from('access_codes')
            .select('id')
            .eq('client_id', clientId);

        const codeIds = codes?.map(c => c.id) || [];

        if (codeIds.length === 0) {
            return NextResponse.json({ success: true, permissions: [] });
        }

        // Get book permissions for those codes
        const { data: permissions } = await supabase
            .from('book_permissions')
            .select('book_id')
            .in('access_code_id', codeIds);

        // Deduplicate
        const uniqueBookIds = [...new Set(permissions?.map(p => p.book_id) || [])];

        return NextResponse.json({
            success: true,
            permissions: uniqueBookIds.map(book_id => ({ book_id })),
        });
    } catch (error) {
        console.error('Failed to fetch permissions:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const { id: clientId } = await params;
        const body = await request.json();
        const { book_id } = body;

        if (!book_id) {
            return NextResponse.json({ error: 'book_id required' }, { status: 400 });
        }

        if (!supabaseUrl || !supabaseServiceKey) {
            if (!mockPermissions[clientId]) {
                mockPermissions[clientId] = [];
            }
            if (!mockPermissions[clientId].includes(book_id)) {
                mockPermissions[clientId].push(book_id);
            }
            return NextResponse.json({ success: true });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        // Get or create access code for client
        let { data: codes } = await supabase
            .from('access_codes')
            .select('id')
            .eq('client_id', clientId)
            .limit(1);

        let codeId: string;

        if (codes && codes.length > 0) {
            codeId = codes[0].id;
        } else {
            // Create a new access code
            const { data: newCode, error: codeError } = await supabase
                .from('access_codes')
                .insert({
                    code: `CLIENT-${clientId.substring(0, 8).toUpperCase()}`,
                    client_id: clientId,
                    is_active: true,
                })
                .select()
                .single();

            if (codeError) throw codeError;
            codeId = newCode.id;
        }

        // Add permission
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
        const { id: clientId } = await params;
        const body = await request.json();
        const { book_id } = body;

        if (!book_id) {
            return NextResponse.json({ error: 'book_id required' }, { status: 400 });
        }

        if (!supabaseUrl || !supabaseServiceKey) {
            if (mockPermissions[clientId]) {
                mockPermissions[clientId] = mockPermissions[clientId].filter(id => id !== book_id);
            }
            return NextResponse.json({ success: true });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        // Get access codes for client
        const { data: codes } = await supabase
            .from('access_codes')
            .select('id')
            .eq('client_id', clientId);

        const codeIds = codes?.map(c => c.id) || [];

        if (codeIds.length > 0) {
            await supabase
                .from('book_permissions')
                .delete()
                .eq('book_id', book_id)
                .in('access_code_id', codeIds);
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to revoke permission:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
