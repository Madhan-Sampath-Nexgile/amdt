import { Injectable } from '@angular/core';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import {
  Agent,
  ScenarioInput,
  WorkflowPhase,
  WorkflowPhaseDetail,
  Decision,
  DecisionOption,
  ApprovalRequest,
  RecoveryPlan,
  WorkflowOutput,
  TimelineEvent,
  ScenarioUIState,
  AICopilot,
  AgentCommunication,
  SelfHealingSystem,
  PredictiveInsight,
  AnomalyDetection,
  DigitalTwin,
  KnowledgeBase,
  AutonomousMode
} from '../models/agentic-system.models';
import { BackendApiService } from '../../../core/services/backend-api.service';

@Injectable({
  providedIn: 'root'
})
export class AgenticOrchestrationServiceR1 {
  private workflowId: string | null = null;
  private playbackSpeed = 1;

  private workflowSubject = new BehaviorSubject<any>(null);
  public workflow$ = this.workflowSubject.asObservable();

  private agentsSubject = new BehaviorSubject<Agent[]>([]);
  public agents$ = this.agentsSubject.asObservable();

  private currentPhaseSubject = new BehaviorSubject<WorkflowPhase>('INPUT_CONFIGURATION');
  public currentPhase$ = this.currentPhaseSubject.asObservable();

  private phasesSubject = new BehaviorSubject<WorkflowPhaseDetail[]>([]);
  public phases$ = this.phasesSubject.asObservable();

  private decisionsSubject = new BehaviorSubject<Decision[]>([]);
  public decisions$ = this.decisionsSubject.asObservable();

  private activeDecisionSubject = new BehaviorSubject<Decision | null>(null);
  public activeDecision$ = this.activeDecisionSubject.asObservable();

  private approvalRequestSubject = new BehaviorSubject<ApprovalRequest | null>(null);
  public approvalRequest$ = this.approvalRequestSubject.asObservable();

  private recoveryPlanSubject = new BehaviorSubject<RecoveryPlan | null>(null);
  public recoveryPlan$ = this.recoveryPlanSubject.asObservable();

  private timelineSubject = new BehaviorSubject<TimelineEvent[]>([]);
  public timeline$ = this.timelineSubject.asObservable();

  private outputSubject = new BehaviorSubject<WorkflowOutput | null>(null);
  public output$ = this.outputSubject.asObservable();

  private uiStateSubject = new BehaviorSubject<ScenarioUIState>({
    currentScreen: 'TRIGGER',
    selectedAgent: null,
    selectedDecision: null,
    expandedPanels: [],
    viewMode: 'EXECUTIVE',
    autoAdvance: true,
    showAgentThoughts: true,
    showToolCalls: true,
    showMessages: true,
    playbackSpeed: 1
  });
  public uiState$ = this.uiStateSubject.asObservable();

  private scenarioInputSubject = new BehaviorSubject<ScenarioInput | null>(null);
  public scenarioInput$ = this.scenarioInputSubject.asObservable();

  private copilotSubject = new BehaviorSubject<AICopilot>(this.defaultCopilot());
  public copilot$ = this.copilotSubject.asObservable();

  private communicationsSubject = new BehaviorSubject<AgentCommunication[]>([]);
  public communications$ = this.communicationsSubject.asObservable();

  private selfHealingSubject = new BehaviorSubject<SelfHealingSystem>(this.defaultSelfHealing());
  public selfHealing$ = this.selfHealingSubject.asObservable();

  private predictionsSubject = new BehaviorSubject<PredictiveInsight[]>([]);
  public predictions$ = this.predictionsSubject.asObservable();

  private anomaliesSubject = new BehaviorSubject<AnomalyDetection[]>([]);
  public anomalies$ = this.anomaliesSubject.asObservable();

  private digitalTwinsSubject = new BehaviorSubject<DigitalTwin[]>([]);
  public digitalTwins$ = this.digitalTwinsSubject.asObservable();

  private knowledgeBaseSubject = new BehaviorSubject<KnowledgeBase>(this.defaultKnowledgeBase());
  public knowledgeBase$ = this.knowledgeBaseSubject.asObservable();

  private autonomousModeSubject = new BehaviorSubject<AutonomousMode>(this.defaultAutonomousMode());
  public autonomousMode$ = this.autonomousModeSubject.asObservable();

  constructor(private backendApi: BackendApiService) {}

  initializeEnhancedData(): void {
    if (this.workflowId) {
      void this.refreshAll();
    }
  }

  setPlaybackSpeed(speed: number): void {
    this.playbackSpeed = Math.max(0.1, speed || 1);
    this.updateUIState({ playbackSpeed: this.playbackSpeed });
  }

  startWorkflow(scenarioInput: ScenarioInput): void {
    void this.startWorkflowAsync(scenarioInput);
  }

