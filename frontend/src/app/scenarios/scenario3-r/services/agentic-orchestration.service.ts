import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { firstValueFrom } from 'rxjs';
import {
  AgentId,
  AgentRuntimeState,
  AGENT_DEFINITIONS,
  ChangeRequestInput,
  OrchestrationState,
  OrchestrationPhase,
  ThoughtProcess,
  ToolCall,
  AgentFinding,
  AgentMessage,
  AnalysisReport
} from '../models/agentic.models';
import { BackendApiService } from '../../../core/services/backend-api.service';

@Injectable({
  providedIn: 'root'
})
export class AgenticOrchestrationServiceR3 {
  private orchestrationState = new BehaviorSubject<OrchestrationState | null>(null);
  public orchestrationState$ = this.orchestrationState.asObservable();

  private thoughtStream = new Subject<ThoughtProcess>();
  public thoughtStream$ = this.thoughtStream.asObservable();

  private toolCallStream = new Subject<ToolCall>();
  public toolCallStream$ = this.toolCallStream.asObservable();

  private findingStream = new Subject<AgentFinding>();
  public findingStream$ = this.findingStream.asObservable();

  private messageStream = new Subject<AgentMessage>();
  public messageStream$ = this.messageStream.asObservable();

  private analysisComplete = new Subject<AnalysisReport>();
  public analysisComplete$ = this.analysisComplete.asObservable();

  private workflowId: string | null = null;
  private stepTimer: ReturnType<typeof setInterval> | null = null;
  private isRunning = false;

  constructor(private backendApi: BackendApiService) {}

  async startAnalysis(changeRequest: ChangeRequestInput): Promise<string> {
    if (this.isRunning) {
      throw new Error('Analysis already in progress');
    }

    const currentUser = JSON.parse(localStorage.getItem('user') || '{}') as { email?: string };
    const created = await firstValueFrom(
      this.backendApi.createScenario3Workflow(changeRequest, currentUser?.email)
    );

    this.workflowId = created.workflowId;
    this.isRunning = true;

    const orchestration = await firstValueFrom(this.backendApi.getScenario3Orchestration(this.workflowId));
    this.hydrateFromBackend(orchestration);
    this.startStepping();

    return this.workflowId;
  }

