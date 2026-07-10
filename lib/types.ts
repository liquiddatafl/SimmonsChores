export type Frequency = "daily" | "weekly" | "monthly";

export interface Chore {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  category: string | null;
  frequency: Frequency;
  weekday: number | null;
  day_of_month: number | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Completion {
  id: string;
  chore_id: string;
  user_id: string;
  scheduled_date: string;
  completed_at: string;
  chore?: Pick<Chore, "name" | "category"> | null;
}
