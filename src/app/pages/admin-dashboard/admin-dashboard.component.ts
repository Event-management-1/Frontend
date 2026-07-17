import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

interface MockUser {
  name: string;
  email: string;
  phone: string;
  status: 'active' | 'suspended';
}

interface MockApprovalSupplier {
  id: string;
  name: string;
  category: string;
  rate: number;
  status: 'Pending Approval' | 'Approved';
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, SidebarComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  activeUsers = 42;
  registeredSuppliers = 5;
  activeEvents = 12;
  avgSavingsRate = 16.5;

  usersList: MockUser[] = [
    { name: 'Alex Mercer', email: 'alex.mercer@example.com', phone: '+1 (555) 019-2834', status: 'active' },
    { name: 'Jane Miller', email: 'jane.m@example.com', phone: '+1 (555) 012-9988', status: 'active' },
    { name: 'David Beckham', email: 'beckham@example.com', phone: '+1 (555) 013-4412', status: 'active' }
  ];

  pendingSuppliers: MockApprovalSupplier[] = [
    { id: 'pa-1', name: 'Royal Catering Services', category: 'Catering', rate: 85000, status: 'Pending Approval' },
    { id: 'pa-2', name: 'Symphony Brass DJ & Lights', category: 'DJ', rate: 50000, status: 'Pending Approval' }
  ];

  negotiationLogs = [
    { user: 'Alex Mercer', vendor: 'Crystal Palace Ballroom', original: 250000, final: 212500, savings: 37500 },
    { user: 'Jane Miller', vendor: 'Vivid Memories Photography', original: 60000, final: 54000, savings: 6000 }
  ];

  constructor(
    public authService: AuthService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit() {
    const user = this.authService.currentUser();
    if (!user || !user.isAdmin) {
      this.toastService.show('Unauthorized access! Admin privileges required.', 'error');
      this.router.navigate(['/login']);
    }
  }

  approveSupplier(id: string) {
    const sup = this.pendingSuppliers.find(s => s.id === id);
    if (sup) {
      sup.status = 'Approved';
      this.toastService.show(`Approved vendor application for "${sup.name}"!`, 'success');
      
      // Delay removal from pending view
      setTimeout(() => {
        this.pendingSuppliers = this.pendingSuppliers.filter(s => s.id !== id);
        this.registeredSuppliers++;
      }, 800);
    }
  }

  suspendUser(email: string) {
    const user = this.usersList.find(u => u.email === email);
    if (user) {
      user.status = user.status === 'active' ? 'suspended' : 'active';
      const action = user.status === 'active' ? 'activated' : 'suspended';
      this.toastService.show(`User "${user.name}" has been ${action}.`, 'warning');
    }
  }
}
