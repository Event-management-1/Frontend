import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ProfileComponent } from './profile.component';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from '../../services/auth.service';

describe('ProfileComponent', () => {
  let component: ProfileComponent;
  let fixture: ComponentFixture<ProfileComponent>;
  let authService: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
  });

  it('should create ProfileComponent when logged in', () => {
    authService.currentUser.set({
      name: 'John Smith',
      email: 'john.smith@example.com',
      phone: '9876543210',
      address: '123 Main St',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
      isAdmin: false
    });
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should initialize profile form with current user details', () => {
    authService.currentUser.set({
      name: 'John Smith',
      email: 'john.smith@example.com',
      phone: '9876543210',
      address: '123 Main St',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
      isAdmin: false
    });
    fixture.detectChanges();
    expect(component.profileForm).toBeDefined();
    expect(component.profileForm.get('name')?.value).toBe('John Smith');
  });

  it('should change avatar on user request', fakeAsync(() => {
    authService.currentUser.set({
      name: 'John Smith',
      email: 'john.smith@example.com',
      phone: '9876543210',
      address: '123 Main St',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
      isAdmin: false
    });
    fixture.detectChanges();

    const initialAvatar = authService.currentUser()?.avatar;
    component.onChangeAvatar();
    tick();

    expect(authService.currentUser()?.avatar).not.toBe(initialAvatar);
  }));
});
