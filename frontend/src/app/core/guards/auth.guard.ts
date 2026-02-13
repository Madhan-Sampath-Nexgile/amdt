import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(): boolean {
    // Check if user is authenticated by looking for user data in localStorage
    const user = localStorage.getItem('user');

    if (!user) {
      // User is not authenticated, redirect to login
      this.router.navigate(['/auth/login']);
      return false;
    }

    return true;
  }
}
