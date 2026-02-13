import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BackendApiService } from '../../../core/services/backend-api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginComponent {
  loginForm: FormGroup;
  showPassword = false;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private backendApi: BackendApiService
  ) {
    this.loginForm = this.fb.group({
      email: ['admin@nexgile.com', [Validators.required, Validators.email]],
      password: ['password123', [Validators.required, Validators.minLength(6)]],
      rememberMe: [true]
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onInputFocus(fieldName: string): void {
    console.log(`${fieldName} field focused`);
  }

  onInputBlur(fieldName: string): void {
    console.log(`${fieldName} field blurred`);
  }


  async onGoogleLogin(): Promise<void> {
    console.log('Google login initiated');
    this.isLoading = true;
    this.errorMessage = '';
    const email = 'user@gmail.com';

    try {
      const response = await firstValueFrom(
        this.backendApi.socialLogin({ provider: 'google', email })
      );

      localStorage.setItem('pendingAuthEmail', response.email);
      localStorage.setItem('pendingAuthId', response.pendingAuthId);

      this.router.navigate(['/auth/two-factor'], {
        state: { email: response.email, pendingAuthId: response.pendingAuthId }
      });
    } catch (error: any) {
      console.error('Google login failed:', error);
      this.errorMessage = error?.error?.detail || 'Google login failed. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }

  async onSubmit(): Promise<void> {
    console.log('Login form submitted:', this.loginForm.value);
    console.log('Form valid:', this.loginForm.valid);

    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      const { email, password } = this.loginForm.value;

      try {
        const response = await firstValueFrom(
          this.backendApi.login({ email, password })
        );

        localStorage.setItem('pendingAuthEmail', response.email);
        localStorage.setItem('pendingAuthId', response.pendingAuthId);

        this.router.navigate(['/auth/two-factor'], {
          state: { email: response.email, pendingAuthId: response.pendingAuthId }
        });
      } catch (error: any) {
        console.error('Login failed:', error);
        this.errorMessage = error?.error?.detail || 'Invalid email or password. Please try again.';
      } finally {
        this.isLoading = false;
      }
    } else {
      console.log('Form is invalid');
      this.errorMessage = 'Please fill in all required fields correctly.';
    }
  }

}
