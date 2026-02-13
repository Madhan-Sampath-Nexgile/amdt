import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ForgotPasswordComponent {
  forgotPasswordForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  currentStep = 1; // 1: Email, 2: Verification, 3: New Password
  verificationCode = '';
  newPassword = '';
  confirmPassword = '';
  showPassword = false;
  showConfirmPassword = false;

  constructor(
    private fb: FormBuilder,
    private router: Router
  ) {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      verificationCode: ['', [Validators.required, Validators.minLength(6)]],
      newPassword: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    const newPassword = form.get('newPassword');
    const confirmPassword = form.get('confirmPassword');
    
    if (newPassword && confirmPassword && newPassword.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    
    return null;
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onSendResetCode(): void {
    if (this.forgotPasswordForm.get('email')?.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      // Simulate API call
      setTimeout(() => {
        console.log('Reset code sent to:', this.forgotPasswordForm.get('email')?.value);
        this.currentStep = 2;
        this.successMessage = 'Verification code sent to your email address.';
        this.isLoading = false;
      }, 1500);
    } else {
      this.errorMessage = 'Please enter a valid email address.';
    }
  }

  onVerifyCode(): void {
    if (this.forgotPasswordForm.get('verificationCode')?.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      // Simulate API call
      setTimeout(() => {
        console.log('Verification code verified:', this.forgotPasswordForm.get('verificationCode')?.value);
        this.currentStep = 3;
        this.successMessage = 'Code verified successfully. Please set your new password.';
        this.isLoading = false;
      }, 1000);
    } else {
      this.errorMessage = 'Please enter a valid 6-digit verification code.';
    }
  }

  onResetPassword(): void {
    if (this.forgotPasswordForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      // Simulate API call
      setTimeout(() => {
        console.log('Password reset successful');
        this.successMessage = 'Password reset successfully! Redirecting to login...';
        
        // Redirect to login after success
        setTimeout(() => {
          this.router.navigate(['/auth/login']);
        }, 2000);
        
        this.isLoading = false;
      }, 1500);
    } else {
      this.errorMessage = 'Please fill in all fields correctly.';
    }
  }

  onResendCode(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Simulate API call
    setTimeout(() => {
      console.log('Resending verification code');
      this.successMessage = 'New verification code sent to your email.';
      this.isLoading = false;
    }, 1000);
  }

  onBackToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  getStepTitle(): string {
    switch (this.currentStep) {
      case 1: return 'Reset Password';
      case 2: return 'Verify Code';
      case 3: return 'New Password';
      default: return 'Reset Password';
    }
  }

  getStepDescription(): string {
    switch (this.currentStep) {
      case 1: return 'Enter your email address to receive a verification code';
      case 2: return 'Enter the 6-digit code sent to your email';
      case 3: return 'Create a new secure password for your account';
      default: return 'Reset your password';
    }
  }
}
