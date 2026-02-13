import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject, firstValueFrom } from 'rxjs';
import {
  AIAgent,
  AgentMessage,
  AgentCommunication,
  StreamingText,
  ProcessingTimeline,
  ScenarioState,
  ChangeRequest,
  ChangeType,
  RiskLevel,
  RAGQuery,
  KnowledgeNode,
  GeneratedDocument,
  ComplianceCheck,
  RiskAssessment,
  ApprovalWorkflow,
  AuditEntry,
  ESignature,
  AgentCollaboration,
  AutonomousDecision,
  SelfHealingAction,
  DigitalTwinState,
  AnomalyDetection,
  EnhancedResults,
  PredictiveInsight,
  SupplyChainImpact,
  EnvironmentalData
} from '../models/scenario2.models';
import { BackendApiService } from '../../../core/services/backend-api.service';

@Injectable({
  providedIn: 'root'
})
export class Scenario2DataServiceR2 {
  private state$ = new BehaviorSubject<ScenarioState>(this.getInitialState());
  private agents$ = new BehaviorSubject<AIAgent[]>([]);
  private messages$ = new BehaviorSubject<AgentMessage[]>([]);
  private communications$ = new Subject<AgentCommunication>();
  private streamingText$ = new Subject<StreamingText>();
  private timeline$ = new BehaviorSubject<ProcessingTimeline[]>([]);

  private workflowId: string | null = null;
  private stopRequested = false;

  constructor(private backendApi: BackendApiService) {}

  getState(): Observable<ScenarioState> {
    return this.state$.asObservable();
  }

  getAgents(): Observable<AIAgent[]> {
    return this.agents$.asObservable();
  }

  getMessages(): Observable<AgentMessage[]> {
    return this.messages$.asObservable();
  }

  getCommunications(): Observable<AgentCommunication> {
    return this.communications$.asObservable();
  }

  getStreamingText(): Observable<StreamingText> {
    return this.streamingText$.asObservable();
  }

  getTimeline(): Observable<ProcessingTimeline[]> {
    return this.timeline$.asObservable();
  }

  createSampleChangeRequest(): ChangeRequest {
    return {
      id: `CHG-${Date.now()}`,
      title: 'PLC Motor Speed Parameter Optimization',
      equipmentId: 'PLC-LINE-03',
      equipmentName: 'Assembly Line Controller - Siemens S7-1500',
      changeType: ChangeType.PARAMETER_MODIFICATION,
      description: 'Increase motor speed parameter from 1500 RPM to 2200 RPM to optimize production throughput.',
      technicalDetails: 'Update DB100.DBD0 from 1500 to 2200 with validation checks.',
      initiator: 'John Smith',
      department: 'Production Engineering',
      priority: 'high',
      submittedAt: new Date(),
      gxpImpact: true,
      productImpact: 'direct',
      riskInputs: {
        patientSafetyRisk: RiskLevel.MEDIUM,
        productQualityRisk: RiskLevel.MEDIUM,
        dataIntegrityRisk: RiskLevel.LOW,
        regulatoryRisk: RiskLevel.HIGH,
        justification: 'GxP-critical equipment affecting batch production'
      },
      attachments: [],
      status: 'draft'
    };
  }

  async startProcessing(changeRequest: ChangeRequest): Promise<void> {
    this.stopRequested = false;

    if (!this.workflowId) {
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}') as { email?: string };
      const created = await firstValueFrom(
        this.backendApi.createScenario2Workflow(changeRequest, currentUser?.email)
      );
      this.workflowId = created.workflowId;
      await this.refreshState();
    }

    if (!this.workflowId) {
      return;
    }

    await firstValueFrom(this.backendApi.startScenario2Processing(this.workflowId));
    await this.refreshState();

