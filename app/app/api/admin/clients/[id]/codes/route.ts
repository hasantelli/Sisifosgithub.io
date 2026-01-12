/**
 * Client Codes API
 * 
 * GET /api/admin/clients/[id]/codes
 * Returns access codes for a client
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Mock codes data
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
        const { id: clientId } = await params;

        if (!supabaseUrl || !supabaseServiceKey) {
            const codes = mockCodes.filter(c => c.client_id === clientId);
            return NextResponse.json({ success: true, codes });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        const { data, error } = await supabase
            .from('access_codes')
            .select('id, code, is_active')
            .eq('client_id', clientId);

        if (error) throw error;

        return NextResponse.json({ success: true, codes: data || [] });
    } catch (error) {
        console.error('Failed to fetch client codes:', error);
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
