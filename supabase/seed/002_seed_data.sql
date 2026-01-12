-- =============================================
-- E-BOOK PLATFORM SEED DATA
-- Sample data for development and testing
-- =============================================

-- =============================================
-- SAMPLE BOOKS
-- =============================================
INSERT INTO books (id, title, author, description, cover_image_url, content_source, is_published) VALUES
(
    'a1b2c3d4-1111-1111-1111-111111111111',
    'Sisifos''un Yükselişi',
    'Mehmet Yılmaz',
    'Antik mitolojinin modern yorumu. Sisifos''un sonsuz mücadelesinin derinlikli analizi ve günümüz insanına verdiği mesajlar.',
    '/images/covers/sisifos-yukselisi.jpg',
    '{"chapters": [{"id": 1, "title": "Giriş", "content": "Sisifos, tanrıları kandırmaya cesaret eden bir kraldı..."}, {"id": 2, "title": "Ceza", "content": "Zeus, Sisifos''a en korkunç cezayı verdi..."}, {"id": 3, "title": "Anlam Arayışı", "content": "Albert Camus, Sisifos mitini varoluşçu bir perspektiften ele aldı..."}]}',
    true
),
(
    'a1b2c3d4-2222-2222-2222-222222222222',
    'Dijital Çağda Felsefe',
    'Ayşe Kaya',
    'Teknoloji ve felsefenin kesişim noktası. Yapay zeka, sosyal medya ve dijital kimlik üzerine düşünceler.',
    '/images/covers/dijital-felsefe.jpg',
    '{"chapters": [{"id": 1, "title": "Dijital Varoluş", "content": "21. yüzyılda var olmak ne anlama geliyor?"}, {"id": 2, "title": "Yapay Zeka Etiği", "content": "Makineler bilinç kazanabilir mi?"}]}',
    true
),
(
    'a1b2c3d4-3333-3333-3333-333333333333',
    'Anadolu Hikayeleri',
    'Fatma Demir',
    'Anadolu''nun dört bir yanından derlenmiş otantik hikayeler. Geleneksel anlatıların modern yorumu.',
    '/images/covers/anadolu-hikayeleri.jpg',
    '{"chapters": [{"id": 1, "title": "Kapadokya''nın Sırları", "content": "Peri bacalarının arasında geçen gizemli bir aşk hikayesi..."}, {"id": 2, "title": "Ege Rüzgarları", "content": "Zeytinlikler arasında bir köy düğünü..."}]}',
    true
),
(
    'a1b2c3d4-4444-4444-4444-444444444444',
    'Kod ve Sanat',
    'Ali Vural',
    'Programlamanın sanatsal yönü. Yazılım geliştirmenin estetik boyutları ve yaratıcı kodlama.',
    '/images/covers/kod-sanat.jpg',
    '{"chapters": [{"id": 1, "title": "Algoritmanın Güzelliği", "content": "Zarif bir algoritma, bir şiir kadar güzel olabilir..."}, {"id": 2, "title": "Generative Art", "content": "Kodla resim yapmak..."}]}',
    true
),
(
    'a1b2c3d4-5555-5555-5555-555555555555',
    'İstanbul Geceleri',
    'Zeynep Arslan',
    'Modern İstanbul''un gece hayatından kesitler. Şehrin karanlık yüzünün edebi bir portresi.',
    '/images/covers/istanbul-geceleri.jpg',
    '{"chapters": [{"id": 1, "title": "Boğaz''da Gece Yarısı", "content": "Vapurların ışıkları suda dans ederken..."}, {"id": 2, "title": "Beyoğlu Sokakları", "content": "İstiklal''in taş döşeli sokaklarında bir flâneur..."}]}',
    true
),
(
    'a1b2c3d4-6666-6666-6666-666666666666',
    'Kuantum Düşünce',
    'Prof. Dr. Hasan Özdemir',
    'Kuantum fiziğinin felsefi implikasyonları. Belirsizlik ilkesinden bilinç teorilerine.',
    '/images/covers/kuantum-dusunce.jpg',
    '{"chapters": [{"id": 1, "title": "Belirsizlik", "content": "Heisenberg''in belirsizlik ilkesi neden önemli?"}, {"id": 2, "title": "Gözlemci Etkisi", "content": "Gözlem, gerçekliği nasıl şekillendirir?"}]}',
    true
);

