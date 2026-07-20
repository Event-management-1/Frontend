import { Routes } from '@angular/router';
import { LandingPageComponent } from './pages/landing-page/landing-page.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { CreateEventComponent } from './pages/create-event/create-event.component';
import { SupplierMarketplaceComponent } from './pages/supplier-marketplace/supplier-marketplace.component';
import { SupplierDetailsComponent } from './pages/supplier-details/supplier-details.component';
import { NegotiationChatComponent } from './pages/negotiation-chat/negotiation-chat.component';
import { FinalQuoteComponent } from './pages/final-quote/final-quote.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { authGuard, guestGuard } from './guards/auth.guard';

export const routes: Routes = [
  // Public Routes (Accessible without login)
  { path: '', component: LandingPageComponent },
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [guestGuard] },

  // Authenticated Protected Routes (Requires login)
  { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
  { path: 'create-event', component: CreateEventComponent, canActivate: [authGuard] },
  { path: 'marketplace', component: SupplierMarketplaceComponent, canActivate: [authGuard] },
  { path: 'supplier-details/:id', component: SupplierDetailsComponent, canActivate: [authGuard] },
  { path: 'chat/:id', component: NegotiationChatComponent, canActivate: [authGuard] },
  { path: 'quote/:id', component: FinalQuoteComponent, canActivate: [authGuard] },
  { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },

  // Admin Protected Route
  { path: 'admin', component: AdminDashboardComponent, canActivate: [authGuard] },

  // 404 Fallback — must be LAST
  { path: '**', component: NotFoundComponent }
];
