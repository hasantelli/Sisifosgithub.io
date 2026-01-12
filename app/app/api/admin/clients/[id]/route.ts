/**
 * Admin Single Client API Route
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

interface RouteParams {
    params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;

        if (!supabaseUrl || !supabaseServiceKey) {
            return NextResponse.json({ success: true, client: { id, name: 'Mock Client', email: null } });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        const { data, error } = await supabase.from('clients').select('*').eq('id', id).single();
        if (error) throw error;

        return NextResponse.json({ success: true, client: data });
    } catch (error) {
        console.error('Failed to fetch client:', error);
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
        const { error } = await supabase.from('clients').update(body).eq('id', id);
        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to update client:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;

        if (!supabaseUrl || !supabaseServiceKey) {
            return NextResponse.json({ success: true });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        const { error } = await supabase.from('clients').delete().eq('id', id);
        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to delete client:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