  stopWorkflow(): void {
    this.updateUIState({ currentScreen: 'TRIGGER' });
  }

  resetWorkflow(): void {
    this.workflowId = null;
    this.workflowSubject.next(null);
    this.scenarioInputSubject.next(null);
    this.currentPhaseSubject.next('INPUT_CONFIGURATION');
    this.phasesSubject.next([]);
    this.agentsSubject.next([]);
    this.decisionsSubject.next([]);
    this.activeDecisionSubject.next(null);
    this.approvalRequestSubject.next(null);
    this.recoveryPlanSubject.next(null);
    this.timelineSubject.next([]);
    this.outputSubject.next(null);
    this.copilotSubject.next(this.defaultCopilot());
    this.communicationsSubject.next([]);
    this.selfHealingSubject.next(this.defaultSelfHealing());
    this.predictionsSubject.next([]);
    this.anomaliesSubject.next([]);
    this.digitalTwinsSubject.next([]);
    this.knowledgeBaseSubject.next(this.defaultKnowledgeBase());
    this.autonomousModeSubject.next(this.defaultAutonomousMode());
    this.updateUIState({ currentScreen: 'TRIGGER', selectedAgent: null, selectedDecision: null });
  }

  approveRecoveryPlan(approverName: string, comments?: string, selectedOptionId?: string): void {
    if (!this.workflowId) {
      return;
    }
    void this.approveAsync(approverName, comments, selectedOptionId);
  }

  rejectRecoveryPlan(approverName: string, reason: string): void {
    if (!this.workflowId) {
      return;
    }
    void this.rejectAsync(approverName, reason);
  }

  updateUIState(partial: Partial<ScenarioUIState>): void {
    const current = this.uiStateSubject.value;
    this.uiStateSubject.next({ ...current, ...partial });
  }

  selectAgent(agentId: string | null): void {
    this.updateUIState({ selectedAgent: agentId });
  }

  navigateToScreen(screen: ScenarioUIState['currentScreen']): void {
    this.updateUIState({ currentScreen: screen });
  }

  getAgent(role: any): Agent | undefined {
    return this.agentsSubject.value.find(a => (a as any).role === role);
  }

  getCurrentPhase(): WorkflowPhase {
    return this.currentPhaseSubject.value;
  }

  isWorkflowRunning(): boolean {
    return Boolean(this.workflowId);
  }

  getDecisionOptions(): DecisionOption[] {
    const decision = this.activeDecisionSubject.value;
    return decision?.options || [];
  }

  sendCopilotMessage(content: string): void {
    if (!this.workflowId) {
      return;
    }
    void this.sendCopilotMessageAsync(content);
  }

  addCopilotSuggestion(_suggestion: any): void {
    // Backend-driven: suggestions are produced by backend endpoints.
  }

  toggleAutonomousMode(enabled: boolean): void {
    if (!this.workflowId) {
      return;
    }
    void this.toggleAutonomousModeAsync(enabled);
  }

  addInterAgentCommunication(communication: AgentCommunication): void {
    const current = this.communicationsSubject.value;
    this.communicationsSubject.next([...current, communication]);
  }

  trackAgentCommunication(_fromRole: any, _toRole: any, _messageType: string, _subject: string, _content: string): void {
    // Backend-driven flow; no local synthetic tracking.
  }

  triggerSelfHealing(capabilityId: string): void {
    if (!this.workflowId) {
      return;
    }
    void this.triggerSelfHealingAsync(capabilityId);
  }

  getCopilot(): AICopilot {
    return this.copilotSubject.value;
  }

  getSelfHealingSystem(): SelfHealingSystem {
    return this.selfHealingSubject.value;
  }

  getDigitalTwins(): DigitalTwin[] {
    return this.digitalTwinsSubject.value;
  }

  getPredictions(): PredictiveInsight[] {
    return this.predictionsSubject.value;
  }

  getAnomalies(): AnomalyDetection[] {
    return this.anomaliesSubject.value;
  }

  getCommunications(): AgentCommunication[] {
    return this.communicationsSubject.value;
  }

  private async startWorkflowAsync(scenarioInput: ScenarioInput): Promise<void> {
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}') as { email?: string };
    const created = await firstValueFrom(
      this.backendApi.createScenario1Workflow(scenarioInput, currentUser?.email, this.playbackSpeed)
    );

    this.workflowId = created.workflowId;
    this.hydrateFromState((created.state || {}) as Record<string, unknown>);

