# Supabase Database Setup Guide

## 📖 E-Book Platform - Sisifos Kitapevi

This document explains how to set up the database for the code-based access e-book platform.

---

## 🚀 Quick Setup

### Option 1: Using Supabase Dashboard (Recommended)

1. **Create a Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Note your `Project URL` and `anon key`

2. **Run the Schema Migration**
   - Open the SQL Editor in Supabase Dashboard
   - Copy the contents of `migrations/001_initial_schema.sql`
   - Execute the SQL

3. **Run the Seed Data**
   - In the SQL Editor, copy contents of `seed/002_seed_data.sql`
   - Execute the SQL

4. **Verify Installation**
   Run these queries to confirm:
   ```sql
   -- Check books
   SELECT title, author FROM books;
   
   -- Check users
   SELECT access_code, client_name FROM users;
   
   -- Test login function
   SELECT * FROM validate_access_code('DEMO-ACCESS-FREE');
   ```

### Option 2: Using Supabase CLI

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref <your-project-ref>

# Push migrations
supabase db push
```

---

## 📊 Database Schema

### Tables Overview

| Table | Description |
|-------|-------------|
| `books` | All e-book information (title, author, content) |
| `users` | Access code holders (clients) |
| `permissions` | Many-to-many link between users and books |
| `reading_progress` | Track user's reading position |

### Entity Relationship Diagram

```
┌─────────────────┐       ┌──────────────────┐       ┌─────────────────┐
│     books       │       │   permissions    │       │     users       │
├─────────────────┤       ├──────────────────┤       ├─────────────────┤
│ id (PK)         │◄──────│ book_id (FK)     │       │ id (PK)         │
│ title           │       │ user_id (FK)     │──────►│ access_code     │
│ author          │       │ granted_at       │       │ client_name     │
│ description     │       │ granted_by       │       │ email           │
│ cover_image_url │       └──────────────────┘       │ is_active       │
│ content_source  │                                  │ created_at      │
│ is_published    │                                  │ last_login_at   │
│ created_at      │                                  └─────────────────┘
│ updated_at      │
└─────────────────┘
            │
            │
            ▼
┌─────────────────────┐
│  reading_progress   │
├─────────────────────┤
│ id (PK)             │
│ user_id (FK)        │
│ book_id (FK)        │
│ current_chapter     │
│ current_page        │
│ progress_percentage │
│ last_read_at        │
└─────────────────────┘
```

---

## 🔐 Security Functions

### `validate_access_code(code TEXT)`
Validates a user's access code and returns their info + owned books.

**Usage:**
```sql
SELECT * FROM validate_access_code('SISIFOS-PREMIUM-2024');
```

**Returns:**
| Column | Type | Description |
|--------|------|-------------|
| user_id | UUID | User's unique ID |
| client_name | VARCHAR | User's display name |
| owned_book_ids | UUID[] | Array of book IDs user can access |

### `check_book_permission(code TEXT, book_id UUID)`
Checks if a user has permission to read a specific book.

**Usage:**
```sql
SELECT check_book_permission('DEMO-ACCESS-FREE', 'a1b2c3d4-1111-1111-1111-111111111111');
```

**Returns:** `TRUE` or `FALSE`

---

## 🧪 Test Access Codes

| Access Code | User | Books Owned |
|-------------|------|-------------|
| `SISIFOS-PREMIUM-2024` | Ahmet Yıldırım | All 6 books |
| `VIP-READER-GOLD` | Mustafa Çelik | 4 books |
| `OKUYUCU-BASIC-001` | Elif Şahin | 2 books |
| `DEMO-ACCESS-FREE` | Demo User | 1 book |

---

## 🔧 Environment Variables

Create a `.env.local` file in your Next.js project:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

> ⚠️ **Important:** Never expose `SUPABASE_SERVICE_ROLE_KEY` on the client side!

---

## 📝 API Endpoints (For Next.js)

The following API routes should be implemented:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/login` | POST | Validate access code |
| `/api/auth/logout` | POST | Clear session |
| `/api/books` | GET | Get all published books |
| `/api/books/[id]` | GET | Get book details (with permission check) |
| `/api/books/[id]/content` | GET | Get book content (protected) |

---

## 🛡️ Row Level Security (RLS)

RLS is enabled on all tables with the following policies:

- **Books:** Anyone can view published books
- **Users/Permissions:** Only service role can access
- **Reading Progress:** Only service role can manage

All user-facing operations go through secure server-side API routes.
