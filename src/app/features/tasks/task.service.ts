import { Injectable, inject } from '@angular/core';
import { supabase } from '../../core/supabase.client';
import { GoalService } from '../goals/goal.service';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'CRITICAL' | 'HIGH' | 'NORMAL' | 'OPTIONAL';

export interface Task {
  id: string;
  userId: string;
  goalId: string;
  goalTitle: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  deadline: string | null;
  createdAt: string;
}

export interface TaskDraft {
  goalId: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  deadline: string | null;
}

interface TaskRow {
  id: string;
  user_id: string;
  goal_id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  deadline: string | null;
  created_at: string;
  goals?: { title: string } | { title: string }[] | null;
}

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly goalsApi = inject(GoalService);

  async list(): Promise<Task[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select('*, goals(title)')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => this.map(row as TaskRow));
  }

  async listByGoal(goalId: string): Promise<Task[]> {
    const { data, error } = await supabase
      .from('tasks')
      .select('*, goals(title)')
      .eq('goal_id', goalId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => this.map(row as TaskRow));
  }

  async getById(id: string): Promise<Task> {
    const { data, error } = await supabase.from('tasks').select('*, goals(title)').eq('id', id).maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) throw new Error('Nie znaleziono zadania.');
    return this.map(data as TaskRow);
  }

  async create(draft: TaskDraft): Promise<Task> {
    const { data, error } = await supabase
      .from('tasks')
      .insert({
        goal_id: draft.goalId,
        title: draft.title,
        description: draft.description,
        priority: draft.priority,
        status: draft.status,
        deadline: draft.deadline,
      })
      .select('*, goals(title)')
      .single();
    if (error) throw new Error(error.message);
    await this.goalsApi.recalculateProgress(draft.goalId);
    return this.map(data as TaskRow);
  }

  async update(id: string, draft: TaskDraft): Promise<Task> {
    const current = await this.getById(id);
    const { data, error } = await supabase
      .from('tasks')
      .update({
        goal_id: draft.goalId,
        title: draft.title,
        description: draft.description,
        priority: draft.priority,
        status: draft.status,
        deadline: draft.deadline,
      })
      .eq('id', id)
      .select('*, goals(title)')
      .single();
    if (error) throw new Error(error.message);
    await this.goalsApi.recalculateProgress(draft.goalId);
    if (current.goalId !== draft.goalId) {
      await this.goalsApi.recalculateProgress(current.goalId);
    }
    return this.map(data as TaskRow);
  }

  async remove(id: string): Promise<void> {
    const current = await this.getById(id);
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) throw new Error(error.message);
    await this.goalsApi.recalculateProgress(current.goalId);
  }

  async markDone(id: string): Promise<Task> {
    const current = await this.getById(id);
    const { data, error } = await supabase
      .from('tasks')
      .update({ status: 'DONE' })
      .eq('id', id)
      .select('*, goals(title)')
      .single();
    if (error) throw new Error(error.message);
    await this.goalsApi.recalculateProgress(current.goalId);
    return this.map(data as TaskRow);
  }

  private map(row: TaskRow): Task {
    const related = Array.isArray(row.goals) ? row.goals[0] : row.goals;
    return {
      id: row.id,
      userId: row.user_id,
      goalId: row.goal_id,
      goalTitle: related?.title ?? '',
      title: row.title,
      description: row.description ?? '',
      priority: row.priority,
      status: row.status,
      deadline: row.deadline,
      createdAt: row.created_at,
    };
  }
}
