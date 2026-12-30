import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { GoalService } from '../goal.service';

@Component({
  selector: 'app-goal-form',
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './goal-form.html',
  styleUrl: './goal-form.scss',
})
export class GoalForm implements OnInit {
  private readonly goalsApi = inject(GoalService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly isCreate = !this.route.snapshot.paramMap.has('id');
  readonly goalId = this.route.snapshot.paramMap.get('id');
  readonly loading = signal(false);
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    description: [''],
    deadline: [''],
  });

  async ngOnInit(): Promise<void> {
    if (this.isCreate) {
      return;
    }
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('Nie znaleziono celu.');
      return;
    }
    this.loading.set(true);
    try {
      const goal = await this.goalsApi.getById(id);
      this.form.patchValue({
        title: goal.title,
        description: goal.description,
        deadline: goal.deadline ?? '',
      });
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się pobrać celu.');
    } finally {
      this.loading.set(false);
    }
  }

  async submit(): Promise<void> {
    this.form.markAllAsTouched();
    this.error.set('');
    if (this.form.invalid) {
      return;
    }
    const { title, description, deadline } = this.form.getRawValue();
    const draft = {
      title: title.trim(),
      description: description.trim(),
      deadline: deadline || null,
    };
    this.loading.set(true);
    try {
      if (this.isCreate) {
        const created = await this.goalsApi.create(draft);
        await this.router.navigateByUrl(`/goals/${created.id}`);
        return;
      }
      const id = this.route.snapshot.paramMap.get('id');
      if (!id) {
        return;
      }
      await this.goalsApi.update(id, draft);
      await this.router.navigateByUrl(`/goals/${id}`);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się zapisać celu.');
    } finally {
      this.loading.set(false);
    }
  }
}
