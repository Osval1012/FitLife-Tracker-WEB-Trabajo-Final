CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  email VARCHAR(254) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  exercise_goal INTEGER NOT NULL DEFAULT 30 CHECK(exercise_goal BETWEEN 1 AND 600),
  sleep_goal NUMERIC(3,1) NOT NULL DEFAULT 8 CHECK(sleep_goal BETWEEN 1 AND 24),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS workouts (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(100) NOT NULL,
  date DATE NOT NULL,
  minutes INTEGER NOT NULL CHECK(minutes BETWEEN 1 AND 1440),
  intensity VARCHAR(10) NOT NULL CHECK(intensity IN ('suave','moderada','alta')),
  notes VARCHAR(500) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS meals (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(100) NOT NULL,
  date DATE NOT NULL,
  category VARCHAR(12) NOT NULL CHECK(category IN ('desayuno','almuerzo','cena','merienda')),
  calories INTEGER NOT NULL CHECK(calories BETWEEN 0 AND 10000),
  notes VARCHAR(500) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS sleep_logs (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  hours NUMERIC(3,1) NOT NULL CHECK(hours BETWEEN 0.1 AND 24),
  quality VARCHAR(10) NOT NULL CHECK(quality IN ('reparador','regular','malo')),
  notes VARCHAR(500) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, date)
);
CREATE INDEX IF NOT EXISTS workouts_user_date ON workouts(user_id, date);
CREATE INDEX IF NOT EXISTS meals_user_date ON meals(user_id, date);
CREATE INDEX IF NOT EXISTS sleep_user_date ON sleep_logs(user_id, date);
