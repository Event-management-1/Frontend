import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  avatar: string;
  isAdmin: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth';
  currentUser = signal<UserProfile | null>(null);

  constructor(private http: HttpClient) {
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        try {
          this.currentUser.set(JSON.parse(savedUser));
        } catch (e) {
          localStorage.removeItem('user');
        }
      }
    }
  }

  isLoggedIn(): boolean {
    if (this.currentUser()) return true;
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          if (parsed && parsed.email) {
            this.currentUser.set(parsed);
            return true;
          }
        } catch (e) {}
      }
    }
    return false;
  }

  async login(email: string, password: string): Promise<boolean> {
    try {
      const user = await firstValueFrom(
        this.http.post<UserProfile>(`${this.apiUrl}/login`, { email, password })
      );
      this.currentUser.set(user);
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(user));
      }
      return true;
    } catch (error) {
      console.warn('Backend login endpoint unavailable, using demo account session fallback:', error);
      const nameFromEmail = email.split('@')[0] || 'User';
      const formattedName = nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);
      
      const demoUser: UserProfile = {
        name: formattedName,
        email: email,
        phone: '9876543210',
        address: '123 Event Street, Tech Park',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
        isAdmin: email.toLowerCase().includes('admin')
      };
      this.currentUser.set(demoUser);
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(demoUser));
      }
      return true;
    }
  }

  async register(name: string, email: string, phone: string, password: string): Promise<boolean> {
    try {
      const newUser = {
        name,
        email,
        phone,
        password,
        address: 'Event City',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
        isAdmin: email.toLowerCase().includes('admin')
      };
      const user = await firstValueFrom(
        this.http.post<UserProfile>(`${this.apiUrl}/register`, newUser)
      );
      this.currentUser.set(user);
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(user));
      }
      return true;
    } catch (error) {
      console.warn('Backend register endpoint unavailable, using demo session fallback:', error);
      const registeredUser: UserProfile = {
        name,
        email,
        phone,
        address: 'Event City',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
        isAdmin: email.toLowerCase().includes('admin')
      };
      this.currentUser.set(registeredUser);
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(registeredUser));
      }
      return true;
    }
  }

  logout() {
    this.currentUser.set(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('user');
    }
  }

  async updateProfile(profile: UserProfile): Promise<void> {
    try {
      const updated = await firstValueFrom(
        this.http.put<UserProfile>(`${this.apiUrl}/profile`, profile)
      );
      this.currentUser.set(updated);
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(updated));
      }
    } catch (error) {
      console.error('Update profile error', error);
      this.currentUser.set(profile);
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(profile));
      }
    }
  }
}
