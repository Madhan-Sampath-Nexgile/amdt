import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  role: string;
  employeeId: string;
  joinDate: string;
  avatar: string;
  bio: string;
  location: string;
  timezone: string;
  language: string;
  isOnline?: boolean;
  permissions: {
    versionControl: boolean;
    backupManagement: boolean;
    compliance: boolean;
    documentation: boolean;
    operationalIntelligence: boolean;
    predictiveMaintenance: boolean;
    otSecurity: boolean;
    deviceManagement: boolean;
    analytics: boolean;
    reports: boolean;
    settings: boolean;
  };
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
    weeklyDigest: boolean;
    securityAlerts: boolean;
    backupAlerts: boolean;
    complianceAlerts: boolean;
  };
  preferences: {
    theme: string;
    dashboard: string;
    defaultView: string;
    timezone: string;
    language: string;
  };
  activity: {
    lastLogin: string;
    loginCount: number;
    devicesManaged: number;
    backupsPerformed: number;
    complianceChecks: number;
    securityScans: number;
  };
  skills: string[];
  certifications: Array<{
    name: string;
    issuer: string;
    date: string;
    expiry?: string;
  }>;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private userProfileSubject = new BehaviorSubject<UserProfile | null>(null);
  public userProfile$ = this.userProfileSubject.asObservable();

  constructor(private http: HttpClient) {
    // Load user profile from JSON file and localStorage
    this.initializeUserProfile();
  }

  private initializeUserProfile(): void {
    // First check if we have data in localStorage
    const savedProfile = localStorage.getItem('userProfile');

    if (savedProfile) {
      try {
        const profile = JSON.parse(savedProfile);
        this.userProfileSubject.next(profile);
      } catch (error) {
        console.error('Error loading user profile from localStorage:', error);
        this.loadFromJSON();
      }
    } else {
      // Load from JSON file
      this.loadFromJSON();
    }
  }

  private loadFromJSON(): void {
    this.http.get<UserProfile>('/assets/data/user-profile-data.json').subscribe({
      next: (profile) => {
        this.userProfileSubject.next(profile);
        // Save to localStorage
        this.saveUserProfile(profile);
      },
      error: (error) => {
        console.error('Error loading user profile from JSON:', error);
      }
    });
  }

  getCurrentUser(): UserProfile | null {
    return this.userProfileSubject.value;
  }

  updateUserProfile(updatedProfile: Partial<UserProfile>): void {
    const currentProfile = this.userProfileSubject.value;
    if (!currentProfile) return;

    const newProfile = { ...currentProfile, ...updatedProfile };

    // Update the subject
    this.userProfileSubject.next(newProfile);

    // Save to localStorage
    this.saveUserProfile(newProfile);
  }

  updateUserPreferences(preferences: Partial<UserProfile['preferences']>): void {
    const currentProfile = this.userProfileSubject.value;
    if (!currentProfile) return;

    const updatedProfile = {
      ...currentProfile,
      preferences: { ...currentProfile.preferences, ...preferences }
    };

    this.userProfileSubject.next(updatedProfile);
    this.saveUserProfile(updatedProfile);
  }

  updateUserNotifications(notifications: Partial<UserProfile['notifications']>): void {
    const currentProfile = this.userProfileSubject.value;
    if (!currentProfile) return;

    const updatedProfile = {
      ...currentProfile,
      notifications: { ...currentProfile.notifications, ...notifications }
    };

    this.userProfileSubject.next(updatedProfile);
    this.saveUserProfile(updatedProfile);
  }

  private saveUserProfile(profile: UserProfile): void {
    try {
      localStorage.setItem('userProfile', JSON.stringify(profile));
    } catch (error) {
      console.error('Error saving user profile:', error);
    }
  }

  // Helper methods for navbar
  getUserDisplayName(): string {
    const profile = this.userProfileSubject.value;
    if (!profile) return 'User';
    return `${profile.firstName} ${profile.lastName}`;
  }

  getUserRole(): string {
    const profile = this.userProfileSubject.value;
    return profile?.role || 'User';
  }

  hasPermission(permission: keyof UserProfile['permissions']): boolean {
    const profile = this.userProfileSubject.value;
    return profile?.permissions[permission] || false;
  }
}
