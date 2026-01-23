import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '@app/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="navbar sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 px-8">
        <div class="flex justify-between items-center h-16">
          <div class="flex items-center">
            <a routerLink="/" class="logo-text">
              ArModel Viewer
            </a>
          </div>
          
          <div class="flex items-center space-x-4">
            <a routerLink="/" routerLinkActive="nav-link-active" [routerLinkActiveOptions]="{exact: true}" class="nav-link">
              Galería
            </a>
            
            <ng-container *ngIf="authService.currentUser(); else authLinks">
              <a routerLink="/admin" routerLinkActive="nav-link-active" class="nav-link">
                Mis Modelos
              </a>
              <button (click)="logout()" class="btn-dark">
                Cerrar Sesión
              </button>
            </ng-container>
            
            <ng-template #authLinks>
              <a routerLink="/login" class="nav-link">
                Login
              </a>
              <a routerLink="/register" class="btn-primary">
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
  public authService = inject(AuthService);

  async logout() {
    await this.authService.signOut();
  }
}