-- =============================================
-- SAMPLE USERS (Access Code Holders)
-- =============================================
INSERT INTO users (id, access_code, client_name, email, is_active) VALUES
(
    'u1111111-1111-1111-1111-111111111111',
    'SISIFOS-PREMIUM-2024',
    'Ahmet Yıldırım',
    'ahmet@example.com',
    true
),
(
    'u2222222-2222-2222-2222-222222222222',
    'OKUYUCU-BASIC-001',
    'Elif Şahin',
    'elif@example.com',
    true
),
(
    'u3333333-3333-3333-3333-333333333333',
    'VIP-READER-GOLD',
    'Mustafa Çelik',
    'mustafa@example.com',
    true
),
(
    'u4444444-4444-4444-4444-444444444444',
    'DEMO-ACCESS-FREE',
    'Demo Kullanıcı',
    null,
    true
);

-- =============================================
-- SAMPLE PERMISSIONS (User-Book Access)
-- =============================================

-- Ahmet (Premium) - Has access to ALL books
INSERT INTO permissions (user_id, book_id, granted_by) VALUES
('u1111111-1111-1111-1111-111111111111', 'a1b2c3d4-1111-1111-1111-111111111111', 'admin'),
('u1111111-1111-1111-1111-111111111111', 'a1b2c3d4-2222-2222-2222-222222222222', 'admin'),
('u1111111-1111-1111-1111-111111111111', 'a1b2c3d4-3333-3333-3333-333333333333', 'admin'),
('u1111111-1111-1111-1111-111111111111', 'a1b2c3d4-4444-4444-4444-444444444444', 'admin'),
('u1111111-1111-1111-1111-111111111111', 'a1b2c3d4-5555-5555-5555-555555555555', 'admin'),
('u1111111-1111-1111-1111-111111111111', 'a1b2c3d4-6666-6666-6666-666666666666', 'admin');

-- Elif (Basic) - Has access to 2 books
INSERT INTO permissions (user_id, book_id, granted_by) VALUES
('u2222222-2222-2222-2222-222222222222', 'a1b2c3d4-1111-1111-1111-111111111111', 'admin'),
('u2222222-2222-2222-2222-222222222222', 'a1b2c3d4-3333-3333-3333-333333333333', 'admin');

-- Mustafa (VIP Gold) - Has access to 4 books
INSERT INTO permissions (user_id, book_id, granted_by) VALUES
('u3333333-3333-3333-3333-333333333333', 'a1b2c3d4-1111-1111-1111-111111111111', 'admin'),
('u3333333-3333-3333-3333-333333333333', 'a1b2c3d4-2222-2222-2222-222222222222', 'admin'),
('u3333333-3333-3333-3333-333333333333', 'a1b2c3d4-4444-4444-4444-444444444444', 'admin'),
('u3333333-3333-3333-3333-333333333333', 'a1b2c3d4-5555-5555-5555-555555555555', 'admin');

-- Demo User - Has access to 1 book only
INSERT INTO permissions (user_id, book_id, granted_by) VALUES
('u4444444-4444-4444-4444-444444444444', 'a1b2c3d4-1111-1111-1111-111111111111', 'system');

-- =============================================
-- VERIFICATION QUERIES (Run after seeding)
-- =============================================

-- View all books
-- SELECT id, title, author, is_published FROM books;

-- View all users with their access codes
-- SELECT id, access_code, client_name, is_active FROM users;

-- View permissions with book titles
-- SELECT u.client_name, u.access_code, b.title 
-- FROM permissions p 
-- JOIN users u ON p.user_id = u.id 
-- JOIN books b ON p.book_id = b.id
-- ORDER BY u.client_name, b.title;

-- Test validate_access_code function
-- SELECT * FROM validate_access_code('SISIFOS-PREMIUM-2024');
-- SELECT * FROM validate_access_code('DEMO-ACCESS-FREE');

-- Test check_book_permission function
-- SELECT check_book_permission('DEMO-ACCESS-FREE', 'a1b2c3d4-1111-1111-1111-111111111111'); -- Should return TRUE
-- SELECT check_book_permission('DEMO-ACCESS-FREE', 'a1b2c3d4-2222-2222-2222-222222222222'); -- Should return FALSE
