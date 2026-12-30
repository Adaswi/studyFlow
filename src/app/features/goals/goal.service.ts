import { Injectable } from '@angular/core';
import { supabase } from '../../core/supabase.client';

export type GoalStatus = 'ACTIVE' | 'COMPLETED';

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description: string;
  deadline: string | null;
  status: GoalStatus;
  progress: number;
  createdAt: string;
}

export interface GoalDraft {
  title: string;
  description: string;
  deadline: string | null;
}

interface GoalRow {
  id: string;
  user_id: string;
  title: string;
  description: string;
  deadline: string | null;
  status: GoalStatus;
  progress: number;
  created_at: string;
}

@Injectable({ providedIn: 'root' })
export class GoalService {
  async list(): Promise<Goal[]> {
    const { data, error } = await supabase.from('goals').select('*').order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => this.map(row as GoalRow));
  }

  async getById(id: string): Promise<Goal> {
    const { data, error } = await supabase.from('goals').select('*').eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) throw new Error('Nie znaleziono celu.');
    return this.map(data as GoalRow);
  }

  async create(draft: GoalDraft): Promise<Goal> {
    const { data, error } = await supabase
      .from('goals')
      .insert({
        title: draft.title,
        description: draft.description,
        deadline: draft.deadline,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return this.map(data as GoalRow);
  }

  async update(id: string, draft: GoalDraft): Promise<Goal> {
    const { data, error } = await supabase
      .from('goals')
      .update({
        title: draft.title,
        description: draft.description,
        deadline: draft.deadline,
      })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return this.map(data as GoalRow);
  }

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('goals').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }

  async markCompleted(id: string): Promise<Goal> {
    const { data, error } = await supabase
      .from('goals')
      .update({ status: 'COMPLETED', progress: 100 })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return this.map(data as GoalRow);
  }

  private map(row: GoalRow): Goal {
    return {
      id: row.id,
      userId: row.user_id,
      title: row.title,
      description: row.description ?? '',
      deadline: row.deadline,
      status: row.status,
      progress: row.progress,
      createdAt: row.created_at,
    };
  }
}
