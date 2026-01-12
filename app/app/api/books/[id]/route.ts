/**
 * Book Detail API Route
 * 
 * GET /api/books/[id]
 * Returns book details including content if user has permission
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Create Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

interface RouteParams {
    params: Promise<{
        id: string;
    }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
    try {
        const { id: bookId } = await params;

        // Get access code from header (sent by client)
        const accessCode = request.headers.get('x-access-code');

        if (!accessCode) {
            return NextResponse.json(
                { error: 'Access code required' },
                { status: 401 }
            );
        }

        // Validate access code format
        if (accessCode.length < 3) {
            return NextResponse.json(
                { error: 'Invalid access code' },
                { status: 401 }
            );
        }

        // Check if Supabase is configured
        if (!supabaseUrl || !supabaseServiceKey) {
            // Development mode: Use mock data
            console.warn('Supabase not configured, using mock book data');
            return handleMockBookRequest(bookId, accessCode);
        }

        // Create Supabase client with service role
        const supabase = createClient(supabaseUrl, supabaseServiceKey);

        // Check if user has permission for this book (parameter names must match SQL function)
        const { data: hasPermission, error: permError } = await supabase
            .rpc('check_book_permission', {
                p_code: accessCode.toUpperCase(),
                p_book_id: bookId
            });

        if (permError) {
            console.error('Permission check error:', permError);
            return NextResponse.json(
                { error: 'Permission check failed' },
                { status: 500 }
            );
        }

        if (!hasPermission) {
            return NextResponse.json(
                { error: 'Access denied. You do not have permission to read this book.' },
                { status: 403 }
            );
        }

        // Fetch book details with content
        const { data: book, error: bookError } = await supabase
            .from('books')
            .select('*')
            .eq('id', bookId)
            .eq('is_published', true)
            .single();

        if (bookError || !book) {
            return NextResponse.json(
                { error: 'Book not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            book,
        });

    } catch (error) {
        console.error('Book API error:', error);
        return NextResponse.json(
            { error: 'An unexpected error occurred' },
            { status: 500 }
        );
    }
}

/**
 * Mock book data for development/testing
 */
