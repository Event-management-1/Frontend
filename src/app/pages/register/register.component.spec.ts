import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { RegisterComponent, passwordMatchValidator } from './register.component';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { FormControl, FormGroup } from '@angular/forms';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create RegisterComponent', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle password visibility flags', () => {
    expect(component.showPassword).toBeFalse();
    component.togglePasswordVisibility();
    expect(component.showPassword).toBeTrue();

    expect(component.showConfirmPassword).toBeFalse();
    component.toggleConfirmPasswordVisibility();
    expect(component.showConfirmPassword).toBeTrue();
  });

  it('should validate password matching', () => {
    const group = new FormGroup({
      password: new FormControl('Pass123!'),
      confirmPassword: new FormControl('Different123!')
    }, { validators: passwordMatchValidator });

    expect(group.errors).toEqual({ passwordMismatch: true });

    group.get('confirmPassword')?.setValue('Pass123!');
    expect(group.errors).toBeNull();
  });

  it('should submit form when valid', fakeAsync(() => {
    component.registerForm.setValue({
      fullName: 'Alice Johnson',
      email: 'alice@example.com',
      phone: '9876543210',
      password: 'StrongPassword1!',
      confirmPassword: 'StrongPassword1!'
    });
    expect(component.registerForm.valid).toBeTrue();

    component.onSubmit();
    tick(1500);
  }));
});
