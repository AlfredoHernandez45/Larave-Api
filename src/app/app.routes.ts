import { Routes } from '@angular/router';
import { HomeComponent } from './components/home.component';

export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'login', loadComponent: () => import('./components/login.component').then(m => m.LoginComponent) },
    { path: 'register', loadComponent: () => import('./components/register.component').then(m => m.RegisterComponent) },
    { path: 'admin', loadComponent: () => import('./components/admin.component').then(m => m.AdminComponent) },
];
