/**
 * Database Types for Sisifos Kitapevi E-Book Platform
 * Auto-generated types for Supabase tables
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// =============================================
// Book Content Structure
// =============================================
export interface BookChapter {
  id: number
  title: string
  content: string
}

export interface BookContent {
  chapters: BookChapter[]
}

// =============================================
// Database Table Types
// =============================================
export interface Book {
  id: string
  title: string
  author: string | null
  description: string | null
  cover_image_url: string | null
  content_source: BookContent | null
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface User {
  id: string
  access_code: string
  client_name: string
  email: string | null
  is_active: boolean
  created_at: string
  last_login_at: string | null
}

export interface Permission {
  id: string
  user_id: string
  book_id: string
  granted_at: string
  granted_by: string | null
}

export interface ReadingProgress {
  id: string
  user_id: string
  book_id: string
  current_chapter: number
  current_page: number
  progress_percentage: number
  last_read_at: string
}

// =============================================
// API Response Types
// =============================================
export interface ValidateAccessCodeResponse {
  user_id: string
  client_name: string
  owned_book_ids: string[]
}

export interface AuthSession {
  userId: string
  clientName: string
  accessCode: string
  ownedBookIds: string[]
  isAuthenticated: boolean
}

// =============================================
// Frontend Display Types
// =============================================
export interface BookCardData {
  id: string
  title: string
  author: string | null
  description: string | null
  coverImageUrl: string | null
  isOwned: boolean
  isPublished: boolean
}

export interface LibraryData {
  books: BookCardData[]
  ownedCount: number
  totalCount: number
}

// =============================================
// Supabase Database Schema Type
// =============================================
export interface Database {
  public: {
    Tables: {
      books: {
        Row: Book
        Insert: Omit<Book, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Book, 'id' | 'created_at' | 'updated_at'>>
      }
      users: {
        Row: User
        Insert: Omit<User, 'id' | 'created_at' | 'last_login_at'>
        Update: Partial<Omit<User, 'id' | 'created_at'>>
      }
      permissions: {
        Row: Permission
        Insert: Omit<Permission, 'id' | 'granted_at'>
        Update: Partial<Omit<Permission, 'id' | 'granted_at'>>
      }
      reading_progress: {
        Row: ReadingProgress
        Insert: Omit<ReadingProgress, 'id' | 'last_read_at'>
        Update: Partial<Omit<ReadingProgress, 'id'>>
      }
    }
    Functions: {
      validate_access_code: {
        Args: { code: string }
        Returns: ValidateAccessCodeResponse[]
      }
      check_book_permission: {
        Args: { code: string; target_book_id: string }
        Returns: boolean
      }
    }
  }
}
