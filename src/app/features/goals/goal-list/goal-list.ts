import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { Goal, GoalService, GoalStatus } from '../goal.service';

@Component({
  selector: 'app-goal-list',
  imports: [RouterLink, FormsModule, MatButtonModule, MatMenuModule],
  templateUrl: './goal-list.html',
  styleUrl: './goal-list.scss',
})
export class GoalList implements OnInit {
  private readonly goalsApi = inject(GoalService);
  private readonly router = inject(Router);

  readonly goals = signal<Goal[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly search = signal('');
  readonly statusFilter = signal<GoalStatus | ''>('');
  readonly busyId = signal<string | null>(null);

  readonly filtered = computed(() => {
    const query = this.search().trim().toLowerCase();
    const status = this.statusFilter();
    return this.goals().filter((goal) => {
      const matchesStatus = !status || goal.status === status;
      const matchesQuery = !query || goal.title.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  });

  async ngOnInit(): Promise<void> {
    await this.reload();
  }

  statusLabel(status: GoalStatus): string {
    return status === 'COMPLETED' ? 'Ukończony' : 'Aktywny';
  }

  goToEdit(goal: Goal): void {
    void this.router.navigate(['/goals', goal.id, 'edit']);
  }

  async complete(goal: Goal): Promise<void> {
    if (this.busyId()) {
      return;
    }
    this.busyId.set(goal.id);
    this.error.set('');
    try {
      const updated = await this.goalsApi.markCompleted(goal.id);
      this.goals.set(this.goals().map((item) => (item.id === updated.id ? updated : item)));
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się oznaczyć celu.');
    } finally {
      this.busyId.set(null);
    }
  }

  async remove(goal: Goal): Promise<void> {
    if (this.busyId()) {
      return;
    }
    if (!confirm('Czy na pewno chcesz usunąć ten cel?')) {
      return;
    }
    this.busyId.set(goal.id);
    this.error.set('');
    try {
      await this.goalsApi.remove(goal.id);
      this.goals.set(this.goals().filter((item) => item.id !== goal.id));
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się usunąć celu.');
    } finally {
      this.busyId.set(null);
    }
  }

  private async reload(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    try {
      this.goals.set(await this.goalsApi.list());
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Nie udało się pobrać celów.');
    } finally {
      this.loading.set(false);
    }
  }
}
