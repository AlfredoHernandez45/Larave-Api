import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    template: `
    <div class="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl border border-gray-100">
        <div>
          <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">Crea tu cuenta</h2>
          <p class="mt-2 text-center text-sm text-gray-600">
            ¿Ya tienes cuenta? <a routerLink="/login" class="font-medium text-indigo-600 hover:text-indigo-500">Inicia sesión aquí</a>
          </p>
        </div>
        
        <form class="mt-8 space-y-6" (submit)="onSubmit()">
          <div class="rounded-md shadow-sm -space-y-px">
            <div>
              <label for="name" class="sr-only">Nombre Completo</label>
              <input id="name" name="name" type="text" required [(ngModel)]="name"
                class="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Nombre completo">
            </div>
            <div>
              <label for="email-address" class="sr-only">Email</label>
              <input id="email-address" name="email" type="email" autocomplete="email" required [(ngModel)]="email"
                class="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Correo electrónico">
            </div>
            <div>
              <label for="password" class="sr-only">Contraseña</label>
              <input id="password" name="password" type="password" required [(ngModel)]="password"
                class="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Contraseña">
            </div>
          </div>

          <div *ngIf="error()" class="text-red-500 text-sm text-center bg-red-50 p-3 rounded-lg border border-red-100 italic">
            {{ error() }}
          </div>

          <div>
            <button type="submit" [disabled]="loading()"
              class="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-all shadow-md">
              {{ loading() ? 'Creando cuenta...' : 'Registrarse' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class RegisterComponent {
    private authService = inject(AuthService);
    private router = inject(Router);

    name = '';
    email = '';
    password = '';
    loading = signal(false);
    error = signal<string | null>(null);

    async onSubmit() {
        this.loading.set(true);
        this.error.set(null);

        const { error } = await this.authService.signUp(this.email, this.password, this.name);

        if (error) {
            this.error.set(error.message);
            this.loading.set(false);
        } else {
            // Supabase sends a confirmation email by default
            alert('Registro exitoso. Revisa tu correo para confirmar tu cuenta.');
            this.router.navigate(['/login']);
        }
    }
}
