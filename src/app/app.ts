import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from './features/auth/auth.service';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatButtonModule],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  readonly tabs: { label: string; path: string | null }[] = [
    { label: 'Dashboard', path: '/' },
    { label: 'Cele', path: '/goals' },
    { label: 'Zadania', path: '/tasks' },
    { label: 'Materiały', path: null },
    { label: 'Harmonogram', path: null },
    { label: 'Statystyki', path: null },
    { label: 'Profil', path: null },
  ];

  constructor(
    public auth: AuthService,
    private router: Router,
  ) {}

  async onLogout(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigateByUrl('/login');
  }
}
