import { Component } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from './features/auth/auth.service';

@Component({
  imports: [RouterOutlet, RouterLink, MatButtonModule],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  readonly tabs = ['Dashboard', 'Cele', 'Zadania', 'Materiały', 'Harmonogram', 'Statystyki', 'Profil'];

  constructor(
    public auth: AuthService,
    private router: Router,
  ) {}

  async onLogout(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigateByUrl('/login');
  }
}
