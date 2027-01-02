import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { Goal, GoalService } from '../../goals/goal.service';
import { Task, TaskPriority, TaskService, TaskStatus } from '../task.service';

@Component({
  selector: 'app-task-list',
  imports: [RouterLink, FormsModule, MatButtonModule, MatMenuModule],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss',
})
export class TaskList implements OnInit {
  private readonly tasksApi = inject(TaskService);
  private readonly goalsApi = inject(GoalService);
  private readonly router = inject(Router);

  readonly tasks = signal<Task[]>([]);
  readonly goals = signal<Goal[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly search = signal('');
  readonly statusFilter = signal<TaskStatus | ''>('');
  readonly priorityFilter = signal<TaskPriority | ''>('');
  readonly goalFilter = signal('');
  readonly busyId = signal<string | null>(null);

  readonly filtered = computed(() => {
    const query = this.search().trim().toLowerCase();
    const status = this.statusFilter();
    const priority = this.priorityFilter();
    const goalId = this.goalFilter();
    return this.tasks().filter((task) => {
      const matchesStatus = !status || task.status === status;
      const matchesPriority = !priority || task.priority === priority;
      const matchesGoal = !goalId || task.goalId === goalId;
      const matchesQuery = !query || task.title.toLowerCase().includes(query);
      return matchesStatus && matchesPriority && matchesGoal && matchesQuery;
    });
  });

  async ngOnInit(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      const [tasks, goals] = await Promise.all([this.tasksApi.list(), this.goalsApi.list()]);
      this.tasks.set(tasks);
      this.goals.set(goals);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się pobrać zadań.');
    } finally {
      this.loading.set(false);
    }
  }

  statusLabel(status: TaskStatus): string {
    if (status === 'DONE') {
      return 'Wykonane';
    }
    if (status === 'IN_PROGRESS') {
      return 'W trakcie';
    }
    return 'Oczekujące';
  }

  priorityLabel(priority: TaskPriority): string {
    if (priority === 'CRITICAL') {
      return 'Krytyczny';
    }
    if (priority === 'HIGH') {
      return 'Wysoki';
    }
    if (priority === 'OPTIONAL') {
      return 'Opcjonalny';
    }
    return 'Standardowy';
  }

  goToEdit(task: Task): void {
    void this.router.navigate(['/tasks', task.id, 'edit']);
  }

  async complete(task: Task): Promise<void> {
    if (this.busyId()) {
      return;
    }
    this.busyId.set(task.id);
    this.error.set('');
    try {
      const updated = await this.tasksApi.markDone(task.id);
      this.tasks.set(this.tasks().map((item) => (item.id === updated.id ? updated : item)));
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się oznaczyć zadania.');
    } finally {
      this.busyId.set(null);
    }
  }

  async remove(task: Task): Promise<void> {
    if (this.busyId()) {
      return;
    }
    if (!confirm('Czy na pewno chcesz usunąć to zadanie?')) {
      return;
    }
    this.busyId.set(task.id);
    this.error.set('');
    try {
      await this.tasksApi.remove(task.id);
      this.tasks.set(this.tasks().filter((item) => item.id !== task.id));
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się usunąć zadania.');
    } finally {
      this.busyId.set(null);
    }
  }
}
