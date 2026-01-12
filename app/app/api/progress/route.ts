import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase with service role for admin operations
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function getSupabaseClient() {
    if (!supabaseUrl || !supabaseServiceKey) {
        return null;
    }
    return createClient(supabaseUrl, supabaseServiceKey);
}

// GET - Fetch all reading progress for a user
export async function GET(request: NextRequest) {
    try {
        const accessCode = request.headers.get('x-access-code');

        if (!accessCode) {
            return NextResponse.json(
                { error: 'Access code required' },
                { status: 401 }
            );
        }

        const supabase = getSupabaseClient();

        if (!supabase) {
            // Mock data for development
            return NextResponse.json({
                progress: [
                    {
                        book_id: 'a1b2c3d4-1111-1111-1111-111111111111',
                        current_page: 5,
                        total_pages: 20,
                        progress_percentage: 25,
                        last_read_at: new Date().toISOString()
                    }
                ]
            });
        }

        // Get access code ID first
        const { data: codeData, error: codeError } = await supabase
            .from('access_codes')
            .select('id')
            .eq('code', accessCode.toUpperCase())
            .eq('is_active', true)
            .single();

        if (codeError || !codeData) {
            return NextResponse.json(
                { error: 'Invalid access code' },
                { status: 401 }
            );
        }

        // Fetch all progress for this access code
        const { data: progressData, error: progressError } = await supabase
            .from('reading_progress')
            .select('*')
            .eq('access_code_id', codeData.id);

        if (progressError) {
            console.error('Error fetching progress:', progressError);
            return NextResponse.json(
                { error: 'Failed to fetch progress' },
                { status: 500 }
            );
        }

        return NextResponse.json({ progress: progressData || [] });

    } catch (error) {
        console.error('Progress GET error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// POST - Save or update reading progress
export async function POST(request: NextRequest) {
    try {
        const accessCode = request.headers.get('x-access-code');

        if (!accessCode) {
            return NextResponse.json(
                { error: 'Access code required' },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { book_id, current_page, total_pages, current_chapter } = body;

        if (!book_id || current_page === undefined || total_pages === undefined) {
            return NextResponse.json(
                { error: 'Missing required fields: book_id, current_page, total_pages' },
                { status: 400 }
            );
        }

        // Calculate progress percentage
        const progress_percentage = Math.round((current_page / total_pages) * 100);

        const supabase = getSupabaseClient();

        if (!supabase) {
            // Mock response for development
            return NextResponse.json({
                success: true,
                progress: {
                    book_id,
                    current_page,
                    total_pages,
                    progress_percentage,
                    current_chapter: current_chapter || 1,
                    last_read_at: new Date().toISOString()
                }
            });
        }

        // Get access code ID first
        const { data: codeData, error: codeError } = await supabase
            .from('access_codes')
            .select('id')
            .eq('code', accessCode.toUpperCase())
            .eq('is_active', true)
            .single();

        if (codeError || !codeData) {
            return NextResponse.json(
                { error: 'Invalid access code' },
                { status: 401 }
            );
        }

        // Upsert reading progress
        const { data: progressData, error: progressError } = await supabase
            .from('reading_progress')
            .upsert({
                access_code_id: codeData.id,
                book_id,
                current_page,
                total_pages,
                current_chapter: current_chapter || 1,
                progress_percentage,
                last_read_at: new Date().toISOString()
            }, {
                onConflict: 'access_code_id,book_id'
            })
            .select()
            .single();

        if (progressError) {
            console.error('Error saving progress:', progressError);
            return NextResponse.json(
                { error: 'Failed to save progress', details: progressError.message, hint: progressError.hint },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            progress: progressData
        });

    } catch (error) {
        console.error('Progress POST error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
