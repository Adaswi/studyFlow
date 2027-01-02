import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
import { AuthPage } from './features/auth/auth-page';
import { GoalList } from './features/goals/goal-list/goal-list';
import { GoalDetail } from './features/goals/goal-detail/goal-detail';
import { GoalForm } from './features/goals/goal-form/goal-form';
import { TaskList } from './features/tasks/task-list/task-list';
import { TaskDetail } from './features/tasks/task-detail/task-detail';
import { TaskForm } from './features/tasks/task-form/task-form';

@Component({ template: '' })
class EmptyPage {}

export const routes: Routes = [
  { path: 'login', canActivate: [guestGuard], component: AuthPage, data: { mode: 'login' } },
  { path: 'register', canActivate: [guestGuard], component: AuthPage, data: { mode: 'register' } },
  { path: 'forgot-password', canActivate: [guestGuard], component: AuthPage, data: { mode: 'forgot' } },
  { path: 'update-password', component: AuthPage, data: { mode: 'update' } },
  {
    path: 'goals',
    canActivate: [authGuard],
    children: [
      { path: '', component: GoalList },
      { path: 'new', component: GoalForm },
      { path: ':id', component: GoalDetail },
      { path: ':id/edit', component: GoalForm },
    ],
  },
  {
    path: 'tasks',
    canActivate: [authGuard],
    children: [
      { path: '', component: TaskList },
      { path: 'new', component: TaskForm },
      { path: ':id', component: TaskDetail },
      { path: ':id/edit', component: TaskForm },
    ],
  },
  { path: '', pathMatch: 'full', canActivate: [authGuard], component: EmptyPage },
  { path: '**', redirectTo: '' },
];
