import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [RouterLink, RouterLinkActive, CommonModule],
    template: `
    <nav class="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <a routerLink="/" class="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              ArModel Viewer
            </a>
          </div>
          
          <div class="flex items-center space-x-4">
            <a routerLink="/" routerLinkActive="text-indigo-600" [routerLinkActiveOptions]="{exact: true}" class="text-gray-600 hover:text-indigo-600 px-3 py-2 font-medium transition-colors">
              Galería
            </a>
            
            <ng-container *ngIf="authService.currentUser(); else authLinks">
              <a routerLink="/admin" routerLinkActive="text-indigo-600" class="text-gray-600 hover:text-indigo-600 px-3 py-2 font-medium transition-colors">
                Mis Modelos
              </a>
              <button (click)="logout()" class="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-all shadow-sm font-medium">
                Cerrar Sesión
              </button>
            </ng-container>
            
            <ng-template #authLinks>
              <a routerLink="/login" class="text-gray-600 hover:text-indigo-600 px-3 py-2 font-medium transition-colors">
                Login
              </a>
              <a routerLink="/register" class="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-all shadow-md font-medium">
                Registro
              </a>
            </ng-template>
          </div>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
    authService = inject(AuthService);

    async logout() {
        await this.authService.signOut();
    }
}
