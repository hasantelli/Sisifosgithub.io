/**
 * Single Access Code API Route
 * 
 * GET - Get code details
 * PUT - Update code
 * DELETE - Delete code
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Mock codes
const mockCodes = [
    { id: 'code-1111', code: 'SISIFOS-PREMIUM-2024', is_active: true, client_id: 'client-1' },
    { id: 'code-2222', code: 'OKUYUCU-BASIC-001', is_active: true, client_id: 'client-2' },
    { id: 'code-3333', code: 'VIP-READER-GOLD', is_active: true, client_id: 'client-3' },
    { id: 'code-4444', code: 'DEMO-ACCESS-FREE', is_active: true, client_id: 'client-4' },
];

interface RouteParams {
    params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;

        if (!supabaseUrl || !supabaseServiceKey) {
            const code = mockCodes.find(c => c.id === id);
            if (!code) {
                return NextResponse.json({ error: 'Code not found' }, { status: 404 });
            }
            return NextResponse.json({ success: true, code });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        const { data, error } = await supabase
            .from('access_codes')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !data) {
            return NextResponse.json({ error: 'Code not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, code: data });
    } catch (error) {
        console.error('Failed to fetch code:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const body = await request.json();

        if (!supabaseUrl || !supabaseServiceKey) {
            return NextResponse.json({ success: true });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        const { error } = await supabase.from('access_codes').update(body).eq('id', id);
        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to update code:', error);
        return NextResponse.json({ error: 'Failed to update code' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;

        if (!supabaseUrl || !supabaseServiceKey) {
            return NextResponse.json({ success: true });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        const { error } = await supabase.from('access_codes').delete().eq('id', id);
        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to delete code:', error);
        return NextResponse.json({ error: 'Failed to delete code' }, { status: 500 });
    }
}
