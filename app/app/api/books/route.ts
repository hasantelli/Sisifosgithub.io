/**
 * Books API Route
 * 
 * GET /api/books
 * Returns all published books for the library grid
 */

import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Create Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function GET() {
    try {
        // Check if Supabase is configured
        if (!supabaseUrl || !supabaseServiceKey) {
            // Development mode: Use mock data
            console.warn('Supabase not configured, using mock books');
            return NextResponse.json({
                success: true,
                books: getMockBooks(),
            });
        }

        // Create Supabase client with service role
        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        // Fetch all published books
        const { data, error } = await supabase
            .from('books')
            .select('id, title, author, description, cover_image_url, is_published')
            .eq('is_published', true)
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Supabase query error:', error);
            return NextResponse.json(
                { error: 'Failed to fetch books' },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            books: data || [],
        });

    } catch (error) {
        console.error('Books API error:', error);
        return NextResponse.json(
            { error: 'An unexpected error occurred' },
            { status: 500 }
        );
    }
}

/**
 * Mock books for development/testing
 * Uses the sample data from the seed file
 */
function getMockBooks() {
    return [
        {
            id: 'a1b2c3d4-1111-1111-1111-111111111111',
            title: "Sisifos'un Yükselişi",
            author: 'Mehmet Yılmaz',
            description: "Antik mitolojinin modern yorumu. Sisifos'un sonsuz mücadelesinin derinlikli analizi.",
            cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBg8MMVfXeU3vyiRPb2E-eXehxkU83EUffB1975pSO5g_xwWivNsSavyrmxM63PwZhewA8midzYb_4Vd7fqxvll-NfUeceHqmMzDYdUZ0tqjH_XKcMQYbKnb_QGmdnbO54dmm_Dc9EAYRBJNgXNuwBPa0nsSqKfvREQWFtBRxShN3GVkZmy0kE-X0Wic3nh_c1ifH8RT_w6gXwfeM06tK_5o8Ucuz8dSxL--FPL8r5uG00R0DsPnjupbNcEYLTPd-lf3sww4DiKTj-S',
            is_published: true,
        },
        {
            id: 'a1b2c3d4-2222-2222-2222-222222222222',
            title: 'Dijital Çağda Felsefe',
            author: 'Ayşe Kaya',
            description: 'Teknoloji ve felsefenin kesişim noktası. Yapay zeka ve dijital kimlik üzerine düşünceler.',
            cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDQbBpoSqWIzIjbvglravVG9GKpXlt9oPbNrVUuq3tR4NJyKe5SZw42mvBROfVhqYX3RfgYtCyAmkz2kmrwMdiSuNw9EDvLn_ywz18nHgnL78nH7ziqX_2QI5zyBVKaIs19op9gHNVPMs6DVo2X_Dq7Rzj6YFekpsefRJmXwZlBoN8gh6gEJD4RQ7ZYvlPbIruSI8AveLhY4z4vtV-LKRG5HWGaQmvPA3LlpTonNKv-LwTWJLbyA1nB0mN0yQpDVPyfGH8zyXJWiGrG',
            is_published: true,
        },
        {
            id: 'a1b2c3d4-3333-3333-3333-333333333333',
            title: 'Anadolu Hikayeleri',
            author: 'Fatma Demir',
            description: "Anadolu'nun dört bir yanından derlenmiş otantik hikayeler.",
            cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC1QOd892pTBDpf5qKlt79ISsw_48Ixix6WPNVxjawJiPM6SxBIn8uTfAo1cq1V5TPJKrVmEqYPDhMmuWrVEEWZAlFIBV4FVLWtVf2NNg8en9V9EwPJYwUk_wYpVgx309lJNi1rqNyHE4A-IS71jp9v_XdCnobfiUH8lAfvi7HO1RiIgHOfLW20Yv7hUjjQnmx9o_acQHDfnbKVd6cKURl69CjOlDei_y7KRszqtA0fC6uFqFi2IzJggBQ5SLVnZDxrJGNHOnW-xlHf',
            is_published: true,
        },
        {
            id: 'a1b2c3d4-4444-4444-4444-444444444444',
            title: 'Kod ve Sanat',
            author: 'Ali Vural',
            description: 'Programlamanın sanatsal yönü. Yazılım geliştirmenin estetik boyutları.',
            cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC5IgKRA7QZ5I_Cfv6UdbEft3UL7YBTWSqP55ENqxNF7wQ7fbvgw7B2283L9f-q3cNaazCIfvHGsHP1YF5b2HGtN3GFXib_-ic73oQZmKXtYn6sSPIhDDjnkjafB5IQXbmvtEYuq0R3Rb26O0gyhx2fgiGfJwkgBNGFEfEkqetGumOKIn8q61qFP3cXHiweGUWkd3uk5SQAegkeCgF2RLPDHTqQTN4mzy3LdWMvyg4I0kps3O2w2SM-7RjAw0yHCEVYR_GGN-AbpYb0',
            is_published: true,
        },
        {
            id: 'a1b2c3d4-5555-5555-5555-555555555555',
            title: 'İstanbul Geceleri',
            author: 'Zeynep Arslan',
            description: "Modern İstanbul'un gece hayatından kesitler. Şehrin karanlık yüzünün edebi portresi.",
            cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC5IgKRA7QZ5I_Cfv6UdbEft3UL7YBTWSqP55ENqxNF7wQ7fbvgw7B2283L9f-q3cNaazCIfvHGsHP1YF5b2HGtN3GFXib_-ic73oQZmKXtYn6sSPIhDDjnkjafB5IQXbmvtEYuq0R3Rb26O0gyhx2fgiGfJwkgBNGFEfEkqetGumOKIn8q61qFP3cXHiweGUWkd3uk5SQAegkeCgF2RLPDHTqQTN4mzy3LdWMvyg4I0kps3O2w2SM-7RjAw0yHCEVYR_GGN-AbpYb0',
            is_published: true,
        },
        {
            id: 'a1b2c3d4-6666-6666-6666-666666666666',
            title: 'Kuantum Düşünce',
            author: 'Prof. Dr. Hasan Özdemir',
            description: 'Kuantum fiziğinin felsefi implikasyonları. Belirsizlik ilkesinden bilinç teorilerine.',
            cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC5IgKRA7QZ5I_Cfv6UdbEft3UL7YBTWSqP55ENqxNF7wQ7fbvgw7B2283L9f-q3cNaazCIfvHGsHP1YF5b2HGtN3GFXib_-ic73oQZmKXtYn6sSPIhDDjnkjafB5IQXbmvtEYuq0R3Rb26O0gyhx2fgiGfJwkgBNGFEfEkqetGumOKIn8q61qFP3cXHiweGUWkd3uk5SQAegkeCgF2RLPDHTqQTN4mzy3LdWMvyg4I0kps3O2w2SM-7RjAw0yHCEVYR_GGN-AbpYb0',
            is_published: true,
        },
    ];
}
