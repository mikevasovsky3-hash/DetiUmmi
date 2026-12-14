-- Выполните этот SQL-запрос в Supabase SQL Editor для создания таблиц

CREATE TABLE IF NOT EXISTS users (
  phone TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'user', -- 'user' или 'admin'
  stop_id TEXT DEFAULT 's1', -- контроль: одна остановка на аккаунт
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS relatives (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  parent_phone TEXT REFERENCES users(phone) ON DELETE CASCADE,
  relative_phone TEXT REFERENCES users(phone) ON DELETE CASCADE,
  relation_type TEXT DEFAULT 'Родственник', -- 'Бабушка', 'Дедушка', 'Дядя' и т.д.
  confirmed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(parent_phone, relative_phone)
);

-- Отключаем RLS для быстрого старта прототипа (в продакшене настройте политики)
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE relatives DISABLE ROW LEVEL SECURITY;
