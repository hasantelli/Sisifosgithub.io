/**
 * Admin Single Book API Route
 * 
 * GET /api/admin/books/[id] - Get book details
 * PUT /api/admin/books/[id] - Update book
 * DELETE /api/admin/books/[id] - Delete book
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Mock book storage - import would cause issues, so we use a simple reference
// In production, this would use Supabase
let mockBooks: Array<{
    id: string;
    title: string;
    author: string | null;
    description: string | null;
    cover_image_url: string | null;
    is_published: boolean;
    content_source?: object | null;
    created_at: string;
}> = [];

// Initialize from parent route on first call
async function getMockBooks() {
    if (mockBooks.length === 0) {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/admin/books`);
            const data = await response.json();
            mockBooks = data.books || [];
        } catch {
            mockBooks = [];
        }
    }
    return mockBooks;
}

interface RouteParams {
    params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;

        if (!supabaseUrl || !supabaseServiceKey) {
            const books = await getMockBooks();
            const book = books.find(b => b.id === id);

            if (!book) {
                return NextResponse.json({ error: 'Book not found' }, { status: 404 });
            }

            return NextResponse.json({ success: true, book });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        const { data, error } = await supabase
            .from('books')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !data) {
            return NextResponse.json({ error: 'Book not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, book: data });

    } catch (error) {
        console.error('Failed to fetch book:', error);
        return NextResponse.json({ error: 'Failed to fetch book' }, { status: 500 });
    }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;
        const body = await request.json();

        if (!supabaseUrl || !supabaseServiceKey) {
            const books = await getMockBooks();
            const index = books.findIndex(b => b.id === id);

            if (index === -1) {
                return NextResponse.json({ error: 'Book not found' }, { status: 404 });
            }

            mockBooks[index] = { ...mockBooks[index], ...body };
            return NextResponse.json({ success: true, book: mockBooks[index] });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        const { data, error } = await supabase
            .from('books')
            .update(body)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, book: data });

    } catch (error) {
        console.error('Failed to update book:', error);
        return NextResponse.json({ error: 'Failed to update book' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const { id } = await params;

        if (!supabaseUrl || !supabaseServiceKey) {
            const books = await getMockBooks();
            const index = books.findIndex(b => b.id === id);

            if (index === -1) {
                return NextResponse.json({ error: 'Book not found' }, { status: 404 });
            }

            mockBooks.splice(index, 1);
            return NextResponse.json({ success: true });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        const { error } = await supabase
            .from('books')
            .delete()
            .eq('id', id);

        if (error) throw error;

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Failed to delete book:', error);
        return NextResponse.json({ error: 'Failed to delete book' }, { status: 500 });
    }
}
