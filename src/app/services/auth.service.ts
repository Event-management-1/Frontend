import { Injectable, signal } from '@angular/core';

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
  currentUser = signal<UserProfile | null>(null);

  constructor() {
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        this.currentUser.set(JSON.parse(savedUser));
      } else {
        const defaultUser: UserProfile = {
          name: 'Alex Mercer',
          email: 'alex.mercer@example.com',
          phone: '+1 (555) 019-2834',
          address: '742 Evergreen Terrace, Springfield',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
          isAdmin: false
        };
        this.currentUser.set(defaultUser);
        localStorage.setItem('user', JSON.stringify(defaultUser));
      }
    }
  }

  login(email: string, password: string): boolean {
    if (email === 'admin@negotiator.com') {
      const adminUser: UserProfile = {
        name: 'Admin Supervisor',
        email: 'admin@negotiator.com',
        phone: '+1 (555) 999-0000',
        address: 'HQ Administrative Block, Sector 4',
        avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=200',
        isAdmin: true
      };
      this.currentUser.set(adminUser);
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(adminUser));
      }
      return true;
    } else {
      const standardUser: UserProfile = {
        name: email.split('@')[0].toUpperCase(),
        email: email,
        phone: '+1 (555) 012-3456',
        address: '123 Innovation Way, Tech District',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
        isAdmin: false
      };
      this.currentUser.set(standardUser);
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(standardUser));
      }
      return true;
    }
  }

  register(name: string, email: string, phone: string, password: string): boolean {
    const newUser: UserProfile = {
      name,
      email,
      phone,
      address: 'Please set your address',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
      isAdmin: false
    };
    this.currentUser.set(newUser);
    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(newUser));
    }
    return true;
  }

  logout() {
    this.currentUser.set(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('user');
    }
  }

  updateProfile(profile: UserProfile) {
    this.currentUser.set(profile);
    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(profile));
    }
  }
}
