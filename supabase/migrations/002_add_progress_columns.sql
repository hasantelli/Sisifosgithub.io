-- =============================================
-- SISIFOS KITAPEVI - Add Progress Columns Migration
-- Run this if you already have the reading_progress table
-- and need to add the new columns for page tracking
-- =============================================

-- Add current_page column if not exists
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'reading_progress' AND column_name = 'current_page'
    ) THEN
        ALTER TABLE reading_progress ADD COLUMN current_page INT DEFAULT 1;
    END IF;
END $$;

-- Add total_pages column if not exists
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'reading_progress' AND column_name = 'total_pages'
    ) THEN
        ALTER TABLE reading_progress ADD COLUMN total_pages INT DEFAULT 1;
    END IF;
END $$;

-- Create indexes if not exist
CREATE INDEX IF NOT EXISTS idx_reading_progress_code ON reading_progress(access_code_id);
CREATE INDEX IF NOT EXISTS idx_reading_progress_book ON reading_progress(book_id);

-- Verify the columns were added
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'reading_progress'
ORDER BY ordinal_position;
