import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  requires2fa: boolean;
  pendingAuthId: string;
  email: string;
}

export interface SocialLoginRequest {
  provider: string;
  email: string;
}

export interface Verify2FARequest {
  pendingAuthId: string;
  code: string;
}

export interface Verify2FAResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    mfaVerified: boolean;
  };
}

export interface ScenarioSubmissionResponse {
  submissionId: string;
  scenarioType: string;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class BackendApiService {
  private readonly apiBaseUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiBaseUrl}/auth/login`, payload);
  }

  socialLogin(payload: SocialLoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiBaseUrl}/auth/social-login`, payload);
  }

  verifyTwoFactor(payload: Verify2FARequest): Observable<Verify2FAResponse> {
    return this.http.post<Verify2FAResponse>(`${this.apiBaseUrl}/auth/verify-2fa`, payload);
  }

  saveScenarioSubmission(
    scenarioType: 'scenario1-r' | 'scenario2-r' | 'scenario3-r',
    payload: unknown,
    createdBy?: string
  ): Observable<ScenarioSubmissionResponse> {
    const token = localStorage.getItem('sessionToken') || '';
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.post<ScenarioSubmissionResponse>(
      `${this.apiBaseUrl}/scenarios/${scenarioType}/submissions`,
      { payload, createdBy },
      { headers }
    );
  }
}
