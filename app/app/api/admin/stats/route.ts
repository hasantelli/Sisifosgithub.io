/**
 * Admin Stats API Route
 * 
 * GET /api/admin/stats
 * Returns dashboard statistics
 */

import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function GET() {
    try {
        // Check if Supabase is configured
        if (!supabaseUrl || !supabaseServiceKey) {
            // Development mode: Return mock stats
            return NextResponse.json({
                success: true,
                stats: {
                    totalBooks: 6,
                    totalClients: 4,
                    totalCodes: 4,
                    activeCodes: 4,
                },
                recentBooks: [
                    { id: 'a1b2c3d4-1111-1111-1111-111111111111', title: "Sisifos'un Yükselişi", author: 'Mehmet Yılmaz', is_published: true },
                    { id: 'a1b2c3d4-2222-2222-2222-222222222222', title: 'Dijital Çağda Felsefe', author: 'Ayşe Kaya', is_published: true },
                    { id: 'a1b2c3d4-3333-3333-3333-333333333333', title: 'Anadolu Hikayeleri', author: 'Fatma Demir', is_published: true },
                    { id: 'a1b2c3d4-4444-4444-4444-444444444444', title: 'Kod ve Sanat', author: 'Ali Vural', is_published: true },
                    { id: 'a1b2c3d4-5555-5555-5555-555555555555', title: 'İstanbul Geceleri', author: 'Zeynep Arslan', is_published: true },
                ],
            });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        // Fetch counts
        const [booksResult, clientsResult, codesResult, activeCodesResult] = await Promise.all([
            supabase.from('books').select('id', { count: 'exact', head: true }),
            supabase.from('clients').select('id', { count: 'exact', head: true }),
            supabase.from('access_codes').select('id', { count: 'exact', head: true }),
            supabase.from('access_codes').select('id', { count: 'exact', head: true }).eq('is_active', true),
        ]);

        // Fetch recent books
        const { data: recentBooks } = await supabase
            .from('books')
            .select('id, title, author, is_published')
            .order('created_at', { ascending: false })
            .limit(5);

        return NextResponse.json({
            success: true,
            stats: {
                totalBooks: booksResult.count || 0,
                totalClients: clientsResult.count || 0,
                totalCodes: codesResult.count || 0,
                activeCodes: activeCodesResult.count || 0,
            },
            recentBooks: recentBooks || [],
        });

    } catch (error) {
        console.error('Admin stats error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch stats' },
            { status: 500 }
        );
    }
}
