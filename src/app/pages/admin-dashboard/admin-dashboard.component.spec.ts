import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AdminDashboardComponent } from './admin-dashboard.component';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from '../../services/auth.service';

describe('AdminDashboardComponent', () => {
  let component: AdminDashboardComponent;
  let fixture: ComponentFixture<AdminDashboardComponent>;
  let authService: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminDashboardComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminDashboardComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
  });

  it('should create AdminDashboardComponent', () => {
    authService.currentUser.set({
      name: 'Admin',
      email: 'admin@example.com',
      phone: '1234567890',
      address: 'Admin House',
      avatar: '',
      isAdmin: true
    });
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should approve supplier', fakeAsync(() => {
    authService.currentUser.set({
      name: 'Admin',
      email: 'admin@example.com',
      phone: '1234567890',
      address: 'Admin House',
      avatar: '',
      isAdmin: true
    });
    fixture.detectChanges();

    const pendingCount = component.pendingSuppliers.length;
    expect(pendingCount).toBeGreaterThan(0);

    const targetId = component.pendingSuppliers[0].id;
    component.approveSupplier(targetId);

    tick(1000);
    expect(component.pendingSuppliers.find(s => s.id === targetId)).toBeUndefined();
  }));

  it('should suspend and unsuspend a user', () => {
    authService.currentUser.set({
      name: 'Admin',
      email: 'admin@example.com',
      phone: '1234567890',
      address: 'Admin House',
      avatar: '',
      isAdmin: true
    });
    fixture.detectChanges();

    const targetEmail = component.usersList[0].email;
    expect(component.usersList[0].status).toBe('active');

    component.suspendUser(targetEmail);
    expect(component.usersList[0].status).toBe('suspended');

    component.suspendUser(targetEmail);
    expect(component.usersList[0].status).toBe('active');
  });
});
