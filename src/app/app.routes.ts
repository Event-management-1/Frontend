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

export const routes: Routes = [
  // Public Routes
  { path: '', component: LandingPageComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // Authenticated Routes
  { path: 'dashboard', component: DashboardComponent },
  { path: 'create-event', component: CreateEventComponent },
  { path: 'marketplace', component: SupplierMarketplaceComponent },
  { path: 'supplier-details/:id', component: SupplierDetailsComponent },
  { path: 'chat/:id', component: NegotiationChatComponent },
  { path: 'quote/:id', component: FinalQuoteComponent },
  { path: 'profile', component: ProfileComponent },

  // Admin Route
  { path: 'admin', component: AdminDashboardComponent },

  // 404 Fallback — must be LAST
  { path: '**', component: NotFoundComponent }
];
