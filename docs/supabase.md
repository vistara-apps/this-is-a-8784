# Supabase Integration Documentation

This document provides detailed information about the Supabase integration in the HairRevive AI application.

## Table of Contents

1. [Overview](#overview)
2. [Database Schema](#database-schema)
3. [Authentication](#authentication)
4. [Storage](#storage)
5. [Security](#security)
6. [Environment Setup](#environment-setup)

## Overview

HairRevive AI uses [Supabase](https://supabase.com/) as its backend-as-a-service (BaaS) solution. Supabase provides a PostgreSQL database, authentication system, storage, and real-time capabilities.

### Key Features Used

- **Authentication**: User registration, login, and session management
- **Database**: Storage of user profiles, analysis reports, and progress photos
- **Storage**: Secure storage of user-uploaded images
- **Row Level Security (RLS)**: Ensuring users can only access their own data

## Database Schema

The application uses the following database tables:

### Profiles Table

Stores user profile information.

```sql
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  subscription_status TEXT DEFAULT 'trial',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view and update only their own profile
CREATE POLICY "Users can view their own profile" 
  ON profiles FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" 
  ON profiles FOR UPDATE 
  USING (auth.uid() = id);
```

### Analysis Reports Table

Stores hair analysis reports.

```sql
CREATE TABLE analysis_reports (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  image_url TEXT NOT NULL,
  estimated_loss_percentage INTEGER NOT NULL,
  norwood_stage TEXT NOT NULL,
  analysis TEXT,
  recommendations JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE analysis_reports ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view and create only their own reports
CREATE POLICY "Users can view their own analysis reports" 
  ON analysis_reports FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own analysis reports" 
  ON analysis_reports FOR INSERT 
  WITH CHECK (auth.uid() = user_id);
```

### Progress Photos Table

Stores progress tracking photos.

```sql
CREATE TABLE progress_photos (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE progress_photos ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view, create, and delete only their own photos
CREATE POLICY "Users can view their own progress photos" 
  ON progress_photos FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own progress photos" 
  ON progress_photos FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own progress photos" 
  ON progress_photos FOR DELETE 
  USING (auth.uid() = user_id);
```

### Subscriptions Table

Stores user subscription information.

```sql
CREATE TABLE subscriptions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  status TEXT NOT NULL,
  plan TEXT NOT NULL,
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view only their own subscriptions
CREATE POLICY "Users can view their own subscriptions" 
  ON subscriptions FOR SELECT 
  USING (auth.uid() = user_id);
```

### Purchases Table

Stores one-time purchases.

```sql
CREATE TABLE purchases (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  stripe_customer_id TEXT,
  stripe_payment_intent_id TEXT,
  product_type TEXT NOT NULL,
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view only their own purchases
CREATE POLICY "Users can view their own purchases" 
  ON purchases FOR SELECT 
  USING (auth.uid() = user_id);
```

## Authentication

Supabase Auth is used for user authentication and session management.

### Authentication Flow

1. **Sign Up**: Users register with email and password
2. **Sign In**: Users authenticate with email and password
3. **Session Management**: JWT tokens are used for maintaining sessions
4. **Password Reset**: Email-based password reset flow

### Implementation

The `authService.js` file handles all authentication-related functionality:

```javascript
import { supabase } from './supabaseService'

// Register a new user
const register = async (email, password, userData = {}) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: userData.name || '',
        avatar_url: userData.avatarUrl || '',
      }
    }
  })
  
  if (error) throw error
  return data
}

// Login with email and password
const login = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })
  
  if (error) throw error
  return data
}

// ... other auth methods
```

## Storage

Supabase Storage is used for storing user-uploaded images.

### Storage Buckets

The application uses the following storage buckets:

1. **analysis-photos**: Stores hair analysis photos
2. **progress-photos**: Stores progress tracking photos
3. **profile-photos**: Stores user profile photos

### Security Rules

Each bucket has security rules to ensure users can only access their own files:

```sql
-- Example bucket policy for analysis-photos
CREATE POLICY "Users can upload their own analysis photos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    auth.uid() = (storage.foldername())[1]::uuid
    AND bucket_id = 'analysis-photos'
  );

CREATE POLICY "Users can view their own analysis photos"
  ON storage.objects FOR SELECT
  USING (
    auth.uid() = (storage.foldername())[1]::uuid
    AND bucket_id = 'analysis-photos'
  );

CREATE POLICY "Users can delete their own analysis photos"
  ON storage.objects FOR DELETE
  USING (
    auth.uid() = (storage.foldername())[1]::uuid
    AND bucket_id = 'analysis-photos'
  );
```

### Implementation

The `storageService.js` file handles all storage-related functionality:

```javascript
import { supabase } from './supabaseService'

// Upload an analysis photo
const uploadAnalysisPhoto = async (file, userId) => {
  const fileExt = file.name.split('.').pop()
  const fileName = `${userId}_${Date.now()}.${fileExt}`
  const filePath = `${userId}/${fileName}`
  
  const { data, error } = await supabase.storage
    .from('analysis-photos')
    .upload(filePath, file)
  
  if (error) throw error
  
  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from('analysis-photos')
    .getPublicUrl(filePath)
  
  return { path: filePath, url: publicUrl }
}

// ... other storage methods
```

## Security

Supabase provides several security features that are utilized in the application:

### Row Level Security (RLS)

RLS ensures that users can only access their own data. Policies are defined for each table to restrict access based on the authenticated user's ID.

### Secure Authentication

Supabase Auth uses secure JWT tokens for authentication and provides features like:
- Password hashing
- Token refresh
- Session management
- Email verification

### Storage Security

Storage buckets are secured with policies that restrict access to a user's own files.

## Environment Setup

To set up Supabase for the application, follow these steps:

1. **Create a Supabase Project**:
   - Go to [Supabase](https://supabase.com/) and create a new project
   - Note your project URL and anon key

2. **Set Environment Variables**:
   - Add the following to your `.env` file:
     ```
     VITE_SUPABASE_URL=https://your-project-url.supabase.co
     VITE_SUPABASE_ANON_KEY=your-anon-key
     ```

3. **Create Database Tables**:
   - Use the SQL statements provided in the [Database Schema](#database-schema) section
   - Execute them in the Supabase SQL Editor

4. **Create Storage Buckets**:
   - Go to Storage in the Supabase dashboard
   - Create buckets for `analysis-photos`, `progress-photos`, and `profile-photos`
   - Set up the security policies as described in the [Storage](#storage) section

5. **Configure Authentication**:
   - Go to Authentication in the Supabase dashboard
   - Configure email templates for password reset, etc.
   - Set up any additional providers if needed (Google, GitHub, etc.)