    await this.refreshAll();
  }

  private async approveAsync(approverName: string, comments?: string, selectedOptionId?: string): Promise<void> {
    if (!this.workflowId) {
      return;
    }

    await firstValueFrom(
      this.backendApi.approveScenario1Workflow(
        this.workflowId,
        approverName,
        'APPROVE',
        selectedOptionId,
        comments
      )
    );

    await this.refreshAll();
    this.updateUIState({ currentScreen: 'EXECUTION' });

    await firstValueFrom(this.backendApi.completeScenario1Execution(this.workflowId));
    await this.refreshAll();
    this.updateUIState({ currentScreen: 'RESULTS' });
  }

  private async rejectAsync(approverName: string, reason: string): Promise<void> {
    if (!this.workflowId) {
      return;
    }

    await firstValueFrom(
      this.backendApi.approveScenario1Workflow(
        this.workflowId,
        approverName,
        'REJECT',
        undefined,
        reason
      )
    );

    await this.refreshAll();
    this.updateUIState({ currentScreen: 'APPROVAL' });
  }

  private async sendCopilotMessageAsync(content: string): Promise<void> {
    if (!this.workflowId) {
      return;
    }

    await firstValueFrom(this.backendApi.sendScenario1CopilotMessage(this.workflowId, content));
    await this.refreshAll();
  }

  private async toggleAutonomousModeAsync(enabled: boolean): Promise<void> {
    if (!this.workflowId) {
      return;
    }

    await firstValueFrom(this.backendApi.setScenario1AutonomousMode(this.workflowId, enabled));
    await this.refreshAll();
  }

  private async triggerSelfHealingAsync(capabilityId: string): Promise<void> {
    if (!this.workflowId) {
      return;
    }

    await firstValueFrom(this.backendApi.triggerScenario1SelfHealing(this.workflowId, capabilityId));
    await this.refreshAll();
  }

  private async refreshAll(): Promise<void> {
    if (!this.workflowId) {
      return;
    }

    const workflow = await firstValueFrom(this.backendApi.getScenario1Workflow(this.workflowId));
    this.hydrateFromState(workflow);

    const orchestra = await firstValueFrom(this.backendApi.getScenario1Orchestra(this.workflowId));
    this.hydrateFromPartial(orchestra);

    const execution = await firstValueFrom(this.backendApi.getScenario1Execution(this.workflowId));
    this.hydrateExecution(execution);

    const results = await firstValueFrom(this.backendApi.getScenario1Results(this.workflowId));
    this.hydrateResults(results);
  }

  private hydrateFromState(state: Record<string, unknown>): void {
    const workflow = (state['workflow'] || {}) as Record<string, unknown>;

    this.workflowSubject.next(state['workflow'] || null);
    this.scenarioInputSubject.next((state['scenarioInput'] || null) as ScenarioInput | null);
    this.agentsSubject.next(((state['agents'] || []) as unknown[]) as Agent[]);
    this.phasesSubject.next(((state['phases'] || []) as unknown[]) as WorkflowPhaseDetail[]);

    const decision = (state['decision'] || null) as Decision | null;
    this.activeDecisionSubject.next(decision);
    this.decisionsSubject.next(decision ? [decision] : []);

    this.approvalRequestSubject.next((state['approvalRequest'] || null) as ApprovalRequest | null);
    this.recoveryPlanSubject.next((state['recoveryPlan'] || null) as RecoveryPlan | null);
    this.timelineSubject.next(((state['timeline'] || []) as unknown[]) as TimelineEvent[]);

    const ui = (state['uiState'] || {}) as Record<string, unknown>;
    const screen = (ui['currentScreen'] || 'TRIGGER') as ScenarioUIState['currentScreen'];

    this.updateUIState({
      currentScreen: screen,
      selectedAgent: (ui['selectedAgent'] || null) as string | null,
      selectedDecision: (ui['selectedDecision'] || null) as string | null,
      playbackSpeed: Number(ui['playbackSpeed'] || this.playbackSpeed)
    });

    const phase = String(workflow['currentPhase'] || 'INPUT_CONFIGURATION') as WorkflowPhase;
    this.currentPhaseSubject.next(phase);

    this.copilotSubject.next((state['copilot'] || this.defaultCopilot()) as AICopilot);
    this.communicationsSubject.next(((state['communications'] || []) as unknown[]) as AgentCommunication[]);
    this.selfHealingSubject.next((state['selfHealing'] || this.defaultSelfHealing()) as SelfHealingSystem);
    this.predictionsSubject.next(((state['predictions'] || []) as unknown[]) as PredictiveInsight[]);
    this.anomaliesSubject.next(((state['anomalies'] || []) as unknown[]) as AnomalyDetection[]);
    this.digitalTwinsSubject.next(((state['digitalTwins'] || []) as unknown[]) as DigitalTwin[]);
    this.knowledgeBaseSubject.next((state['knowledgeBase'] || this.defaultKnowledgeBase()) as KnowledgeBase);
    this.autonomousModeSubject.next((state['autonomousMode'] || this.defaultAutonomousMode()) as AutonomousMode);
    this.outputSubject.next((state['output'] || null) as WorkflowOutput | null);
  }

  private hydrateFromPartial(payload: Record<string, unknown>): void {
    if (payload['agents']) {
      this.agentsSubject.next((payload['agents'] as unknown[]) as Agent[]);
    }
    if (payload['phases']) {
      this.phasesSubject.next((payload['phases'] as unknown[]) as WorkflowPhaseDetail[]);
    }
    if (payload['timeline']) {
      this.timelineSubject.next((payload['timeline'] as unknown[]) as TimelineEvent[]);
    }
    if (payload['scenarioInput']) {
      this.scenarioInputSubject.next(payload['scenarioInput'] as ScenarioInput);
    }
    if (payload['copilot']) {
      this.copilotSubject.next(payload['copilot'] as AICopilot);
    }
    if (payload['communications']) {
      this.communicationsSubject.next((payload['communications'] as unknown[]) as AgentCommunication[]);
    }
    if (payload['predictions']) {
      this.predictionsSubject.next((payload['predictions'] as unknown[]) as PredictiveInsight[]);
    }
    if (payload['anomalies']) {
      this.anomaliesSubject.next((payload['anomalies'] as unknown[]) as AnomalyDetection[]);
    }
    if (payload['autonomousMode']) {
      this.autonomousModeSubject.next(payload['autonomousMode'] as AutonomousMode);
    }
    if (payload['selfHealing']) {
      this.selfHealingSubject.next(payload['selfHealing'] as SelfHealingSystem);
    }
    const workflow = (payload['workflow'] || {}) as Record<string, unknown>;
    if (workflow['currentPhase']) {
      this.currentPhaseSubject.next(String(workflow['currentPhase']) as WorkflowPhase);
    }
  }

  private hydrateExecution(payload: Record<string, unknown>): void {
    if (payload['recoveryPlan']) {
      this.recoveryPlanSubject.next(payload['recoveryPlan'] as RecoveryPlan);
    }
    if (payload['timeline']) {
      this.timelineSubject.next((payload['timeline'] as unknown[]) as TimelineEvent[]);
    }
  }

  private hydrateResults(payload: Record<string, unknown>): void {
    if (payload['output']) {
      this.outputSubject.next(payload['output'] as WorkflowOutput);
    }
    if (payload['digitalTwins']) {
      this.digitalTwinsSubject.next((payload['digitalTwins'] as unknown[]) as DigitalTwin[]);
    }
    if (payload['selfHealing']) {
      this.selfHealingSubject.next(payload['selfHealing'] as SelfHealingSystem);
    }
    if (payload['knowledgeBase']) {
      this.knowledgeBaseSubject.next(payload['knowledgeBase'] as KnowledgeBase);
    }
    if (payload['autonomousMode']) {
      this.autonomousModeSubject.next(payload['autonomousMode'] as AutonomousMode);
    }
    if (payload['predictions']) {
      this.predictionsSubject.next((payload['predictions'] as unknown[]) as PredictiveInsight[]);
    }
  }

  private defaultCopilot(): AICopilot {
    return {
      id: 'copilot-001',
      name: 'NEXGILE Intelligence',
      avatar: 'smart_toy',
      status: 'IDLE',
      currentContext: {
        currentScreen: 'TRIGGER',
        activeAgents: [],
        workflowPhase: 'INPUT_CONFIGURATION',
        relevantData: {},
        urgencyLevel: 'NORMAL'
      },
      conversationHistory: [],
      suggestions: [],
      learningEnabled: true,
      proactiveMode: true,
      expertiseAreas: []
    };
  }

  private defaultKnowledgeBase(): KnowledgeBase {
    return {
      id: 'kb-001',
      name: 'Knowledge Base',
      entries: [],
      categories: [],
      tags: [],
      lastUpdated: new Date(),
      totalEntries: 0,
      searchIndex: true
    };
  }

  private defaultAutonomousMode(): AutonomousMode {
    return {
      enabled: false,
      confidenceThreshold: 90,
      maxAutonomousActions: 3,
      allowedActionTypes: [],
      excludedDevices: [],
      requiresPostApproval: true,
      escalationConditions: [],
      history: []
    };
  }

  private defaultSelfHealing(): SelfHealingSystem {
    return {
      id: 'sh-001',
      name: 'Self-Healing',
      status: 'ACTIVE',
      capabilities: [],
      autoRecoveryEnabled: true,
      confidenceThreshold: 85,
      maxAutoActions: 5,
      learningHistory: [],
      activeRemediations: [],
      metrics: {
        totalRemediations: 0,
        successfulRemediations: 0,
        failedRemediations: 0,
        avgRecoveryTime: 0,
        costSaved: 0,
        incidentsAutoResolved: 0,
        mttr: 0,
        falsePositives: 0,
        learningAccuracy: 0
      }
    };
  }
}
