/**
 * Admin Clients API Route
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const mockClients = [
    { id: 'client-1', name: 'Ahmet Yıldırım', email: 'ahmet@example.com', codes_count: 1, created_at: '2024-01-01' },
    { id: 'client-2', name: 'Elif Şahin', email: 'elif@example.com', codes_count: 1, created_at: '2024-01-02' },
    { id: 'client-3', name: 'Mustafa Çelik', email: 'mustafa@example.com', codes_count: 1, created_at: '2024-01-03' },
    { id: 'client-4', name: 'Demo Kullanıcı', email: null, codes_count: 1, created_at: '2024-01-04' },
];

export { mockClients };

export async function GET() {
    try {
        if (!supabaseUrl || !supabaseServiceKey) {
            return NextResponse.json({ success: true, clients: mockClients });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        const { data, error } = await supabase.from('clients').select('*').order('created_at', { ascending: false });
        if (error) throw error;

        return NextResponse.json({ success: true, clients: data || [] });
    } catch (error) {
        console.error('Failed to fetch clients:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, email } = body;

        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        if (!supabaseUrl || !supabaseServiceKey) {
            const newClient = { id: uuidv4(), name, email: email || null, codes_count: 0, created_at: new Date().toISOString() };
            mockClients.unshift(newClient);
            return NextResponse.json({ success: true, client: newClient });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        const { data, error } = await supabase.from('clients').insert({ name, email }).select().single();
        if (error) throw error;

        return NextResponse.json({ success: true, client: data });
    } catch (error) {
        console.error('Failed to create client:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