    for (let i = 0; i < 10 && !this.stopRequested; i++) {
      await this.delay(1100);
      await firstValueFrom(this.backendApi.advanceScenario2Processing(this.workflowId));
      await this.refreshState();

      const status = this.state$.value.orchestrationPlan?.status;
      if (status === 'complete') {
        break;
      }
    }
  }

  stopProcessing(): void {
    this.stopRequested = true;
  }

  getRAGQueries(): RAGQuery[] {
    return this.getStateAnyArray('ragQueries') as RAGQuery[];
  }

  getKnowledgeGraph(): KnowledgeNode[] {
    return this.getStateAnyArray('knowledgeGraph') as KnowledgeNode[];
  }

  getGeneratedDocuments(): GeneratedDocument[] {
    return this.getStateAnyArray('documents') as GeneratedDocument[];
  }

  getComplianceChecks(): ComplianceCheck[] {
    return this.getStateAnyArray('complianceChecks') as ComplianceCheck[];
  }

  getRiskAssessment(_changeRequest: ChangeRequest): RiskAssessment {
    return (this.state$.value.riskAssessment || {
      id: `risk-${Date.now()}`,
      changeId: `chg-${Date.now()}`,
      overallRisk: RiskLevel.MEDIUM,
      riskScore: 67,
      fmeaAnalysis: { failureModes: [], totalRPN: 0, criticalCount: 0, highCount: 0, mediumCount: 0, lowCount: 0 },
      regulatoryRisk: {
        fdaRisk: RiskLevel.MEDIUM,
        euGmpRisk: RiskLevel.MEDIUM,
        dataIntegrityRisk: RiskLevel.LOW,
        patientSafetyRisk: RiskLevel.MEDIUM,
        validationLevel: 'Standard',
        estimatedEffort: 16
      },
      recommendations: ['Proceed with standard controls'],
      mitigations: []
    }) as RiskAssessment;
  }

  getApprovalWorkflow(): ApprovalWorkflow {
    return (this.state$.value.approvalWorkflow || {
      id: `apr-${Date.now()}`,
      documentId: 'doc-1',
      steps: [],
      currentStepIndex: 0,
      status: 'pending',
      startedAt: new Date(),
      escalationLevel: 0
    }) as ApprovalWorkflow;
  }

  getAuditTrail(): AuditEntry[] {
    return this.getStateAnyArray('auditTrail') as AuditEntry[];
  }

  signDocument(_stepId: string, password: string, mfaCode: string): ESignature {
    const fallbackSignature = {
      id: `sig-${Date.now()}`,
      signerId: 'usr-001',
      signerName: 'Approver',
      signerRole: 'Reviewer',
      signerEmail: 'approver@company.com',
      timestamp: new Date(),
      signatureMeaning: 'Approval',
      documentHash: 'sha256:document',
      signatureHash: `sha256:${Date.now()}`,
      certificateId: 'CERT-001',
      ipAddress: '127.0.0.1',
      mfaMethod: 'password' as const,
      isValid: mfaCode === '123456' && password.length > 0
    };

    if (!this.workflowId) {
      return fallbackSignature;
    }

    const approverName = (JSON.parse(localStorage.getItem('user') || '{}') as { name?: string }).name || 'Approver';
    void firstValueFrom(
      this.backendApi.signScenario2Approval(this.workflowId, approverName, password, mfaCode)
    ).then(() => this.refreshState())
      .catch(error => console.error('Scenario2 approval sign failed:', error));

    return fallbackSignature;
  }

  reset(): void {
    this.workflowId = null;
    this.stopRequested = false;
    this.state$.next(this.getInitialState());
    this.agents$.next([]);
    this.messages$.next([]);
    this.timeline$.next([]);
  }

  getAgentCollaborations(): AgentCollaboration[] {
    return this.getStateAnyArray('agentCollaborations') as AgentCollaboration[];
  }

  getAutonomousDecisions(): AutonomousDecision[] {
    return this.getStateAnyArray('autonomousDecisions') as AutonomousDecision[];
  }

  getSelfHealingActions(): SelfHealingAction[] {
    return this.getStateAnyArray('selfHealingActions') as SelfHealingAction[];
  }

  getDigitalTwinState(): DigitalTwinState {
    const value = this.getStateAny('digitalTwinState');
    return (value || {
      id: 'twin-default',
      equipmentId: 'EQ-001',
      equipmentName: 'Default Equipment',
      twinStatus: 'synced',
      lastSyncTime: new Date(),
      syncLatency: 100,
      realTimeMetrics: [],
      predictedState: { timeHorizon: '24h', predictions: [], confidence: 0.9, modelVersion: 'v1' },
      deviations: [],
      historicalAccuracy: 95
    }) as DigitalTwinState;
  }

  getAnomalyDetections(): AnomalyDetection[] {
    return this.getStateAnyArray('anomalyDetections') as AnomalyDetection[];
  }

  getEnhancedResults(): EnhancedResults {
    const value = this.getStateAny('enhancedResults');
    return (value || {
      executionSummary: {
        totalDuration: 210000,
        agentsInvolved: 7,
        documentsGenerated: this.state$.value.documents.length,
        complianceScore: 96,
        riskScore: 67,
        autonomousDecisionsMade: 5,
        selfHealingActionsExecuted: 4,
        anomaliesDetected: 2,
        humanInterventionsRequired: 1,
        estimatedValueCreated: 5999.53
      },
      agentPerformanceMetrics: [],
      collaborationMetrics: {
        totalCollaborations: 0,
        consensusDecisions: 0,
        knowledgeShares: 0,
        conflictsResolved: 0,
        avgConsensusTime: 0,
        mostActiveCollaborator: 'agent-orchestrator',
        collaborationEfficiency: 90
      },
      autonomousDecisions: [],
      selfHealingActions: [],
      predictiveInsights: [],
      digitalTwinSync: [],
      anomaliesDetected: [],
      supplyChainAnalysis: undefined,
      environmentalCompliance: [],
      outputPackage: {
        documents: this.state$.value.documents,
        auditTrail: this.state$.value.auditTrail,
        signatures: [],
        complianceReport: this.state$.value.complianceChecks,
        riskAssessment: this.state$.value.riskAssessment as RiskAssessment,
        analyticsReport: {
          generatedAt: new Date(),
          period: 'Current Session',
          metrics: {},
          charts: [],
          insights: [],
          recommendations: []
        },
        exportFormats: []
      }
    }) as EnhancedResults;
  }

  getPredictiveInsights(): PredictiveInsight[] {
    return this.getStateAnyArray('predictiveInsights') as PredictiveInsight[];
  }

  getSupplyChainImpact(): SupplyChainImpact {
    return (this.getStateAny('supplyChainImpact') || {
      id: 'supply-default',
      changeId: 'change-default',
      timestamp: new Date(),
      affectedSuppliers: [],
      affectedCustomers: [],
      materialImpacts: [],
      logisticsImpacts: [],
      overallRisk: RiskLevel.LOW,
      estimatedDelay: 0,
      costImpact: 0,
      mitigationStrategies: []
    }) as SupplyChainImpact;
  }

  getEnvironmentalData(): EnvironmentalData[] {
    return this.getStateAnyArray('environmentalData') as EnvironmentalData[];
  }

  private async refreshState(): Promise<void> {
    if (!this.workflowId) {
      return;
    }

    const raw = await firstValueFrom(this.backendApi.getScenario2Workflow(this.workflowId));
    const workflow = (raw['workflow'] || {}) as Record<string, unknown>;

    const nextState: ScenarioState = {
      currentScreen: Number(workflow['currentScreen'] || 1),
      totalScreens: Number(workflow['totalScreens'] || 7),
      isProcessing: Boolean(raw['isProcessing']),
      changeRequest: raw['changeRequest'] as ChangeRequest | undefined,
      orchestrationPlan: this.toOrchestrationPlan(raw['orchestrationPlan']),
      agents: (raw['agents'] || []) as AIAgent[],
      documents: (raw['documents'] || []) as GeneratedDocument[],
      complianceChecks: (raw['complianceChecks'] || []) as ComplianceCheck[],
      riskAssessment: raw['riskAssessment'] as RiskAssessment | undefined,
      approvalWorkflow: raw['approvalWorkflow'] as ApprovalWorkflow | undefined,
      auditTrail: (raw['auditTrail'] || []) as AuditEntry[],
      timeline: this.toTimeline(raw['timeline']),
      metrics: this.toMetrics(raw['metrics'])
    };

    this.state$.next(nextState);
    this.agents$.next(nextState.agents);
    this.messages$.next((raw['messages'] || []) as AgentMessage[]);
    this.timeline$.next(nextState.timeline);

    const communications = (raw['agentCommunications'] || []) as AgentCommunication[];
    if (communications.length > 0) {
      this.communications$.next(communications[communications.length - 1]);
    }
  }

  private toOrchestrationPlan(raw: unknown): ScenarioState['orchestrationPlan'] {
    if (!raw) {
      return undefined;
    }
    return raw as ScenarioState['orchestrationPlan'];
  }

  private toTimeline(raw: unknown): ProcessingTimeline[] {
    const entries = (raw || []) as Array<Record<string, unknown>>;
    return entries.map(item => ({
      timestamp: new Date(String(item['timestamp'] || new Date().toISOString())),
      event: String(item['action'] || item['event'] || 'Event'),
      agentId: item['agentId'] ? String(item['agentId']) : undefined,
      duration: item['duration'] ? Number(item['duration']) : undefined,
      status: (item['status'] as ProcessingTimeline['status']) || 'progress',
      details: item['details'] ? String(item['details']) : undefined
    }));
  }

  private toMetrics(raw: unknown): ScenarioState['metrics'] {
    const metrics = (raw || {}) as Record<string, unknown>;
    return {
      totalChangesProcessed: Number(metrics['totalChangesProcessed'] || 0),
      documentsGenerated: Number(metrics['documentsGenerated'] || 0),
      averageProcessingTime: Number(metrics['averageProcessingTime'] || 0),
      complianceRate: Number(metrics['complianceRate'] || 0),
      firstPassApprovalRate: Number(metrics['firstPassApprovalRate'] || 0),
      auditFindingsReduction: Number(metrics['auditFindingsReduction'] || 0),
      costSavings: Number(metrics['costSavings'] || 0),
      timeSavingsHours: Number(metrics['timeSavingsHours'] || 0),
      activeAgents: Number(metrics['activeAgents'] || 0),
      totalTokensUsed: Number(metrics['totalTokensUsed'] || 0),
      estimatedLLMCost: Number(metrics['estimatedLLMCost'] || 0)
    };
  }

  private getStateAny(key: string): unknown {
    return (this.state$.value as unknown as Record<string, unknown>)[key];
  }

  private getStateAnyArray(key: string): unknown[] {
    const value = this.getStateAny(key);
    if (Array.isArray(value)) {
      return value;
    }
    return [];
  }

  private getInitialState(): ScenarioState {
    return {
      currentScreen: 1,
      totalScreens: 7,
      isProcessing: false,
      agents: [],
      documents: [],
      complianceChecks: [],
      auditTrail: [],
      timeline: [],
      metrics: {
        totalChangesProcessed: 0,
        documentsGenerated: 0,
        averageProcessingTime: 0,
        complianceRate: 0,
        firstPassApprovalRate: 0,
        auditFindingsReduction: 0,
        costSavings: 0,
        timeSavingsHours: 0,
        activeAgents: 0,
        totalTokensUsed: 0,
        estimatedLLMCost: 0
      }
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
