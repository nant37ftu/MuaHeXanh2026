export type User = {
  id: string;
  name: string;
  username: string;
  avatar_color: string;
  emoji: string | null;
  role: string;
};

export type TaskStatus = 'todo' | 'doing' | 'review' | 'done';
export type TaskPriority = 'p0' | 'p1' | 'p2' | 'p3';

export type Task = {
  id: string;
  milestone_id: string | null;
  parent_task_id: string | null;
  title: string;
  description: string | null;
  assignee_id: string | null;
  created_by: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  completed_at: string | null;
  tags: string[];
  position: number;
  created_at: string;
  updated_at: string;
};

export type TaskWithAssignee = Task & {
  assignee: Pick<User, 'id' | 'name' | 'avatar_color' | 'emoji'> | null;
  creator: Pick<User, 'id' | 'name' | 'avatar_color' | 'emoji'> | null;
};

export type Milestone = {
  id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  status: 'pending' | 'in_progress' | 'completed';
  weight: number;
  position: number;
  created_at: string;
};

export type Decision = {
  id: string;
  title: string;
  context: string | null;
  outcome: string;
  decided_by: string | null;
  decided_at: string;
  tags: string[];
  created_at: string;
};

export type Meeting = {
  id: string;
  title: string;
  held_at: string;
  attendees: string[];
  agenda: string | null;
  notes: string | null;
  action_items: string | null;
  created_by: string | null;
  created_at: string;
};

export type DocumentItem = {
  id: string;
  title: string;
  url: string;
  description: string | null;
  doc_type: string;
  tags: string[];
  added_by: string | null;
  created_at: string;
};

export type Kudos = {
  id: string;
  from_user: string;
  to_user: string;
  message: string;
  emoji: string;
  created_at: string;
};

export type ActivityLog = {
  id: string;
  actor_id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  summary: string | null;
  meta: Record<string, unknown>;
  created_at: string;
};

export type CampaignInfo = {
  id: number;
  name: string;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  status: string;
  goal_metrics: Record<string, unknown>;
};

export type Checkin = {
  id: string;
  user_id: string;
  date: string;
  yesterday: string | null;
  today: string | null;
  blockers: string | null;
  mood: number | null;
  created_at: string;
};
