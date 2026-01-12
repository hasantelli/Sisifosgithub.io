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

// GET - Fetch all bookmarks for a book
export async function GET(request: NextRequest) {
    try {
        const accessCode = request.headers.get('x-access-code');
        const { searchParams } = new URL(request.url);
        const bookId = searchParams.get('book_id');

        if (!accessCode) {
            return NextResponse.json({ error: 'Access code required' }, { status: 401 });
        }

        if (!bookId) {
            return NextResponse.json({ error: 'book_id required' }, { status: 400 });
        }

        const supabase = getSupabaseClient();

        if (!supabase) {
            // Mock data for development
            return NextResponse.json({ bookmarks: [] });
        }

        // Get access code ID
        const { data: codeData, error: codeError } = await supabase
            .from('access_codes')
            .select('id')
            .eq('code', accessCode.toUpperCase())
            .eq('is_active', true)
            .single();

        if (codeError || !codeData) {
            return NextResponse.json({ error: 'Invalid access code' }, { status: 401 });
        }

        // Fetch bookmarks
        const { data: bookmarks, error: bookmarksError } = await supabase
            .from('bookmarks')
            .select('*')
            .eq('access_code_id', codeData.id)
            .eq('book_id', bookId)
            .order('page_number', { ascending: true });

        if (bookmarksError) {
            console.error('Error fetching bookmarks:', bookmarksError);
            return NextResponse.json({ error: 'Failed to fetch bookmarks' }, { status: 500 });
        }

        return NextResponse.json({ bookmarks: bookmarks || [] });

    } catch (error) {
        console.error('Bookmarks GET error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST - Add bookmark to a page
export async function POST(request: NextRequest) {
    try {
        const accessCode = request.headers.get('x-access-code');

        if (!accessCode) {
            return NextResponse.json({ error: 'Access code required' }, { status: 401 });
        }

        const body = await request.json();
        const { book_id, page_number } = body;

        if (!book_id || page_number === undefined) {
            return NextResponse.json({ error: 'book_id and page_number required' }, { status: 400 });
        }

        const supabase = getSupabaseClient();

        if (!supabase) {
            // Mock response for development
            return NextResponse.json({
                success: true,
                bookmark: { book_id, page_number, created_at: new Date().toISOString() }
            });
        }

        // Get access code ID
        const { data: codeData, error: codeError } = await supabase
            .from('access_codes')
            .select('id')
            .eq('code', accessCode.toUpperCase())
            .eq('is_active', true)
            .single();

        if (codeError || !codeData) {
            return NextResponse.json({ error: 'Invalid access code' }, { status: 401 });
        }

        // Insert bookmark (will fail if already exists due to unique constraint)
        const { data: bookmark, error: bookmarkError } = await supabase
            .from('bookmarks')
            .insert({
                access_code_id: codeData.id,
                book_id,
                page_number
            })
            .select()
            .single();

        if (bookmarkError) {
            // Check if it's a duplicate error
            if (bookmarkError.code === '23505') {
                return NextResponse.json({ error: 'Bookmark already exists' }, { status: 409 });
            }
            console.error('Error creating bookmark:', bookmarkError);
            return NextResponse.json({ error: 'Failed to create bookmark' }, { status: 500 });
        }

        return NextResponse.json({ success: true, bookmark });

    } catch (error) {
        console.error('Bookmarks POST error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// DELETE - Remove bookmark
export async function DELETE(request: NextRequest) {
    try {
        const accessCode = request.headers.get('x-access-code');
        const { searchParams } = new URL(request.url);
        const bookId = searchParams.get('book_id');
        const pageNumber = searchParams.get('page_number');

        if (!accessCode) {
            return NextResponse.json({ error: 'Access code required' }, { status: 401 });
        }

        if (!bookId || pageNumber === null) {
            return NextResponse.json({ error: 'book_id and page_number required' }, { status: 400 });
        }

        const supabase = getSupabaseClient();

        if (!supabase) {
            return NextResponse.json({ success: true });
        }

        // Get access code ID
        const { data: codeData, error: codeError } = await supabase
            .from('access_codes')
            .select('id')
            .eq('code', accessCode.toUpperCase())
            .eq('is_active', true)
            .single();

        if (codeError || !codeData) {
            return NextResponse.json({ error: 'Invalid access code' }, { status: 401 });
        }

        // Delete bookmark
        const { error: deleteError } = await supabase
            .from('bookmarks')
            .delete()
            .eq('access_code_id', codeData.id)
            .eq('book_id', bookId)
            .eq('page_number', parseInt(pageNumber));

        if (deleteError) {
            console.error('Error deleting bookmark:', deleteError);
            return NextResponse.json({ error: 'Failed to delete bookmark' }, { status: 500 });
        }

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Bookmarks DELETE error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
