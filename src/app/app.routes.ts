import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
import { AuthPage } from './features/auth/auth-page';
import { GoalList } from './features/goals/goal-list/goal-list';
import { GoalDetail } from './features/goals/goal-detail/goal-detail';
import { GoalForm } from './features/goals/goal-form/goal-form';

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
  { path: '', pathMatch: 'full', canActivate: [authGuard], component: EmptyPage },
  { path: '**', redirectTo: '' },
];
