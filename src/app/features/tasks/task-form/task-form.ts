import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Goal, GoalService } from '../../goals/goal.service';
import { TaskPriority, TaskService, TaskStatus } from '../task.service';

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.scss',
})
export class TaskForm implements OnInit {
  private readonly tasksApi = inject(TaskService);
  private readonly goalsApi = inject(GoalService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly isCreate = !this.route.snapshot.paramMap.has('id');
  readonly taskId = this.route.snapshot.paramMap.get('id');
  readonly presetGoalId = this.route.snapshot.queryParamMap.get('goalId');
  readonly loading = signal(false);
  readonly error = signal('');
  readonly goals = signal<Goal[]>([]);

  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    description: [''],
    goalId: ['', Validators.required],
    priority: ['NORMAL' as TaskPriority, Validators.required],
    status: ['TODO' as TaskStatus, Validators.required],
    deadline: [''],
  });

  async ngOnInit(): Promise<void> {
    this.loading.set(true);
    try {
      this.goals.set(await this.goalsApi.list());
      if (this.isCreate) {
        if (this.presetGoalId) {
          this.form.patchValue({ goalId: this.presetGoalId });
          this.form.controls.goalId.disable();
        }
        return;
      }
      const id = this.taskId;
      if (!id) {
        this.error.set('Nie znaleziono zadania.');
        return;
      }
      const task = await this.tasksApi.getById(id);
      this.form.patchValue({
        title: task.title,
        description: task.description,
        goalId: task.goalId,
        priority: task.priority,
        status: task.status,
        deadline: task.deadline ?? '',
      });
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się wczytać formularza.');
    } finally {
      this.loading.set(false);
    }
  }

  cancelLink(): string | string[] {
    if (this.presetGoalId) {
      return ['/goals', this.presetGoalId];
    }
    if (this.taskId) {
      return ['/tasks', this.taskId];
    }
    return '/tasks';
  }

  async submit(): Promise<void> {
    this.form.markAllAsTouched();
    this.error.set('');
    if (this.form.invalid) {
      return;
    }
    const { title, description, goalId, priority, status, deadline } = this.form.getRawValue();
    const draft = {
      title: title.trim(),
      description: description.trim(),
      goalId,
      priority,
      status,
      deadline: deadline || null,
    };
    this.loading.set(true);
    try {
      if (this.isCreate) {
        const created = await this.tasksApi.create(draft);
        await this.router.navigateByUrl(`/tasks/${created.id}`);
        return;
      }
      const id = this.taskId;
      if (!id) {
        return;
      }
      await this.tasksApi.update(id, draft);
      await this.router.navigateByUrl(`/tasks/${id}`);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się zapisać zadania.');
    } finally {
      this.loading.set(false);
    }
  }
}
