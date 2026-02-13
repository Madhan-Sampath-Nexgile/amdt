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

export interface ScenarioWorkflowCreateResponse {
  workflowId: string;
  state: Record<string, unknown>;
}

@Injectable({
  providedIn: 'root'
})
export class BackendApiService {
  private readonly apiBaseUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('sessionToken') || '';
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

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
    return this.http.post<ScenarioSubmissionResponse>(
      `${this.apiBaseUrl}/scenarios/${scenarioType}/submissions`,
      { payload, createdBy },
      { headers: this.getAuthHeaders() }
    );
  }

  getScenario1DemoOptions(): Observable<{ items: unknown[] }> {
    return this.http.get<{ items: unknown[] }>(
      `${this.apiBaseUrl}/scenario1-r/demo-options`,
      { headers: this.getAuthHeaders() }
    );
  }

  createScenario1Workflow(scenarioInput: unknown, createdBy?: string, playbackSpeed = 1): Observable<ScenarioWorkflowCreateResponse> {
    return this.http.post<ScenarioWorkflowCreateResponse>(
      `${this.apiBaseUrl}/scenario1-r/workflows`,
      { scenarioInput, createdBy, playbackSpeed },
      { headers: this.getAuthHeaders() }
    );
  }

  getScenario1Workflow(workflowId: string): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario1-r/workflows/${workflowId}`,
      { headers: this.getAuthHeaders() }
    );
  }

  getScenario1Orchestra(workflowId: string): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario1-r/workflows/${workflowId}/orchestra`,
      { headers: this.getAuthHeaders() }
    );
  }

  getScenario1Execution(workflowId: string): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario1-r/workflows/${workflowId}/execution`,
      { headers: this.getAuthHeaders() }
    );
  }

  completeScenario1Execution(workflowId: string): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario1-r/workflows/${workflowId}/execution/complete`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }

  approveScenario1Workflow(
    workflowId: string,
    approverName: string,
    decision: 'APPROVE' | 'REJECT',
    selectedOptionId?: string,
    comments?: string
  ): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario1-r/workflows/${workflowId}/approval`,
      { approverName, decision, selectedOptionId, comments },
      { headers: this.getAuthHeaders() }
    );
  }

  getScenario1Results(workflowId: string): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario1-r/workflows/${workflowId}/results`,
      { headers: this.getAuthHeaders() }
    );
  }

  sendScenario1CopilotMessage(workflowId: string, message: string): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario1-r/workflows/${workflowId}/copilot/message`,
      { message },
      { headers: this.getAuthHeaders() }
    );
  }

  setScenario1AutonomousMode(workflowId: string, enabled: boolean): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario1-r/workflows/${workflowId}/autonomous-mode`,
      { enabled },
      { headers: this.getAuthHeaders() }
    );
  }

  triggerScenario1SelfHealing(workflowId: string, capabilityId: string): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario1-r/workflows/${workflowId}/self-healing/trigger`,
      { capabilityId },
      { headers: this.getAuthHeaders() }
    );
  }

  getScenario2DemoOptions(): Observable<{ items: unknown[] }> {
    return this.http.get<{ items: unknown[] }>(
      `${this.apiBaseUrl}/scenario2-r/demo-options`,
      { headers: this.getAuthHeaders() }
    );
  }

  createScenario2Workflow(changeRequest: unknown, createdBy?: string): Observable<ScenarioWorkflowCreateResponse> {
    return this.http.post<ScenarioWorkflowCreateResponse>(
      `${this.apiBaseUrl}/scenario2-r/workflows`,
      { changeRequest, createdBy },
      { headers: this.getAuthHeaders() }
    );
  }

  getScenario2Workflow(workflowId: string): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario2-r/workflows/${workflowId}`,
      { headers: this.getAuthHeaders() }
    );
  }

  startScenario2Processing(workflowId: string): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario2-r/workflows/${workflowId}/processing/start`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }

  advanceScenario2Processing(workflowId: string): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario2-r/workflows/${workflowId}/processing/advance`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }

  signScenario2Approval(
    workflowId: string,
    approverName: string,
    password: string,
    mfaCode: string,
    comments?: string
  ): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario2-r/workflows/${workflowId}/approval/sign`,
      { approverName, password, mfaCode, comments },
      { headers: this.getAuthHeaders() }
    );
  }

  getScenario2Results(workflowId: string): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario2-r/workflows/${workflowId}/results`,
      { headers: this.getAuthHeaders() }
    );
  }

  getScenario3DemoOptions(): Observable<{ items: unknown[] }> {
    return this.http.get<{ items: unknown[] }>(
      `${this.apiBaseUrl}/scenario3-r/demo-options`,
      { headers: this.getAuthHeaders() }
    );
  }

  createScenario3Workflow(changeRequest: unknown, createdBy?: string): Observable<ScenarioWorkflowCreateResponse> {
    return this.http.post<ScenarioWorkflowCreateResponse>(
      `${this.apiBaseUrl}/scenario3-r/workflows`,
      { changeRequest, createdBy },
      { headers: this.getAuthHeaders() }
    );
  }

  getScenario3Workflow(workflowId: string): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario3-r/workflows/${workflowId}`,
      { headers: this.getAuthHeaders() }
    );
  }

  getScenario3Orchestration(workflowId: string): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario3-r/workflows/${workflowId}/orchestration`,
      { headers: this.getAuthHeaders() }
    );
  }

  stepScenario3Orchestration(workflowId: string): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario3-r/workflows/${workflowId}/orchestration/step`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }

  completeScenario3Orchestration(workflowId: string): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario3-r/workflows/${workflowId}/complete`,
      {},
      { headers: this.getAuthHeaders() }
    );
  }

  getScenario3Results(workflowId: string): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(
      `${this.apiBaseUrl}/scenario3-r/workflows/${workflowId}/results`,
      { headers: this.getAuthHeaders() }
    );
  }
}
