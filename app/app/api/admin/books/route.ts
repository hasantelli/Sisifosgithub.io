/**
 * Admin Books API Route
 * 
 * GET /api/admin/books - List all books
 * POST /api/admin/books - Create new book
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Mock data storage (development only)
let mockBooks = [
    {
        id: 'a1b2c3d4-1111-1111-1111-111111111111',
        title: "Sisifos'un Yükselişi",
        author: 'Mehmet Yılmaz',
        description: "Antik mitolojinin modern yorumu.",
        cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBg8MMVfXeU3vyiRPb2E-eXehxkU83EUffB1975pSO5g_xwWivNsSavyrmxM63PwZhewA8midzYb_4Vd7fqxvll-NfUeceHqmMzDYdUZ0tqjH_XKcMQYbKnb_QGmdnbO54dmm_Dc9EAYRBJNgXNuwBPa0nsSqKfvREQWFtBRxShN3GVkZmy0kE-X0Wic3nh_c1ifH8RT_w6gXwfeM06tK_5o8Ucuz8dSxL--FPL8r5uG00R0DsPnjupbNcEYLTPd-lf3sww4DiKTj-S',
        is_published: true,
        created_at: '2024-01-01T00:00:00Z',
    },
    {
        id: 'a1b2c3d4-2222-2222-2222-222222222222',
        title: 'Dijital Çağda Felsefe',
        author: 'Ayşe Kaya',
        description: 'Teknoloji ve felsefenin kesişimi.',
        cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDQbBpoSqWIzIjbvglravVG9GKpXlt9oPbNrVUuq3tR4NJyKe5SZw42mvBROfVhqYX3RfgYtCyAmkz2kmrwMdiSuNw9EDvLn_ywz18nHgnL78nH7ziqX_2QI5zyBVKaIs19op9gHNVPMs6DVo2X_Dq7Rzj6YFekpsefRJmXwZlBoN8gh6gEJD4RQ7ZYvlPbIruSI8AveLhY4z4vtV-LKRG5HWGaQmvPA3LlpTonNKv-LwTWJLbyA1nB0mN0yQpDVPyfGH8zyXJWiGrG',
        is_published: true,
        created_at: '2024-01-02T00:00:00Z',
    },
    {
        id: 'a1b2c3d4-3333-3333-3333-333333333333',
        title: 'Anadolu Hikayeleri',
        author: 'Fatma Demir',
        description: "Anadolu'dan hikayeler.",
        cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC1QOd892pTBDpf5qKlt79ISsw_48Ixix6WPNVxjawJiPM6SxBIn8uTfAo1cq1V5TPJKrVmEqYPDhMmuWrVEEWZAlFIBV4FVLWtVf2NNg8en9V9EwPJYwUk_wYpVgx309lJNi1rqNyHE4A-IS71jp9v_XdCnobfiUH8lAfvi7HO1RiIgHOfLW20Yv7hUjjQnmx9o_acQHDfnbKVd6cKURl69CjOlDei_y7KRszqtA0fC6uFqFi2IzJggBQ5SLVnZDxrJGNHOnW-xlHf',
        is_published: true,
        created_at: '2024-01-03T00:00:00Z',
    },
    {
        id: 'a1b2c3d4-4444-4444-4444-444444444444',
        title: 'Kod ve Sanat',
        author: 'Ali Vural',
        description: 'Programlamanın sanatsal yönü.',
        cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC5IgKRA7QZ5I_Cfv6UdbEft3UL7YBTWSqP55ENqxNF7wQ7fbvgw7B2283L9f-q3cNaazCIfvHGsHP1YF5b2HGtN3GFXib_-ic73oQZmKXtYn6sSPIhDDjnkjafB5IQXbmvtEYuq0R3Rb26O0gyhx2fgiGfJwkgBNGFEfEkqetGumOKIn8q61qFP3cXHiweGUWkd3uk5SQAegkeCgF2RLPDHTqQTN4mzy3LdWMvyg4I0kps3O2w2SM-7RjAw0yHCEVYR_GGN-AbpYb0',
        is_published: true,
        created_at: '2024-01-04T00:00:00Z',
    },
    {
        id: 'a1b2c3d4-5555-5555-5555-555555555555',
        title: 'İstanbul Geceleri',
        author: 'Zeynep Arslan',
        description: "Modern İstanbul'un gece hayatı.",
        cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC5IgKRA7QZ5I_Cfv6UdbEft3UL7YBTWSqP55ENqxNF7wQ7fbvgw7B2283L9f-q3cNaazCIfvHGsHP1YF5b2HGtN3GFXib_-ic73oQZmKXtYn6sSPIhDDjnkjafB5IQXbmvtEYuq0R3Rb26O0gyhx2fgiGfJwkgBNGFEfEkqetGumOKIn8q61qFP3cXHiweGUWkd3uk5SQAegkeCgF2RLPDHTqQTN4mzy3LdWMvyg4I0kps3O2w2SM-7RjAw0yHCEVYR_GGN-AbpYb0',
        is_published: true,
        created_at: '2024-01-05T00:00:00Z',
    },
    {
        id: 'a1b2c3d4-6666-6666-6666-666666666666',
        title: 'Kuantum Düşünce',
        author: 'Prof. Dr. Hasan Özdemir',
        description: 'Kuantum fiziğinin felsefi boyutları.',
        cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC5IgKRA7QZ5I_Cfv6UdbEft3UL7YBTWSqP55ENqxNF7wQ7fbvgw7B2283L9f-q3cNaazCIfvHGsHP1YF5b2HGtN3GFXib_-ic73oQZmKXtYn6sSPIhDDjnkjafB5IQXbmvtEYuq0R3Rb26O0gyhx2fgiGfJwkgBNGFEfEkqetGumOKIn8q61qFP3cXHiweGUWkd3uk5SQAegkeCgF2RLPDHTqQTN4mzy3LdWMvyg4I0kps3O2w2SM-7RjAw0yHCEVYR_GGN-AbpYb0',
        is_published: true,
        created_at: '2024-01-06T00:00:00Z',
    },
];

// Export mock books for other routes
export { mockBooks };

export async function GET() {
    try {
        if (!supabaseUrl || !supabaseServiceKey) {
            return NextResponse.json({
                success: true,
                books: mockBooks,
            });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        const { data, error } = await supabase
            .from('books')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        return NextResponse.json({
            success: true,
            books: data || [],
        });

    } catch (error) {
        console.error('Failed to fetch books:', error);
        return NextResponse.json({ error: 'Failed to fetch books' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { title, author, description, cover_image_url, is_published, content_source } = body;

        if (!title) {
            return NextResponse.json({ error: 'Title is required' }, { status: 400 });
        }

        if (!supabaseUrl || !supabaseServiceKey) {
            // Mock mode: add to local array
            const newBook = {
                id: uuidv4(),
                title,
                author: author || null,
                description: description || null,
                cover_image_url: cover_image_url || null,
                is_published: is_published || false,
                content_source: content_source || null,
                created_at: new Date().toISOString(),
            };
            mockBooks.unshift(newBook);

            return NextResponse.json({
                success: true,
                book: newBook,
            });
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        const { data, error } = await supabase
            .from('books')
            .insert({
                title,
                author,
                description,
                cover_image_url,
                is_published: is_published || false,
                content_source: content_source || null,
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({
            success: true,
            book: data,
        });

    } catch (error) {
        console.error('Failed to create book:', error);
        return NextResponse.json({ error: 'Failed to create book' }, { status: 500 });
    }
}
