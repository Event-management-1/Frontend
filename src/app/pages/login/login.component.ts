import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { LoadingService } from '../../services/loading.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toastService: ToastService,
    private loadingService: LoadingService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  async onSubmit() {
    if (this.loginForm.valid) {
      this.loadingService.show();
      const { email, password } = this.loginForm.value;

      // Simulate network request delay
      setTimeout(async () => {
        const success = await this.authService.login(email, password);
        this.loadingService.hide();

        if (success) {
          const user = this.authService.currentUser();
          this.toastService.show(`Welcome back, ${user?.name}!`, 'success');
          
          if (user?.isAdmin) {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/dashboard']);
          }
        } else {
          this.toastService.show('Invalid email or password.', 'error');
        }
      }, 1000);
    } else {
      this.toastService.show('Please fill in the form fields correctly.', 'warning');
    }
  }

  onForgotPassword() {
    this.toastService.show('Password reset link has been simulated. Check your email console!', 'info');
  }
}