  stopAnalysis(): void {
    this.isRunning = false;
    if (this.stepTimer) {
      clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  getState(): OrchestrationState | null {
    return this.orchestrationState.value;
  }

  getReport(): AnalysisReport | null {
    const state = this.orchestrationState.value;
    return state?.finalReport || null;
  }

  private startStepping(): void {
    if (!this.workflowId) {
      return;
    }

    if (this.stepTimer) {
      clearInterval(this.stepTimer);
      this.stepTimer = null;
    }

    this.stepTimer = setInterval(async () => {
      if (!this.workflowId || !this.isRunning) {
        return;
      }

      try {
        const step = await firstValueFrom(this.backendApi.stepScenario3Orchestration(this.workflowId));

        const thought = step['thought'] as ThoughtProcess | undefined;
        if (thought) {
          this.thoughtStream.next(this.normalizeThought(thought));
        }

        const toolCall = step['toolCall'] as ToolCall | undefined;
        if (toolCall) {
          this.toolCallStream.next(this.normalizeToolCall(toolCall));
        }

        const finding = step['finding'] as AgentFinding | undefined;
        if (finding) {
          this.findingStream.next(this.normalizeFinding(finding));
        }

        const message = step['message'] as AgentMessage | undefined;
        if (message) {
          this.messageStream.next(this.normalizeMessage(message));
        }

        const orchestration = await firstValueFrom(this.backendApi.getScenario3Orchestration(this.workflowId));
        this.hydrateFromBackend(orchestration);

        const done = Boolean(step['analysisComplete']);
        if (done) {
          const results = await firstValueFrom(this.backendApi.getScenario3Results(this.workflowId));
          this.hydrateFinalReport(results);
          const report = this.getReport();
          if (report) {
            this.analysisComplete.next(report);
          }
          this.stopAnalysis();
        }
      } catch (error) {
        console.error('Scenario3 orchestration step failed:', error);
        this.stopAnalysis();
      }
    }, 1800);
  }

  private hydrateFromBackend(payload: Record<string, unknown>): void {
    const current = this.orchestrationState.value;

    const workflow = (payload['workflow'] || {}) as Record<string, unknown>;
    const changeRequest = (payload['changeRequest'] || current?.changeRequest || {}) as ChangeRequestInput;
    const phaseArray = (payload['phases'] || []) as Array<Record<string, unknown>>;
    const agentArray = (payload['agents'] || []) as Array<Record<string, unknown>>;
    const findingArray = (payload['findings'] || []) as Array<Record<string, unknown>>;
    const messageArray = (payload['messages'] || []) as Array<Record<string, unknown>>;

    const phases = this.toPhases(phaseArray);
    const agents = this.toAgentsMap(agentArray);

    const currentPhaseId = String(workflow['currentPhase'] || 'initialization');
    const currentPhase = phases.find(p => p.id === currentPhaseId) || phases[0] || this.defaultPhase('initialization');

    const state: OrchestrationState = {
      sessionId: this.workflowId || String(workflow['id'] || `session-${Date.now()}`),
      changeRequest,
      status: this.mapWorkflowStatus(String(workflow['status'] || 'initializing')),
      startTime: this.toDate(String(workflow['createdAt'] || new Date().toISOString())),
      endTime: this.mapWorkflowStatus(String(workflow['status'] || '')) === 'completed' ? this.toDate(String(workflow['updatedAt'] || new Date().toISOString())) : undefined,
      currentPhase,
      phases,
      agents,
      globalFindings: findingArray.map(f => this.normalizeFinding(f as unknown as AgentFinding)),
      messageLog: messageArray.map(m => this.normalizeMessage(m as unknown as AgentMessage)),
      finalReport: current?.finalReport
    };

    this.orchestrationState.next(state);
  }

  private hydrateFinalReport(payload: Record<string, unknown>): void {
    const current = this.orchestrationState.value;
    if (!current) {
      return;
    }

    const finalReport = payload['finalReport'] as AnalysisReport | null;
    if (!finalReport) {
      return;
    }

    const state: OrchestrationState = {
      ...current,
      status: 'completed',
      endTime: new Date(),
      finalReport: this.normalizeReport(finalReport)
    };

    this.orchestrationState.next(state);
  }

  private toPhases(phases: Array<Record<string, unknown>>): OrchestrationPhase[] {
    return phases.map(phase => {
      const id = String(phase['id']);
      return {
        id,
        name: String(phase['name'] || id),
        description: this.phaseDescription(id),
        status: this.mapPhaseStatus(String(phase['status'] || 'pending')),
        activeAgents: this.phaseAgents(id),
        progress: Number(phase['progress'] || 0),
        startTime: undefined,
        endTime: undefined
      };
    });
  }

  private toAgentsMap(agents: Array<Record<string, unknown>>): Map<AgentId, AgentRuntimeState> {
    const map = new Map<AgentId, AgentRuntimeState>();

    Object.keys(AGENT_DEFINITIONS).forEach(key => {
      const agentId = key as AgentId;
      const found = agents.find(a => String(a['agentId']) === agentId) || {};
      map.set(agentId, {
        agentId,
        state: this.mapAgentState(String(found['state'] || 'idle')),
        progress: Number(found['progress'] || 0),
        findings: ((found['findings'] || []) as AgentFinding[]).map(f => this.normalizeFinding(f)),
        messages: ((found['messages'] || []) as AgentMessage[]).map(m => this.normalizeMessage(m))
      });
    });

    return map;
  }

  private normalizeThought(thought: ThoughtProcess): ThoughtProcess {
    return {
      ...thought,
      timestamp: this.toDate(String(thought.timestamp))
    };
  }

  private normalizeToolCall(toolCall: ToolCall): ToolCall {
    return {
      ...toolCall,
      timestamp: this.toDate(String(toolCall.timestamp))
    };
  }

  private normalizeFinding(finding: AgentFinding): AgentFinding {
    return {
      ...finding,
      timestamp: this.toDate(String(finding.timestamp))
    };
  }

  private normalizeMessage(message: AgentMessage): AgentMessage {
    return {
      ...message,
      timestamp: this.toDate(String(message.timestamp))
    };
  }

  private normalizeReport(report: AnalysisReport): AnalysisReport {
    return {
      ...report,
      generatedAt: this.toDate(String(report.generatedAt))
    };
  }

  private mapWorkflowStatus(status: string): OrchestrationState['status'] {
    if (status === 'completed') return 'completed';
    if (status === 'failed') return 'failed';
    if (status === 'initializing') return 'initializing';
    if (status === 'running') return 'analyzing';
    return 'analyzing';
  }

  private mapPhaseStatus(status: string): OrchestrationPhase['status'] {
    if (status === 'active') return 'active';
    if (status === 'completed') return 'completed';
    if (status === 'skipped') return 'skipped';
    return 'pending';
  }

  private mapAgentState(state: string): AgentRuntimeState['state'] {
    switch (state) {
      case 'thinking':
      case 'tool-calling':
      case 'communicating':
      case 'completed':
      case 'error':
        return state;
      default:
        return 'idle';
    }
  }

  private toDate(value: string): Date {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return new Date();
    }
    return parsed;
  }

  private phaseDescription(phaseId: string): string {
    const map: Record<string, string> = {
      initialization: 'Setting up analysis and task distribution',
      discovery: 'Mapping dependencies and identifying vulnerabilities',
      analysis: 'Compliance validation, risk assessment, and performance prediction',
      'advanced-intelligence': 'Digital twin, supply chain, and sustainability analysis',
      planning: 'Generating test plan and deployment strategy',
      synthesis: 'Synthesizing findings and generating recommendations'
    };
    return map[phaseId] || 'Analysis phase';
  }

  private phaseAgents(phaseId: string): AgentId[] {
    const map: Record<string, AgentId[]> = {
      initialization: ['orchestrator'],
      discovery: ['dependency-analyzer', 'security-scanner'],
      analysis: ['compliance-checker', 'risk-assessor', 'performance-predictor'],
      'advanced-intelligence': ['digital-twin-simulator', 'supply-chain-analyzer', 'sustainability-assessor'],
      planning: ['test-generator', 'deployment-planner'],
      synthesis: ['orchestrator']
    };
    return map[phaseId] || ['orchestrator'];
  }

  private defaultPhase(id: string): OrchestrationPhase {
    return {
      id,
      name: id,
      description: this.phaseDescription(id),
      status: 'pending',
      activeAgents: this.phaseAgents(id),
      progress: 0
    };
  }
}
