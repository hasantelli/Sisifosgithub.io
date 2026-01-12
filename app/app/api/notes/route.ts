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

// GET - Fetch all notes for a book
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
            return NextResponse.json({ notes: [] });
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

        // Fetch notes
        const { data: notes, error: notesError } = await supabase
            .from('notes')
            .select('*')
            .eq('access_code_id', codeData.id)
            .eq('book_id', bookId)
            .order('page_number', { ascending: true });

        if (notesError) {
            console.error('Error fetching notes:', notesError);
            return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 });
        }

        return NextResponse.json({ notes: notes || [] });

    } catch (error) {
        console.error('Notes GET error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST - Create or update note
export async function POST(request: NextRequest) {
    try {
        const accessCode = request.headers.get('x-access-code');

        if (!accessCode) {
            return NextResponse.json({ error: 'Access code required' }, { status: 401 });
        }

        const body = await request.json();
        const { book_id, page_number, content, color = 'yellow' } = body;

        if (!book_id || page_number === undefined || !content) {
            return NextResponse.json({ error: 'book_id, page_number, and content required' }, { status: 400 });
        }

        const supabase = getSupabaseClient();

        if (!supabase) {
            // Mock response for development
            return NextResponse.json({
                success: true,
                note: { book_id, page_number, content, color, created_at: new Date().toISOString() }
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

        // Insert note
        const { data: note, error: noteError } = await supabase
            .from('notes')
            .insert({
                access_code_id: codeData.id,
                book_id,
                page_number,
                content,
                color
            })
            .select()
            .single();

        if (noteError) {
            console.error('Error creating note:', noteError);
            return NextResponse.json({ error: 'Failed to create note' }, { status: 500 });
        }

        return NextResponse.json({ success: true, note });

    } catch (error) {
        console.error('Notes POST error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// PUT - Update existing note
export async function PUT(request: NextRequest) {
    try {
        const accessCode = request.headers.get('x-access-code');

        if (!accessCode) {
            return NextResponse.json({ error: 'Access code required' }, { status: 401 });
        }

        const body = await request.json();
        const { id, content, color } = body;

        if (!id || (!content && !color)) {
            return NextResponse.json({ error: 'id and (content or color) required' }, { status: 400 });
        }

        const supabase = getSupabaseClient();

        if (!supabase) {
            return NextResponse.json({ success: true, note: { id, content, color } });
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

        // Update note
        const updateData: { content?: string; color?: string; updated_at: string } = {
            updated_at: new Date().toISOString()
        };
        if (content) updateData.content = content;
        if (color) updateData.color = color;

        const { data: note, error: noteError } = await supabase
            .from('notes')
            .update(updateData)
            .eq('id', id)
            .eq('access_code_id', codeData.id)
            .select()
            .single();

        if (noteError) {
            console.error('Error updating note:', noteError);
            return NextResponse.json({ error: 'Failed to update note' }, { status: 500 });
        }

        return NextResponse.json({ success: true, note });

    } catch (error) {
        console.error('Notes PUT error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// DELETE - Delete note
export async function DELETE(request: NextRequest) {
    try {
        const accessCode = request.headers.get('x-access-code');
        const { searchParams } = new URL(request.url);
        const noteId = searchParams.get('id');

        if (!accessCode) {
            return NextResponse.json({ error: 'Access code required' }, { status: 401 });
        }

        if (!noteId) {
            return NextResponse.json({ error: 'id required' }, { status: 400 });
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

        // Delete note
        const { error: deleteError } = await supabase
            .from('notes')
            .delete()
            .eq('id', noteId)
            .eq('access_code_id', codeData.id);

        if (deleteError) {
            console.error('Error deleting note:', deleteError);
            return NextResponse.json({ error: 'Failed to delete note' }, { status: 500 });
        }

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Notes DELETE error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
