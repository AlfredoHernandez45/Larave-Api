import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@app/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="flex items-center justify-center py-12 px-4" style="min-height: calc(100vh - 64px); background-color: #f9fafb;">
      <div class="card" style="max-width: 28rem; width: 100%; padding: 2.5rem;">
        <div class="text-center">
          <h2 style="font-size: 1.875rem; font-weight: 800; margin-bottom: 0.5rem;">Bienvenido de nuevo</h2>
          <p style="font-size: 0.875rem; color: #4b5563;">
            O <a routerLink="/register" class="nav-link" style="display:inline; padding:0; font-weight: 600;">crea una cuenta nueva</a>
          </p>
        </div>
        
        <form style="margin-top: 2rem;" (submit)="onSubmit()">
          <div style="display: flex; flex-direction: column; gap: 1rem;">
            <div>
              <label class="sr-only">Email</label>
              <input name="email" type="email" required [(ngModel)]="email" class="form-input" placeholder="Correo electrónico">
            </div>
            <div>
              <label class="sr-only">Contraseña</label>
              <input name="password" type="password" required [(ngModel)]="password" class="form-input" placeholder="Contraseña">
            </div>
          </div>

          <div *ngIf="error()" style="margin-top: 1rem; color: #ef4444; font-size: 0.875rem; text-align: center; background: #fef2f2; padding: 0.75rem; border-radius: 0.5rem; border: 1px solid #fee2e2; font-style: italic;">
            {{ error() }}
          </div>

          <div style="margin-top: 1.5rem;">
            <button type="submit" [disabled]="loading()" class="btn-primary" style="width: 100%;">
              {{ loading() ? 'Iniciando sesión...' : 'Iniciar Sesión' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class LoginComponent {
  public authService = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  loading = signal(false);
  error = signal<string | null>(null);

  async onSubmit() {
    this.loading.set(true);
    this.error.set(null);

    const { error } = await this.authService.signIn(this.email, this.password);

    if (error) {
      this.error.set('Credenciales inválidas. Por favor intenta de nuevo.');
      this.loading.set(false);
    } else {
      this.router.navigate(['/']);
    }
  }
}
