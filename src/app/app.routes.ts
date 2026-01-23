import { Routes } from '@angular/router';
import { HomeComponent } from '@app/components/home.component';

export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'login', loadComponent: () => import('@app/components/login.component').then(m => m.LoginComponent) },
    { path: 'register', loadComponent: () => import('@app/components/register.component').then(m => m.RegisterComponent) },
    { path: 'admin', loadComponent: () => import('@app/components/admin.component').then(m => m.AdminComponent) },
];
