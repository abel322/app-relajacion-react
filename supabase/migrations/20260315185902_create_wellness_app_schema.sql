/*
  # Wellness App Database Schema

  ## Overview
  Complete database schema for a meditation and relaxation wellness application.
  Provides user tracking, meditation sessions, mood logging, and progress analytics.

  ## Tables Created

  ### 1. profiles
  Extended user profile information
  - `id` (uuid, references auth.users)
  - `full_name` (text)
  - `age` (integer)
  - `wellness_goals` (text array)
  - `meditation_preferences` (jsonb)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. meditations
  Library of guided meditation content
  - `id` (uuid, primary key)
  - `title` (text)
  - `description` (text)
  - `category` (text: anxiety, stress, sleep, focus, mindfulness)
  - `duration_minutes` (integer)
  - `audio_url` (text)
  - `level` (text: beginner, intermediate, advanced)
  - `created_at` (timestamptz)

  ### 3. sounds
  Ambient relaxation sounds
  - `id` (uuid, primary key)
  - `name` (text)
  - `category` (text: nature, white_noise, ambient)
  - `audio_url` (text)
  - `created_at` (timestamptz)

  ### 4. breathing_sessions
  User breathing exercise records
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `technique` (text: 4-7-8, box, deep)
  - `duration_seconds` (integer)
  - `completed` (boolean)
  - `created_at` (timestamptz)

  ### 5. meditation_sessions
  User meditation session records
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `meditation_id` (uuid, references meditations)
  - `duration_minutes` (integer)
  - `completed` (boolean)
  - `created_at` (timestamptz)

  ### 6. mood_logs
  Daily emotional state tracking
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `mood` (integer: 1-5)
  - `stress_level` (integer: 1-5)
  - `energy_level` (integer: 1-5)
  - `sleep_hours` (numeric)
  - `notes` (text)
  - `created_at` (timestamptz)

  ### 7. favorites
  User's favorited meditations and sounds
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `item_type` (text: meditation, sound)
  - `item_id` (uuid)
  - `created_at` (timestamptz)

  ### 8. sound_mixes
  User's saved sound combinations
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `name` (text)
  - `sounds_config` (jsonb: array of {sound_id, volume})
  - `created_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Users can only access their own data
  - Public read access for meditations and sounds libraries
  - Authenticated users can create/update their own records
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  age integer,
  wellness_goals text[] DEFAULT '{}',
  meditation_preferences jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create meditations table
CREATE TABLE IF NOT EXISTS meditations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text NOT NULL CHECK (category IN ('anxiety', 'stress', 'sleep', 'focus', 'mindfulness')),
  duration_minutes integer NOT NULL,
  audio_url text,
  level text NOT NULL CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE meditations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view meditations"
  ON meditations FOR SELECT
  TO authenticated
  USING (true);

-- Create sounds table
CREATE TABLE IF NOT EXISTS sounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('nature', 'white_noise', 'ambient')),
  audio_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE sounds ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view sounds"
  ON sounds FOR SELECT
  TO authenticated
  USING (true);

-- Create breathing_sessions table
CREATE TABLE IF NOT EXISTS breathing_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  technique text NOT NULL CHECK (technique IN ('4-7-8', 'box', 'deep')),
  duration_seconds integer NOT NULL,
  completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE breathing_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own breathing sessions"
  ON breathing_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own breathing sessions"
  ON breathing_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own breathing sessions"
  ON breathing_sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create meditation_sessions table
CREATE TABLE IF NOT EXISTS meditation_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  meditation_id uuid REFERENCES meditations(id) ON DELETE CASCADE NOT NULL,
  duration_minutes integer NOT NULL,
  completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE meditation_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own meditation sessions"
  ON meditation_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own meditation sessions"
  ON meditation_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own meditation sessions"
  ON meditation_sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create mood_logs table
CREATE TABLE IF NOT EXISTS mood_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  mood integer NOT NULL CHECK (mood >= 1 AND mood <= 5),
  stress_level integer NOT NULL CHECK (stress_level >= 1 AND stress_level <= 5),
  energy_level integer NOT NULL CHECK (energy_level >= 1 AND energy_level <= 5),
  sleep_hours numeric(3,1),
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE mood_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own mood logs"
  ON mood_logs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own mood logs"
  ON mood_logs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own mood logs"
  ON mood_logs FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own mood logs"
  ON mood_logs FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create favorites table
CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  item_type text NOT NULL CHECK (item_type IN ('meditation', 'sound')),
  item_id uuid NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, item_type, item_id)
);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own favorites"
  ON favorites FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own favorites"
  ON favorites FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own favorites"
  ON favorites FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create sound_mixes table
CREATE TABLE IF NOT EXISTS sound_mixes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  sounds_config jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE sound_mixes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sound mixes"
  ON sound_mixes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own sound mixes"
  ON sound_mixes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sound mixes"
  ON sound_mixes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own sound mixes"
  ON sound_mixes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_breathing_sessions_user_id ON breathing_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_meditation_sessions_user_id ON meditation_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_mood_logs_user_id ON mood_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_mood_logs_created_at ON mood_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_sound_mixes_user_id ON sound_mixes(user_id);

-- Insert sample meditations
INSERT INTO meditations (title, description, category, duration_minutes, level) VALUES
('Calma para la Ansiedad', 'Meditación guiada para reducir la ansiedad y encontrar paz interior', 'anxiety', 10, 'beginner'),
('Respiración Anti-Estrés', 'Técnicas de respiración para liberar el estrés acumulado', 'stress', 15, 'beginner'),
('Sueño Profundo', 'Meditación para conciliar el sueño fácilmente', 'sleep', 20, 'intermediate'),
('Enfoque y Concentración', 'Mejora tu capacidad de concentración y productividad', 'focus', 12, 'intermediate'),
('Mindfulness Diario', 'Práctica diaria de atención plena', 'mindfulness', 15, 'beginner'),
('Reducción de Ansiedad Avanzada', 'Técnicas avanzadas para manejar la ansiedad', 'anxiety', 25, 'advanced'),
('Descanso Nocturno', 'Preparación completa para un sueño reparador', 'sleep', 30, 'advanced');

-- Insert sample sounds
INSERT INTO sounds (name, category) VALUES
('Lluvia Suave', 'nature'),
('Océano Tranquilo', 'nature'),
('Bosque al Amanecer', 'nature'),
('Viento en los Árboles', 'nature'),
('Río Fluyendo', 'nature'),
('Ruido Blanco', 'white_noise'),
('Ruido Rosa', 'white_noise'),
('Música Ambiental', 'ambient'),
('Cuencos Tibetanos', 'ambient'),
('Frecuencia 432Hz', 'ambient');