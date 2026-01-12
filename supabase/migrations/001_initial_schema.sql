-- =============================================
-- SISIFOS KITAPEVI - COMPLETE DATABASE SCHEMA
-- Supabase/PostgreSQL Migration
-- =============================================
-- Run this entire file in Supabase SQL Editor
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- DROP EXISTING TABLES (if any) - Clean slate
-- =============================================
DROP TABLE IF EXISTS reading_progress CASCADE;
DROP TABLE IF EXISTS book_permissions CASCADE;
DROP TABLE IF EXISTS access_codes CASCADE;
DROP TABLE IF EXISTS books CASCADE;
DROP TABLE IF EXISTS clients CASCADE;

-- Drop existing functions
DROP FUNCTION IF EXISTS validate_access_code(TEXT);
DROP FUNCTION IF EXISTS check_book_permission(TEXT, UUID);
DROP FUNCTION IF EXISTS update_updated_at_column();

-- =============================================
-- TABLE: clients
-- Stores client/user information
-- =============================================
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE clients IS 'Stores client information';

-- =============================================
-- TABLE: books
-- Stores all e-book information
-- =============================================
CREATE TABLE books (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255),
    description TEXT,
    cover_image_url TEXT,
    content_source JSONB, -- Stores chapter content: { chapters: [{ id, title, content }] }
    is_published BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE books IS 'Stores e-book metadata and content';
CREATE INDEX idx_books_published ON books(is_published) WHERE is_published = true;

-- =============================================
-- TABLE: access_codes
-- Each row represents a unique access code that can be linked to a client
-- =============================================
CREATE TABLE access_codes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(100) UNIQUE NOT NULL,
    client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_used_at TIMESTAMP WITH TIME ZONE
);

COMMENT ON TABLE access_codes IS 'Access codes for authentication';
CREATE INDEX idx_access_codes_code ON access_codes(code);
CREATE INDEX idx_access_codes_client ON access_codes(client_id);

-- =============================================
-- TABLE: book_permissions
-- Links access codes to the books they can access
-- =============================================
CREATE TABLE book_permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    access_code_id UUID NOT NULL REFERENCES access_codes(id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(access_code_id, book_id)
);

COMMENT ON TABLE book_permissions IS 'Links access codes to books they can access';
CREATE INDEX idx_book_permissions_code ON book_permissions(access_code_id);
CREATE INDEX idx_book_permissions_book ON book_permissions(book_id);

-- =============================================
-- TABLE: reading_progress
-- Track user reading progress
-- =============================================
CREATE TABLE reading_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    access_code_id UUID NOT NULL REFERENCES access_codes(id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    current_chapter INT DEFAULT 1,
    current_page INT DEFAULT 1,
    total_pages INT DEFAULT 1,
    progress_percentage DECIMAL(5,2) DEFAULT 0.00,
    last_read_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(access_code_id, book_id)
);

COMMENT ON TABLE reading_progress IS 'Tracks reading progress per user per book';
CREATE INDEX idx_reading_progress_code ON reading_progress(access_code_id);
CREATE INDEX idx_reading_progress_book ON reading_progress(book_id);

-- =============================================
-- TABLE: bookmarks
-- Stores user bookmarks for specific pages
-- =============================================
CREATE TABLE bookmarks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    access_code_id UUID NOT NULL REFERENCES access_codes(id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    page_number INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(access_code_id, book_id, page_number)
);

COMMENT ON TABLE bookmarks IS 'Stores user bookmarks for book pages';
CREATE INDEX idx_bookmarks_access_code ON bookmarks(access_code_id);
CREATE INDEX idx_bookmarks_book ON bookmarks(book_id);

-- =============================================
-- TABLE: notes
-- Stores user notes for specific pages
-- =============================================
CREATE TABLE notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    access_code_id UUID NOT NULL REFERENCES access_codes(id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    page_number INT NOT NULL,
    content TEXT NOT NULL,
    color VARCHAR(20) DEFAULT 'yellow',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE notes IS 'Stores user notes for book pages';
CREATE INDEX idx_notes_access_code ON notes(access_code_id);
CREATE INDEX idx_notes_book ON notes(book_id);
CREATE INDEX idx_notes_page ON notes(book_id, page_number);

-- =============================================
-- FUNCTION: Update timestamp on modification
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers for updated_at
CREATE TRIGGER update_books_updated_at
    BEFORE UPDATE ON books
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at
    BEFORE UPDATE ON clients
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notes_updated_at
    BEFORE UPDATE ON notes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- FUNCTION: validate_access_code
-- Used by the login API to validate access codes
-- =============================================
CREATE OR REPLACE FUNCTION validate_access_code(p_code TEXT)
RETURNS TABLE (
    access_code_id UUID,
    client_name VARCHAR,
    owned_book_ids UUID[]
) AS $$
BEGIN
    -- Update last used timestamp
    UPDATE access_codes 
    SET last_used_at = NOW() 
    WHERE code = p_code AND is_active = true;

    -- Return access code info with book permissions
    RETURN QUERY
    SELECT 
        ac.id AS access_code_id,
        COALESCE(c.name, 'Guest')::VARCHAR AS client_name,
        ARRAY_AGG(bp.book_id) FILTER (WHERE bp.book_id IS NOT NULL) AS owned_book_ids
    FROM access_codes ac
    LEFT JOIN clients c ON ac.client_id = c.id
    LEFT JOIN book_permissions bp ON ac.id = bp.access_code_id
    WHERE ac.code = p_code AND ac.is_active = true
    GROUP BY ac.id, c.name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- FUNCTION: check_book_permission
-- Check if an access code has permission for a specific book
-- =============================================
CREATE OR REPLACE FUNCTION check_book_permission(p_code TEXT, p_book_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    has_permission BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1 
        FROM access_codes ac
        JOIN book_permissions bp ON ac.id = bp.access_code_id
        WHERE ac.code = p_code 
          AND ac.is_active = true 
          AND bp.book_id = p_book_id
    ) INTO has_permission;
    
    RETURN has_permission;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================

-- Enable RLS on all tables
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE access_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE book_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reading_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- Books: Anyone can read published books (for library grid)
CREATE POLICY "Anyone can view published books" ON books
    FOR SELECT
    USING (is_published = true);

-- Service role can do everything (for admin API)
CREATE POLICY "Service role full access on books" ON books
    FOR ALL
    USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access on clients" ON clients
    FOR ALL
    USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access on access_codes" ON access_codes
    FOR ALL
    USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access on book_permissions" ON book_permissions
    FOR ALL
    USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access on reading_progress" ON reading_progress
    FOR ALL
    USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access on bookmarks" ON bookmarks
    FOR ALL
    USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access on notes" ON notes
    FOR ALL
    USING (auth.role() = 'service_role');

-- =============================================
-- VERIFICATION QUERIES (Run after to test)
-- =============================================
-- SELECT * FROM validate_access_code('DEMO-ACCESS-FREE');
-- SELECT check_book_permission('DEMO-ACCESS-FREE', 'a1b2c3d4-1111-1111-1111-111111111111');
-- SELECT * FROM books;
-- SELECT * FROM clients;
-- SELECT * FROM access_codes;
