import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { Task, TaskPriority, TaskService, TaskStatus } from '../task.service';

@Component({
  selector: 'app-task-detail',
  imports: [RouterLink, MatButtonModule, MatMenuModule],
  templateUrl: './task-detail.html',
  styleUrl: './task-detail.scss',
})
export class TaskDetail implements OnInit {
  private readonly tasksApi = inject(TaskService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly task = signal<Task | null>(null);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly busy = signal(false);

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('Nie znaleziono zadania.');
      return;
    }
    this.loading.set(true);
    try {
      this.task.set(await this.tasksApi.getById(id));
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się pobrać zadania.');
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

  async complete(): Promise<void> {
    const current = this.task();
    if (!current || this.busy()) {
      return;
    }
    this.busy.set(true);
    this.error.set('');
    try {
      this.task.set(await this.tasksApi.markDone(current.id));
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się oznaczyć zadania.');
    } finally {
      this.busy.set(false);
    }
  }

  goToEdit(): void {
    const current = this.task();
    if (!current) {
      return;
    }
    void this.router.navigate(['/tasks', current.id, 'edit']);
  }

  async remove(): Promise<void> {
    const current = this.task();
    if (!current || this.busy()) {
      return;
    }
    if (!confirm('Czy na pewno chcesz usunąć to zadanie?')) {
      return;
    }
    this.busy.set(true);
    this.error.set('');
    try {
      await this.tasksApi.remove(current.id);
      await this.router.navigateByUrl('/tasks');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się usunąć zadania.');
      this.busy.set(false);
    }
  }
}
