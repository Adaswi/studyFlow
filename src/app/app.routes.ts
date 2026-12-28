import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
import { AuthPage } from './features/auth/auth-page';

@Component({ template: '' })
class EmptyPage {}

export const routes: Routes = [
  { path: 'login', canActivate: [guestGuard], component: AuthPage, data: { mode: 'login' } },
  { path: 'register', canActivate: [guestGuard], component: AuthPage, data: { mode: 'register' } },
  { path: 'forgot-password', canActivate: [guestGuard], component: AuthPage, data: { mode: 'forgot' } },
  { path: 'update-password', component: AuthPage, data: { mode: 'update' } },
  { path: '', pathMatch: 'full', canActivate: [authGuard], component: EmptyPage },
  { path: '**', redirectTo: '' },
];
