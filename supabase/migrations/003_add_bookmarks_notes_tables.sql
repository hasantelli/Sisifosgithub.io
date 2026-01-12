-- =============================================
-- SISIFOS KITAPEVI - BOOKMARKS & NOTES TABLES
-- Migration Script for Supabase
-- =============================================
-- This migration adds tables for bookmarks and notes features.
-- Run this in your Supabase SQL Editor.
-- =============================================

-- =============================================
-- TABLE: bookmarks
-- Stores user bookmarks for specific pages
-- =============================================
CREATE TABLE IF NOT EXISTS bookmarks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    access_code_id UUID NOT NULL REFERENCES access_codes(id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    page_number INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(access_code_id, book_id, page_number)
);

COMMENT ON TABLE bookmarks IS 'Stores user bookmarks for book pages';

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_bookmarks_access_code ON bookmarks(access_code_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_book ON bookmarks(book_id);

-- =============================================
-- TABLE: notes
-- Stores user notes for specific pages
-- =============================================
CREATE TABLE IF NOT EXISTS notes (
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

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_notes_access_code ON notes(access_code_id);
CREATE INDEX IF NOT EXISTS idx_notes_book ON notes(book_id);
CREATE INDEX IF NOT EXISTS idx_notes_page ON notes(book_id, page_number);

-- Apply trigger for updated_at on notes
DROP TRIGGER IF EXISTS update_notes_updated_at ON notes;
CREATE TRIGGER update_notes_updated_at
    BEFORE UPDATE ON notes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================

-- Enable RLS on both tables
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- Service role can do everything (for API routes)
DROP POLICY IF EXISTS "Service role full access on bookmarks" ON bookmarks;
CREATE POLICY "Service role full access on bookmarks" ON bookmarks
    FOR ALL
    USING (auth.role() = 'service_role');

DROP POLICY IF EXISTS "Service role full access on notes" ON notes;
CREATE POLICY "Service role full access on notes" ON notes
    FOR ALL
    USING (auth.role() = 'service_role');

-- =============================================
-- VERIFICATION (run after migration)
-- =============================================
-- SELECT COUNT(*) FROM bookmarks;
-- SELECT COUNT(*) FROM notes;
