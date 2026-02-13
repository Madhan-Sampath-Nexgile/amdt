import { Component, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BackendApiService } from '../../../core/services/backend-api.service';

@Component({
  selector: 'app-two-factor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
  templateUrl: './two-factor.component.html',
  styleUrls: ['./two-factor.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TwoFactorComponent {
  twoFactorForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  userEmail = '';
  pendingAuthId = '';
  resendCooldown = 0;
  private cooldownInterval: any;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private backendApi: BackendApiService
  ) {
    // Get user email from navigation state or localStorage
    const navigation = this.router.getCurrentNavigation();
    this.userEmail = navigation?.extras?.state?.['email'] || localStorage.getItem('pendingAuthEmail') || '';
    this.pendingAuthId = navigation?.extras?.state?.['pendingAuthId'] || localStorage.getItem('pendingAuthId') || '';

    // If no pending auth state is found, redirect back to login
    if (!this.userEmail || !this.pendingAuthId) {
      this.router.navigate(['/auth/login']);
    }

    this.twoFactorForm = this.fb.group({
      code1: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
      code2: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
      code3: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
      code4: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
      code5: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
      code6: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
    });
  }

  ngOnDestroy(): void {
    if (this.cooldownInterval) {
      clearInterval(this.cooldownInterval);
    }
  }

  onCodeInput(event: any, index: number): void {
    const input = event.target;
    const value = input.value;

    // Only allow single digit
    if (value.length > 1) {
      input.value = value.slice(0, 1);
      this.twoFactorForm.get(`code${index}`)?.setValue(input.value);
    }

    // Auto-focus next input
    if (value && index < 6) {
      const nextInput = document.getElementById(`code${index + 1}`);
      nextInput?.focus();
    }
  }

  onCodeKeyDown(event: KeyboardEvent, index: number): void {
    // Handle backspace to move to previous input
    if (event.key === 'Backspace') {
      const input = event.target as HTMLInputElement;
      if (!input.value && index > 1) {
        const prevInput = document.getElementById(`code${index - 1}`) as HTMLInputElement;
        prevInput?.focus();
      }
    }
  }

  onCodePaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pastedData = event.clipboardData?.getData('text');

    if (pastedData && /^\d{6}$/.test(pastedData)) {
      for (let i = 0; i < 6; i++) {
        this.twoFactorForm.get(`code${i + 1}`)?.setValue(pastedData[i]);
      }
      // Focus the last input
      const lastInput = document.getElementById('code6');
      lastInput?.focus();
    }
  }

  getVerificationCode(): string {
    return Object.keys(this.twoFactorForm.value)
      .sort()
      .map(key => this.twoFactorForm.value[key])
      .join('');
  }

  async onVerify(): Promise<void> {
    if (this.twoFactorForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';
      this.cdr.markForCheck();

      const code = this.getVerificationCode();
      console.log('Verifying 2FA code:', code);

      try {
        const response = await firstValueFrom(
          this.backendApi.verifyTwoFactor({
            pendingAuthId: this.pendingAuthId,
            code
          })
        );

        console.log('2FA verification successful');
        this.successMessage = 'Verification successful! Redirecting...';

        localStorage.setItem('user', JSON.stringify(response.user));
        localStorage.setItem('sessionToken', response.token);
        localStorage.removeItem('pendingAuthEmail');
        localStorage.removeItem('pendingAuthId');

        this.cdr.markForCheck();
        setTimeout(() => {
          this.router.navigate(['/scenario1-r/onboarding']);
        }, 1000);
      } catch (error: any) {
        console.log('2FA verification failed');
        this.errorMessage = error?.error?.detail || 'Invalid verification code. Please try again.';
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    } else {
      this.errorMessage = 'Please enter all 6 digits.';
      this.cdr.markForCheck();
    }
  }

  onResendCode(): void {
    if (this.resendCooldown > 0) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.markForCheck();

    console.log('Resending 2FA code to:', this.userEmail);

    // Simulate API call
    setTimeout(() => {
      console.log('2FA code resent successfully');
      this.successMessage = 'A new verification code has been sent to your email.';
      this.isLoading = false;

      // Start cooldown timer (60 seconds)
      this.resendCooldown = 60;
      this.cooldownInterval = setInterval(() => {
        this.resendCooldown--;
        this.cdr.markForCheck();
        if (this.resendCooldown === 0) {
          clearInterval(this.cooldownInterval);
        }
      }, 1000);

      this.cdr.markForCheck();

      // Clear success message after 5 seconds
      setTimeout(() => {
        this.successMessage = '';
        this.cdr.markForCheck();
      }, 5000);
    }, 1500);
  }

  onBackToLogin(): void {
    // Clear pending auth email
    localStorage.removeItem('pendingAuthEmail');
    localStorage.removeItem('pendingAuthId');
    this.router.navigate(['/auth/login']);
  }

  getMaskedEmail(): string {
    if (!this.userEmail) return '';
    const [username, domain] = this.userEmail.split('@');
    const maskedUsername = username.charAt(0) + '***' + username.charAt(username.length - 1);
    return `${maskedUsername}@${domain}`;
  }
}
