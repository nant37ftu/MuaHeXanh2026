-- =============================================================
-- Mùa Hè Xanh 2026 — Campaign Hub Schema
-- =============================================================
-- Paste this entire file into Supabase SQL Editor and click "Run".
-- Safe to re-run (idempotent: drops + recreates everything).
-- =============================================================

DROP TABLE IF EXISTS kudos, activity_logs, notifications, task_comments,
  tasks, milestones, checkins, decisions, meetings, documents,
  quotes, users, campaign_info CASCADE;

-- -------------------------------------------------------------
-- USERS (3 leaders)
-- -------------------------------------------------------------
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,           -- short handle to login
  passcode_hash TEXT NOT NULL,             -- bcrypt
  avatar_color TEXT NOT NULL DEFAULT '#22c55e',
  emoji TEXT DEFAULT '🌿',
  role TEXT NOT NULL DEFAULT 'lead',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------------
-- CAMPAIGN INFO (singleton row, id always = 1)
-- -------------------------------------------------------------
CREATE TABLE campaign_info (
  id INTEGER PRIMARY KEY DEFAULT 1,
  name TEXT NOT NULL,
  description TEXT,
  start_date DATE,
  end_date DATE,
  status TEXT DEFAULT 'active',
  goal_metrics JSONB DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT singleton CHECK (id = 1)
);

-- -------------------------------------------------------------
-- MILESTONES
-- -------------------------------------------------------------
CREATE TABLE milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'pending', -- pending | in_progress | completed
  weight INTEGER DEFAULT 1,
  position INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- -------------------------------------------------------------
-- TASKS
-- -------------------------------------------------------------
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  milestone_id UUID REFERENCES milestones(id) ON DELETE SET NULL,
  parent_task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  assignee_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'todo',     -- todo | doing | review | done
  priority TEXT NOT NULL DEFAULT 'p2',     -- p0 | p1 | p2 | p3
  due_date TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  tags TEXT[] DEFAULT '{}',
  position INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_tasks_status   ON tasks(status);
CREATE INDEX idx_tasks_assignee ON tasks(assignee_id);
CREATE INDEX idx_tasks_due      ON tasks(due_date);

-- -------------------------------------------------------------
-- TASK COMMENTS
-- -------------------------------------------------------------
CREATE TABLE task_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  author_id UUID REFERENCES users(id) ON DELETE SET NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_comments_task ON task_comments(task_id, created_at);

-- -------------------------------------------------------------
-- NOTIFICATIONS
-- -------------------------------------------------------------
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  type TEXT NOT NULL,
  body TEXT NOT NULL,
  target_url TEXT,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_notif_recipient ON notifications(recipient_id, read_at, created_at DESC);

-- -------------------------------------------------------------
-- ACTIVITY LOG (per-user audit trail — required)
-- -------------------------------------------------------------
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  summary TEXT,
  meta JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_logs_actor ON activity_logs(actor_id, created_at DESC);
CREATE INDEX idx_logs_recent ON activity_logs(created_at DESC);

-- -------------------------------------------------------------
-- DAILY CHECK-INS
-- -------------------------------------------------------------
CREATE TABLE checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  yesterday TEXT,
  today TEXT,
  blockers TEXT,
  mood SMALLINT,        -- 1..5
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- -------------------------------------------------------------
-- DECISION LOG
-- -------------------------------------------------------------
CREATE TABLE decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  context TEXT,
  outcome TEXT NOT NULL,
  decided_by UUID REFERENCES users(id) ON DELETE SET NULL,
  decided_at TIMESTAMPTZ DEFAULT NOW(),
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- -------------------------------------------------------------
-- MEETING NOTES
-- -------------------------------------------------------------
CREATE TABLE meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  held_at TIMESTAMPTZ NOT NULL,
  attendees UUID[] DEFAULT '{}',
  agenda TEXT,
  notes TEXT,
  action_items TEXT,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- -------------------------------------------------------------
-- DOCUMENT HUB
-- -------------------------------------------------------------
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  description TEXT,
  doc_type TEXT DEFAULT 'link',  -- link | drive | sheet | doc | slide | other
  tags TEXT[] DEFAULT '{}',
  added_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- -------------------------------------------------------------
-- KUDOS (motivation — gửi lời khen cho team)
-- -------------------------------------------------------------
CREATE TABLE kudos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  to_user   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  emoji TEXT DEFAULT '👏',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_kudos_to ON kudos(to_user, created_at DESC);

-- -------------------------------------------------------------
-- QUOTES (daily motivation pool)
-- -------------------------------------------------------------
CREATE TABLE quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text TEXT NOT NULL,
  author TEXT
);

-- =============================================================
-- ROW LEVEL SECURITY
-- =============================================================
-- All tables have RLS ON with no policies → only service_role key
-- (set as SUPABASE_SERVICE_ROLE_KEY env var on the server) may
-- access them. Anon (publishable) key sees nothing.
-- =============================================================
ALTER TABLE users           ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_info   ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones      ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks           ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_comments   ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications   ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs   ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkins        ENABLE ROW LEVEL SECURITY;
ALTER TABLE decisions       ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetings        ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents       ENABLE ROW LEVEL SECURITY;
ALTER TABLE kudos           ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes          ENABLE ROW LEVEL SECURITY;

-- =============================================================
-- INITIAL SEED — Campaign info + quotes
-- (Users are seeded by `npm run seed` script with hashed passcodes)
-- =============================================================
INSERT INTO campaign_info (id, name, description, start_date, end_date, status)
VALUES (
  1,
  'Mùa Hè Xanh 2026',
  'Chiến dịch tình nguyện vì cộng đồng — Hè 2026',
  '2026-06-01',
  '2026-08-31',
  'active'
)
ON CONFLICT (id) DO UPDATE
  SET name = EXCLUDED.name,
      description = EXCLUDED.description;

INSERT INTO quotes (text, author) VALUES
  ('Hãy là sự thay đổi mà bạn muốn thấy trong thế giới.', 'Mahatma Gandhi'),
  ('Không có gì là không thể với một trái tim sẵn sàng.', 'Theodore Roosevelt'),
  ('Tuổi trẻ không phải là một quãng thời gian — đó là trạng thái của tâm hồn.', 'Samuel Ullman'),
  ('Cách tốt nhất để dự đoán tương lai là tạo ra nó.', 'Peter Drucker'),
  ('Đi một mình thì nhanh, đi cùng nhau thì xa.', 'Tục ngữ Châu Phi'),
  ('Mỗi ngày một bước nhỏ, một năm là một bước dài.', 'Khuyết danh'),
  ('Hành trình ngàn dặm bắt đầu từ một bước chân.', 'Lão Tử'),
  ('Đừng đếm những ngày — hãy làm cho ngày đáng giá.', 'Muhammad Ali'),
  ('Sống là cho đi, đâu chỉ nhận riêng mình.', 'Tố Hữu'),
  ('Một việc tử tế hôm nay, một mùa hè đẹp cả đời.', 'Mùa Hè Xanh'),
  ('Không có công việc nào nhỏ khi bạn làm bằng cả trái tim.', 'Khuyết danh'),
  ('Tình nguyện không phải là làm cho người khác — mà là làm cho chính mình lớn lên.', 'Khuyết danh');
