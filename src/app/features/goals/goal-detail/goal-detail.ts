import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { Goal, GoalService } from '../goal.service';
import { Task, TaskPriority, TaskService, TaskStatus } from '../../tasks/task.service';

@Component({
  selector: 'app-goal-detail',
  imports: [RouterLink, MatButtonModule, MatMenuModule],
  templateUrl: './goal-detail.html',
  styleUrl: './goal-detail.scss',
})
export class GoalDetail implements OnInit {
  private readonly goalsApi = inject(GoalService);
  private readonly tasksApi = inject(TaskService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly goal = signal<Goal | null>(null);
  readonly tasks = signal<Task[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly busy = signal(false);

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('Nie znaleziono celu.');
      return;
    }
    this.loading.set(true);
    try {
      const [goal, tasks] = await Promise.all([this.goalsApi.getById(id), this.tasksApi.listByGoal(id)]);
      this.goal.set(goal);
      this.tasks.set(tasks);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się pobrać celu.');
    } finally {
      this.loading.set(false);
    }
  }

  statusLabel(): string {
    return this.goal()?.status === 'COMPLETED' ? 'Ukończony' : 'Aktywny';
  }

  taskStatusLabel(status: TaskStatus): string {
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

  addTask(): void {
    const current = this.goal();
    if (!current) {
      return;
    }
    void this.router.navigate(['/tasks/new'], { queryParams: { goalId: current.id } });
  }

  async complete(): Promise<void> {
    const current = this.goal();
    if (!current || this.busy()) {
      return;
    }
    this.busy.set(true);
    this.error.set('');
    try {
      this.goal.set(await this.goalsApi.markCompleted(current.id));
      this.tasks.set(await this.tasksApi.listByGoal(current.id));
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się oznaczyć celu.');
    } finally {
      this.busy.set(false);
    }
  }

  goToEdit(): void {
    const current = this.goal();
    if (!current) {
      return;
    }
    void this.router.navigate(['/goals', current.id, 'edit']);
  }

  async remove(): Promise<void> {
    const current = this.goal();
    if (!current || this.busy()) {
      return;
    }
    if (!confirm('Czy na pewno chcesz usunąć ten cel?')) {
      return;
    }
    this.busy.set(true);
    this.error.set('');
    try {
      await this.goalsApi.remove(current.id);
      await this.router.navigateByUrl('/goals');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się usunąć celu.');
      this.busy.set(false);
    }
  }
}
