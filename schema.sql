-- ═══════════════════════════════════════
-- UMATE — Supabase Database Schema
-- ═══════════════════════════════════════

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── USERS ───
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  avatar_url TEXT,
  level INTEGER DEFAULT 1,
  level_name TEXT DEFAULT 'Beginner',
  xp INTEGER DEFAULT 0,
  total_study_seconds INTEGER DEFAULT 0,
  streak_current INTEGER DEFAULT 0,
  streak_best INTEGER DEFAULT 0,
  streak_last_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── STUDY ROOMS ───
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  subject TEXT,
  emoji TEXT DEFAULT '📚',
  description TEXT,
  owner_id UUID REFERENCES users(id) ON DELETE CASCADE,
  is_public BOOLEAN DEFAULT TRUE,
  max_members INTEGER DEFAULT 20,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── ROOM MEMBERS ───
CREATE TABLE room_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(room_id, user_id)
);

-- ─── STUDY SESSIONS ───
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  room_id UUID REFERENCES rooms(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  task_name TEXT,
  planned_seconds INTEGER NOT NULL,
  actual_seconds INTEGER,
  violations INTEGER DEFAULT 0,
  xp_gained INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active','completed','abandoned')),
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ
);

-- ─── TODOS ───
CREATE TABLE todos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  subject TEXT,
  content TEXT NOT NULL,
  estimated_minutes INTEGER,
  is_done BOOLEAN DEFAULT FALSE,
  date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── BADGES ───
CREATE TABLE badges (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  emoji TEXT,
  condition_type TEXT,  -- 'streak', 'total_hours', 'sessions', 'xp'
  condition_value INTEGER
);

CREATE TABLE user_badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  badge_id TEXT REFERENCES badges(id),
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, badge_id)
);

-- ─── INDEXES ───
CREATE INDEX idx_sessions_user ON sessions(user_id);
CREATE INDEX idx_sessions_started ON sessions(started_at DESC);
CREATE INDEX idx_todos_user_date ON todos(user_id, date);
CREATE INDEX idx_room_members_room ON room_members(room_id);

-- ─── REALTIME PRESENCE VIEW ───
-- Supabase Realtime: track online users in rooms
-- In your Next.js client:
-- const channel = supabase.channel('room:' + roomId)
-- channel.on('presence', { event: 'sync' }, () => { ... })
-- channel.subscribe(async (status) => {
--   if (status === 'SUBSCRIBED') {
--     await channel.track({ user_id, name, started_at: new Date() })
--   }
-- })

-- ─── XP LEVEL TABLE ───
CREATE TABLE levels (
  level INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  xp_required INTEGER NOT NULL
);

INSERT INTO levels VALUES
  (1, 'Beginner', 0),
  (2, 'Explorer', 500),
  (3, 'Learner', 1200),
  (4, 'Student', 2500),
  (5, 'Achiever', 4500),
  (6, 'Scholar', 7000),
  (7, 'Expert', 10500),
  (8, 'Master', 15000),
  (9, 'Champion', 21000),
  (10, 'Legend', 30000);

-- ─── SAMPLE BADGES ───
INSERT INTO badges VALUES
  ('streak_7', 'Streak 7 ngày', 'Học 7 ngày liên tiếp', '🔥', 'streak', 7),
  ('streak_30', 'Streak 30 ngày', 'Học 30 ngày liên tiếp', '💎', 'streak', 30),
  ('hours_10', 'Đọc sách 10h', 'Học được 10 giờ', '📚', 'total_hours', 10),
  ('hours_100', '100h học', 'Học được 100 giờ', '🎓', 'total_hours', 100),
  ('focus_2h', '2h liên tục', 'Một phiên học 2 giờ không gián đoạn', '⏱', 'sessions', 1),
  ('xp_1000', '1000 XP', 'Đạt 1000 XP', '⚡', 'xp', 1000),
  ('first_room', 'Nhóm đầu tiên', 'Tham gia phòng học đầu tiên', '👥', 'rooms', 1),
  ('top3_week', 'Top 3 nhóm', 'Vào top 3 bảng xếp hạng tuần', '🏆', 'leaderboard', 3);

-- ─── RLS POLICIES ───
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own data" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own data" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Sessions owned by user" ON sessions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Todos owned by user" ON todos FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Rooms are public read" ON rooms FOR SELECT USING (is_public = TRUE);
