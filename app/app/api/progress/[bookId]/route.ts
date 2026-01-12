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

interface RouteParams {
    params: Promise<{ bookId: string }>;
}

// GET - Fetch reading progress for a specific book
export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { bookId } = await params;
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
                progress: {
                    book_id: bookId,
                    current_page: 1,
                    total_pages: 20,
                    progress_percentage: 0,
                    last_read_at: null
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

        // Fetch progress for this book
        const { data: progressData, error: progressError } = await supabase
            .from('reading_progress')
            .select('*')
            .eq('access_code_id', codeData.id)
            .eq('book_id', bookId)
            .single();

        if (progressError && progressError.code !== 'PGRST116') {
            // PGRST116 = no rows returned, which is fine (no progress yet)
            console.error('Error fetching progress:', progressError);
            return NextResponse.json(
                { error: 'Failed to fetch progress' },
                { status: 500 }
            );
        }

        return NextResponse.json({
            progress: progressData || {
                book_id: bookId,
                current_page: 1,
                total_pages: null,
                progress_percentage: 0,
                last_read_at: null
            }
        });

    } catch (error) {
        console.error('Progress GET error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// DELETE - Reset reading progress for a book
export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const { bookId } = await params;
        const accessCode = request.headers.get('x-access-code');

        if (!accessCode) {
            return NextResponse.json(
                { error: 'Access code required' },
                { status: 401 }
            );
        }

        const supabase = getSupabaseClient();

        if (!supabase) {
            return NextResponse.json({ success: true, message: 'Progress reset (mock)' });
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

        // Delete progress for this book
        const { error: deleteError } = await supabase
            .from('reading_progress')
            .delete()
            .eq('access_code_id', codeData.id)
            .eq('book_id', bookId);

        if (deleteError) {
            console.error('Error deleting progress:', deleteError);
            return NextResponse.json(
                { error: 'Failed to reset progress' },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true, message: 'Progress reset successfully' });

    } catch (error) {
        console.error('Progress DELETE error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
