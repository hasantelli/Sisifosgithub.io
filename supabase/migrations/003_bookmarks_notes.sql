-- =============================================
-- SISIFOS KITAPEVI - Bookmarks & Notes Migration
-- Run this in Supabase SQL Editor
-- =============================================

-- =============================================
-- TABLE: bookmarks
-- Store user bookmarks for pages
-- =============================================
CREATE TABLE IF NOT EXISTS bookmarks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    access_code_id UUID NOT NULL REFERENCES access_codes(id) ON DELETE CASCADE,
    book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    page_number INT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(access_code_id, book_id, page_number)
);

COMMENT ON TABLE bookmarks IS 'Stores user bookmarks for pages in books';
CREATE INDEX IF NOT EXISTS idx_bookmarks_access_code ON bookmarks(access_code_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_book ON bookmarks(book_id);

-- =============================================
-- TABLE: notes
-- Store user notes on pages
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

COMMENT ON TABLE notes IS 'Stores user notes on pages in books';
CREATE INDEX IF NOT EXISTS idx_notes_access_code ON notes(access_code_id);
CREATE INDEX IF NOT EXISTS idx_notes_book ON notes(book_id);

-- =============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================

-- Enable RLS
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- Service role can do everything
CREATE POLICY "Service role full access on bookmarks" ON bookmarks
    FOR ALL
    USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access on notes" ON notes
    FOR ALL
    USING (auth.role() = 'service_role');

-- =============================================
-- TRIGGER: Update notes updated_at
-- =============================================
CREATE TRIGGER update_notes_updated_at
    BEFORE UPDATE ON notes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Verify tables were created
SELECT table_name FROM information_schema.tables 
WHERE table_name IN ('bookmarks', 'notes');