function handleMockBookRequest(bookId: string, accessCode: string) {
    // Mock permissions (same as seed data)
    const mockPermissions: Record<string, string[]> = {
        'SISIFOS-PREMIUM-2024': [
            'a1b2c3d4-1111-1111-1111-111111111111',
            'a1b2c3d4-2222-2222-2222-222222222222',
            'a1b2c3d4-3333-3333-3333-333333333333',
            'a1b2c3d4-4444-4444-4444-444444444444',
            'a1b2c3d4-5555-5555-5555-555555555555',
            'a1b2c3d4-6666-6666-6666-666666666666',
        ],
        'OKUYUCU-BASIC-001': [
            'a1b2c3d4-1111-1111-1111-111111111111',
            'a1b2c3d4-3333-3333-3333-333333333333',
        ],
        'VIP-READER-GOLD': [
            'a1b2c3d4-1111-1111-1111-111111111111',
            'a1b2c3d4-2222-2222-2222-222222222222',
            'a1b2c3d4-4444-4444-4444-444444444444',
            'a1b2c3d4-5555-5555-5555-555555555555',
        ],
        'DEMO-ACCESS-FREE': [
            'a1b2c3d4-1111-1111-1111-111111111111',
        ],
    };

    // Check permission
    const userBooks = mockPermissions[accessCode.toUpperCase()] || [];
    if (!userBooks.includes(bookId)) {
        return NextResponse.json(
            { error: 'Access denied. You do not have permission to read this book.' },
            { status: 403 }
        );
    }

    // Mock books with full content
    const mockBooks: Record<string, object> = {
        'a1b2c3d4-1111-1111-1111-111111111111': {
            id: 'a1b2c3d4-1111-1111-1111-111111111111',
            title: "Sisifos'un Yükselişi",
            author: 'Mehmet Yılmaz',
            description: "Antik mitolojinin modern yorumu. Sisifos'un sonsuz mücadelesinin derinlikli analizi.",
            cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBg8MMVfXeU3vyiRPb2E-eXehxkU83EUffB1975pSO5g_xwWivNsSavyrmxM63PwZhewA8midzYb_4Vd7fqxvll-NfUeceHqmMzDYdUZ0tqjH_XKcMQYbKnb_QGmdnbO54dmm_Dc9EAYRBJNgXNuwBPa0nsSqKfvREQWFtBRxShN3GVkZmy0kE-X0Wic3nh_c1ifH8RT_w6gXwfeM06tK_5o8Ucuz8dSxL--FPL8r5uG00R0DsPnjupbNcEYLTPd-lf3sww4DiKTj-S',
            content_source: {
                chapters: [
                    {
                        id: 1,
                        title: 'Giriş: Mitosun Doğuşu',
                        content: `Sisifos, antik Yunan mitolojisinin en çarpıcı figürlerinden biridir. Korint'in kurucusu ve ilk kralı olarak bilinen Sisifos, zekası ve kurnazlığıyla tanınırdı.

Tanrıları kandırmaya cesaret eden bu kral, ölümün kendisini bile alt etmeyi başarmıştı. Thanatos'u zincirleyerek insanlığı ölümsüz kıldığında, Olimpos'un gazabını üzerine çekti.

"İnsan, kaderiyle yüzleştiğinde gerçek karakterini ortaya koyar."

Bu kitap, Sisifos mitosunun modern dünyaya verdiği mesajları incelemektedir. Her bölümde, bu antik hikayenin günümüz insanının varoluşsal sorgulamalarıyla nasıl bağlantılı olduğunu keşfedeceğiz.`
                    },
                    {
                        id: 2,
                        title: 'Birinci Bölüm: Tanrılara Meydan Okumak',
                        content: `Zeus, Sisifos'un küstahlığını asla affetmedi. Ama bu küstahlık nereden geliyordu? Sisifos neden tanrılara meydan okumayı göze aldı?

Korint'in zengin toprakları, deniz ticaretinin getirdiği refah, belki de Sisifos'a bir yanılsama vermişti. İnsan, başarılarının zirvesinde kendini tanrısal sanabilir.

Ancak Sisifos'un hikayesi bize farklı bir şey söyler: O, ölümsüzlük peşinde değildi. O, yaşamın değerini korumak istiyordu. Her gün batıp doğan güneş, her mevsim yeniden açan çiçekler - bunlar Sisifos için sonsuzluğun ta kendisiydi.

Tanrılar Sisifos'u cezalandırdığında, aslında en derin korkularını ortaya koydular: Bir ölümlünün, hayatın anlamını onlardan daha iyi kavrayabilme ihtimali.`
                    },
                    {
                        id: 3,
                        title: 'İkinci Bölüm: Kaya ve Tepe',
                        content: `Cehennemin en derin köşesinde, sonsuz bir tepe ve devasa bir kaya. Bu, Sisifos'un cezasıydı.

Her gün kayayı tepenin zirvesine taşıyacak, tam zirveye vardığında kaya yeniden aşağı yuvarlanacaktı. Sonsuza dek.

Ama Camus'nun sorduğu soruyu sormalıyız: Sisifos mutlu olabilir mi?

Belki de cevap, kayayı itmek eyleminin kendisinde saklıdır. Sonuç ne olursa olsun, mücadele etmek. Var olmak. Hayatın anlamsızlığına rağmen anlam yaratmak.

"Tepeye doğru mücadelenin kendisi, bir insanın kalbini doldurmaya yeter. Sisifos'u mutlu olarak tasavvur etmeliyiz." - Albert Camus`
                    },
                    {
                        id: 4,
                        title: 'Üçüncü Bölüm: Modern Sisifos',
                        content: `Günümüzde hepimiz biraz Sisifos'uz. Her sabah kalkarız, aynı işe gideriz, aynı rutinleri tekrarlarız. Peki bu bizi mahkum mu eder, yoksa özgür mü kılar?

Modern kapitalist düzende, Sisifos metaforu daha da güçlü bir anlam kazanır. Tüketim döngüsü, kariyer basamakları, sosyal statü arayışı - bunların hepsi birer "kaya taşıma" eylemi değil midir?

Fark şudur: Sisifos kendi kayasının farkındaydı. Biz ise çoğu zaman farkında bile değiliz.

Bilinçli yaşam, kayamızı tanımakla başlar. Ve belki de, Sisifos gibi, bu kayayı taşımayı seçmekle özgürleşiriz.`
                    },
                    {
                        id: 5,
                        title: 'Sonuç: Yükselişin Anlamı',
                        content: `Bu kitap boyunca Sisifos'un hikayesini farklı açılardan inceledik. Şimdi, son bir soru sormamız gerekiyor: Yükseliş nedir?

Sisifos'un kayayı tepeye taşıması bir yükseliş midir, yoksa düşüş mü? Fiziksel olarak evet, bir yükseliştir. Ama sonuç açısından bakıldığında, bu yükseliş daima bir düşüşle sonuçlanır.

İşte tam da burada varoluşçu felsefe devreye girer: Sonuç değil, süreç önemlidir. Yolculuk, varış noktasından daha değerlidir.

Sisifos'un gerçek yükselişi, kayayı her taşıyışta bulduğu anlamdır. Ter, çaba, umut ve hayal kırıklığı - bunların hepsi hayatın ta kendisidir.

Ve belki de, tanrıların Sisifos'a verdiği ceza, aslında en büyük armağandı: Sonsuza dek yaşama fırsatı.

"Hayat, anlamsız olduğu için değerlidir. Çünkü anlamı biz yaratırız."

- Son -`
                    }
                ]
            },
            is_published: true,
        },
        'a1b2c3d4-2222-2222-2222-222222222222': {
            id: 'a1b2c3d4-2222-2222-2222-222222222222',
            title: 'Dijital Çağda Felsefe',
            author: 'Ayşe Kaya',
            description: 'Teknoloji ve felsefenin kesişim noktası.',
            cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDQbBpoSqWIzIjbvglravVG9GKpXlt9oPbNrVUuq3tR4NJyKe5SZw42mvBROfVhqYX3RfgYtCyAmkz2kmrwMdiSuNw9EDvLn_ywz18nHgnL78nH7ziqX_2QI5zyBVKaIs19op9gHNVPMs6DVo2X_Dq7Rzj6YFekpsefRJmXwZlBoN8gh6gEJD4RQ7ZYvlPbIruSI8AveLhY4z4vtV-LKRG5HWGaQmvPA3LlpTonNKv-LwTWJLbyA1nB0mN0yQpDVPyfGH8zyXJWiGrG',
            content_source: {
                chapters: [
                    { id: 1, title: 'Dijital Varoluş', content: '21. yüzyılda var olmak ne anlama geliyor? Sosyal medya profilleri, dijital ayak izleri, online kimlikler... Artık iki dünyada yaşıyoruz: fiziksel ve dijital.\n\nBu kitap, dijital çağın getirdiği felsefi soruları inceliyor.' },
                    { id: 2, title: 'Yapay Zeka ve Bilinç', content: 'Makineler düşünebilir mi? Alan Turing\'in ünlü sorusu, bugün her zamankinden daha güncel.\n\nYapay zeka sistemleri giderek daha karmaşık hale gelirken, bilinç kavramını yeniden tanımlamamız gerekiyor.' },
                    { id: 3, title: 'Bilgi Çağında Hakikat', content: 'Sahte haberler, derin sahtekarlıklar, manipüle edilmiş gerçeklik... Dijital çağda hakikate nasıl ulaşabiliriz?\n\nPostmodern epistemoloji, bu soruya yeni cevaplar arıyor.' }
                ]
            },
            is_published: true,
        },
        'a1b2c3d4-3333-3333-3333-333333333333': {
            id: 'a1b2c3d4-3333-3333-3333-333333333333',
            title: 'Anadolu Hikayeleri',
            author: 'Fatma Demir',
            description: "Anadolu'nun dört bir yanından derlenmiş otantik hikayeler.",
            cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC1QOd892pTBDpf5qKlt79ISsw_48Ixix6WPNVxjawJiPM6SxBIn8uTfAo1cq1V5TPJKrVmEqYPDhMmuWrVEEWZAlFIBV4FVLWtVf2NNg8en9V9EwPJYwUk_wYpVgx309lJNi1rqNyHE4A-IS71jp9v_XdCnobfiUH8lAfvi7HO1RiIgHOfLW20Yv7hUjjQnmx9o_acQHDfnbKVd6cKURl69CjOlDei_y7KRszqtA0fC6uFqFi2IzJggBQ5SLVnZDxrJGNHOnW-xlHf',
            content_source: {
                chapters: [
                    { id: 1, title: 'Kapadokya\'nın Sırları', content: 'Peri bacalarının arasında geçen gizemli bir aşk hikayesi...\n\nYüzyıllar önce, Ürgüp\'te yaşayan genç bir oymacı, taşa şekil verirken kalbine de şekil verdi.' },
                    { id: 2, title: 'Ege Rüzgarları', content: 'Zeytinlikler arasında bir köy düğünü...\n\nAyvalık\'ın dar sokaklarında başlayan bu hikaye, denizin mavisiyle birleşir.' },
                    { id: 3, title: 'Karadeniz Fırtınası', content: 'Yağmurlu bir gecede, balıkçı teknesi limandan ayrıldı...\n\nTrabzon\'un dalgalı sularında geçen bu macera, cesaret ve umut üzerine.' }
                ]
            },
            is_published: true,
        },
        'a1b2c3d4-4444-4444-4444-444444444444': {
            id: 'a1b2c3d4-4444-4444-4444-444444444444',
            title: 'Kod ve Sanat',
            author: 'Ali Vural',
            description: 'Programlamanın sanatsal yönü.',
            cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC5IgKRA7QZ5I_Cfv6UdbEft3UL7YBTWSqP55ENqxNF7wQ7fbvgw7B2283L9f-q3cNaazCIfvHGsHP1YF5b2HGtN3GFXib_-ic73oQZmKXtYn6sSPIhDDjnkjafB5IQXbmvtEYuq0R3Rb26O0gyhx2fgiGfJwkgBNGFEfEkqetGumOKIn8q61qFP3cXHiweGUWkd3uk5SQAegkeCgF2RLPDHTqQTN4mzy3LdWMvyg4I0kps3O2w2SM-7RjAw0yHCEVYR_GGN-AbpYb0',
            content_source: {
                chapters: [
                    { id: 1, title: 'Algoritmanın Güzelliği', content: 'Zarif bir algoritma, bir şiir kadar güzel olabilir.\n\nBu bölümde, kod yazmanın estetik boyutlarını keşfediyoruz.' },
                    { id: 2, title: 'Generative Art', content: 'Kodla resim yapmak mümkün mü?\n\nProcessing ve p5.js ile oluşturulan sanat eserleri, bu soruya "evet" diyor.' }
                ]
            },
            is_published: true,
        },
        'a1b2c3d4-5555-5555-5555-555555555555': {
            id: 'a1b2c3d4-5555-5555-5555-555555555555',
            title: 'İstanbul Geceleri',
            author: 'Zeynep Arslan',
            description: "Modern İstanbul'un gece hayatından kesitler.",
            cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC5IgKRA7QZ5I_Cfv6UdbEft3UL7YBTWSqP55ENqxNF7wQ7fbvgw7B2283L9f-q3cNaazCIfvHGsHP1YF5b2HGtN3GFXib_-ic73oQZmKXtYn6sSPIhDDjnkjafB5IQXbmvtEYuq0R3Rb26O0gyhx2fgiGfJwkgBNGFEfEkqetGumOKIn8q61qFP3cXHiweGUWkd3uk5SQAegkeCgF2RLPDHTqQTN4mzy3LdWMvyg4I0kps3O2w2SM-7RjAw0yHCEVYR_GGN-AbpYb0',
            content_source: {
                chapters: [
                    { id: 1, title: 'Boğaz\'da Gece Yarısı', content: 'Vapurların ışıkları suda dans ederken, şehir yavaş yavaş uykuya dalıyor.\n\nAma bazıları için gece daha yeni başlıyor.' },
                    { id: 2, title: 'Beyoğlu Sokakları', content: 'İstiklal\'in taş döşeli sokaklarında bir flâneur...\n\nNeon ışıklar, canlı müzik ve binlerce hikaye.' }
                ]
            },
            is_published: true,
        },
        'a1b2c3d4-6666-6666-6666-666666666666': {
            id: 'a1b2c3d4-6666-6666-6666-666666666666',
            title: 'Kuantum Düşünce',
            author: 'Prof. Dr. Hasan Özdemir',
            description: 'Kuantum fiziğinin felsefi implikasyonları.',
            cover_image_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC5IgKRA7QZ5I_Cfv6UdbEft3UL7YBTWSqP55ENqxNF7wQ7fbvgw7B2283L9f-q3cNaazCIfvHGsHP1YF5b2HGtN3GFXib_-ic73oQZmKXtYn6sSPIhDDjnkjafB5IQXbmvtEYuq0R3Rb26O0gyhx2fgiGfJwkgBNGFEfEkqetGumOKIn8q61qFP3cXHiweGUWkd3uk5SQAegkeCgF2RLPDHTqQTN4mzy3LdWMvyg4I0kps3O2w2SM-7RjAw0yHCEVYR_GGN-AbpYb0',
            content_source: {
                chapters: [
                    { id: 1, title: 'Belirsizlik', content: 'Heisenberg\'in belirsizlik ilkesi neden önemli?\n\nBu bölümde, kuantum mekaniğinin temel kavramlarını inceliyoruz.' },
                    { id: 2, title: 'Gözlemci Etkisi', content: 'Gözlem, gerçekliği nasıl şekillendirir?\n\nKuantum fiziği ve bilinç arasındaki gizemli bağlantı.' }
                ]
            },
            is_published: true,
        },
    };

    const book = mockBooks[bookId];

    if (!book) {
        return NextResponse.json(
            { error: 'Book not found' },
            { status: 404 }
        );
    }

    return NextResponse.json({
        success: true,
        book,
    });
}
