import { Injectable, signal, inject } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { User } from '@supabase/supabase-js';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private supabaseService = inject(SupabaseService);
    private supabase = this.supabaseService.client;
    currentUser = signal<User | null>(null);

    constructor() {
        this.supabase.auth.getSession().then(({ data: { session } }) => {
            this.currentUser.set(session?.user ?? null);
        });

        this.supabase.auth.onAuthStateChange((_event, session) => {
            this.currentUser.set(session?.user ?? null);
        });
    }

    async signUp(email: string, password: string, name: string) {
        return await this.supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    name: name
                }
            }
        });
    }

    async signIn(email: string, password: string) {
        return await this.supabase.auth.signInWithPassword({
            email,
            password
        });
    }

    async signOut() {
        return await this.supabase.auth.signOut();
    }

    get isAuthenticated() {
        return !!this.currentUser();
    }
}
