import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AuthService } from './auth.service';

type AuthMode = 'login' | 'register' | 'forgot' | 'update';

@Component({
  selector: 'app-auth-page',
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './auth-page.html',
  styleUrl: './auth-page.scss',
})
export class AuthPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);

  protected readonly mode = signal<AuthMode>(this.route.snapshot.data['mode']);
  protected readonly loading = this.auth.loading;
  protected readonly formError = signal('');
  protected readonly info = signal('');

  protected readonly title = computed(() => {
    switch (this.mode()) {
      case 'register':
        return 'Rejestracja';
      case 'forgot':
        return 'Reset hasła';
      case 'update':
        return 'Nowe hasło';
      default:
        return 'Logowanie';
    }
  });

  protected readonly form = this.fb.nonNullable.group({
    fullName: [''],
    email: [''],
    password: [''],
    confirmPassword: [''],
  });

  constructor() {
    const email = [Validators.required, Validators.email];
    const password = [Validators.required, Validators.minLength(6)];
    switch (this.mode()) {
      case 'login':
        this.form.controls.email.setValidators(email);
        this.form.controls.password.setValidators([Validators.required]);
        break;
      case 'register':
        this.form.controls.fullName.setValidators([Validators.required]);
        this.form.controls.email.setValidators(email);
        this.form.controls.password.setValidators(password);
        this.form.controls.confirmPassword.setValidators([Validators.required]);
        break;
      case 'forgot':
        this.form.controls.email.setValidators(email);
        break;
      case 'update':
        this.form.controls.password.setValidators(password);
        this.form.controls.confirmPassword.setValidators([Validators.required]);
        break;
    }
    this.form.controls.email.updateValueAndValidity();
    this.form.controls.password.updateValueAndValidity();
    this.form.controls.fullName.updateValueAndValidity();
    this.form.controls.confirmPassword.updateValueAndValidity();
  }

  protected passwordsMismatch(): boolean {
    const mode = this.mode();
    if (mode !== 'register' && mode !== 'update') {
      return false;
    }
    return (
      this.form.touched &&
      this.form.controls.password.value !== this.form.controls.confirmPassword.value &&
      this.form.controls.confirmPassword.value !== ''
    );
  }

  protected async submit(): Promise<void> {
    this.form.markAllAsTouched();
    this.formError.set('');
    this.info.set('');
    if (this.form.invalid || this.passwordsMismatch()) {
      return;
    }

    const { fullName, email, password } = this.form.getRawValue();
    try {
      switch (this.mode()) {
        case 'login':
          await this.auth.signIn(email, password);
          await this.router.navigateByUrl('/');
          break;
        case 'register': {
          const needsEmail = await this.auth.signUp(fullName, email, password);
          if (needsEmail) {
            this.info.set('Konto zostało utworzone. Sprawdź skrzynkę email, aby potwierdzić rejestrację.');
            return;
          }
          await this.router.navigateByUrl('/');
          break;
        }
        case 'forgot':
          await this.auth.requestPasswordReset(email);
          this.info.set('Jeśli konto istnieje, wysłaliśmy link do resetu hasła.');
          break;
        case 'update':
          await this.auth.updatePassword(password);
          await this.router.navigateByUrl('/');
          break;
      }
    } catch (error) {
      this.formError.set(error instanceof Error ? error.message : 'Operacja nie powiodła się.');
    }
  }
}
