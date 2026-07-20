import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { AuthService, UserProfile } from '../../services/auth.service';
import { EventService } from '../../services/event.service';
import { QuoteService } from '../../services/quote.service';
import { ToastService } from '../../services/toast.service';
import { FinalQuote } from '../../models/quote.model';
import { EventReqs } from '../../models/event.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, SidebarComponent],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  profileForm!: FormGroup;
  savedEvents: EventReqs[] = [];
  savedQuotes: FinalQuote[] = [];

  constructor(
    public authService: AuthService,
    private eventService: EventService,
    private quoteService: QuoteService,
    private toastService: ToastService,
    private fb: FormBuilder,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadUserData();
  }

  loadUserData() {
    const user = this.authService.currentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    // Initialize edit form
    this.profileForm = this.fb.group({
      name: [user.name, Validators.required],
      email: [user.email, [Validators.required, Validators.email]],
      phone: [user.phone, Validators.required],
      address: [user.address, Validators.required]
    });

    // Load related items
    this.savedEvents = this.eventService.getEvents()();
    this.savedQuotes = this.quoteService.getQuotes()();
  }

  async onSubmit() {
    if (this.profileForm.valid && this.authService.currentUser()) {
      const user = this.authService.currentUser() as UserProfile;
      const updated: UserProfile = {
        ...user,
        ...this.profileForm.value
      };
      
      await this.authService.updateProfile(updated);
      this.toastService.show('Profile updated successfully!', 'success');
    }
  }

  async onChangeAvatar() {
    // Mock avatar rotation choice
    const avatars = [
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'
    ];
    
    const currentUser = this.authService.currentUser();
    if (currentUser) {
      const currIdx = avatars.indexOf(currentUser.avatar);
      const nextIdx = (currIdx + 1) % avatars.length;
      currentUser.avatar = avatars[nextIdx];
      await this.authService.updateProfile(currentUser);
      this.toastService.show('Avatar photo updated!', 'success');
    }
  }

  logout() {
    this.authService.logout();
    this.toastService.show('Logged out successfully.', 'info');
    this.router.navigate(['/login']);
  }
}
