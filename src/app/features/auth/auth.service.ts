import { Injectable, signal } from '@angular/core';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../../core/supabase.client';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly session = signal<Session | null>(null);
  readonly profile = signal<UserProfile | null>(null);
  readonly loading = signal(false);
  readonly ready = signal(false);

  private readonly initialized = this.restoreSession();

  constructor() {
    supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') {
        return;
      }
      this.session.set(session);
      if (session?.user.id) {
        void this.loadProfile(session.user.id);
      } else {
        this.profile.set(null);
      }
    });
  }

  whenReady(): Promise<void> {
    return this.ready() ? Promise.resolve() : this.initialized;
  }

  displayName(): string {
    return this.profile()?.fullName || this.session()?.user.email || '';
  }

  async signIn(email: string, password: string): Promise<void> {
    this.loading.set(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
    } finally {
      this.loading.set(false);
    }
  }

  async signUp(fullName: string, email: string, password: string): Promise<boolean> {
    this.loading.set(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) throw new Error(error.message);
      return !data.session;
    } finally {
      this.loading.set(false);
    }
  }

  async signOut(): Promise<void> {
    this.loading.set(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw new Error(error.message);
      this.session.set(null);
      this.profile.set(null);
    } finally {
      this.loading.set(false);
    }
  }

  async requestPasswordReset(email: string): Promise<void> {
    this.loading.set(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/update-password`,
      });
      if (error) throw new Error(error.message);
    } finally {
      this.loading.set(false);
    }
  }

  async updatePassword(password: string): Promise<void> {
    this.loading.set(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw new Error(error.message);
    } finally {
      this.loading.set(false);
    }
  }

  private async restoreSession(): Promise<void> {
    const { data } = await supabase.auth.getSession();
    this.session.set(data.session);
    if (data.session?.user.id) {
      await this.loadProfile(data.session.user.id);
    }
    this.ready.set(true);
  }

  private async loadProfile(userId: string): Promise<void> {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    this.profile.set(
      data
        ? { id: data.id, email: data.email ?? '', fullName: data.full_name ?? '' }
        : null,
    );
  }
}
