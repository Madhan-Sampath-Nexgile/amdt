import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, interval, Subject, timer } from 'rxjs';
import { takeUntil, take } from 'rxjs/operators';
import {
  Agent,
  AgentRole,
  AgentState,
  AgentThought,
  ToolCall,
  AgentMessage,
  ScenarioInput,
  AgenticWorkflow,
  WorkflowStatus,
  WorkflowPhase,
  WorkflowPhaseDetail,
  Decision,
  DecisionOption,
  ApprovalRequest,
  Approval,
  RecoveryPlan,
  RecoveryStep,
  WorkflowOutput,
  TimelineEvent,
  ScenarioUIState,
  // New Agentic Types
  AICopilot,
  CopilotMessage,
  CopilotSuggestion,
  AgentCommunication,
  InterAgentMessage,
  SelfHealingSystem,
  AutoRemediation,
  PredictiveInsight,
  AnomalyDetection,
  DigitalTwin,
  KnowledgeBase,
  KnowledgeEntry,
  AutonomousMode,
  EdgeNode
} from '../models/agentic-system.models';
import { AgenticMockDataServiceR1 } from './agentic-mock-data.service';

/**
 * AGENTIC ORCHESTRATION SERVICE
 *
 * Central service managing the entire agentic workflow simulation.
 * Provides realistic timing, agent communication, and state management
 * for Fortune 500-grade demonstration.
 */
@Injectable({
  providedIn: 'root'
})
export class AgenticOrchestrationServiceR1 {
  // ============================================================================
  // STATE SUBJECTS
  // ============================================================================

  // Workflow State
  private workflowSubject = new BehaviorSubject<AgenticWorkflow | null>(null);
  public workflow$ = this.workflowSubject.asObservable();

  // Agents State
  private agentsSubject = new BehaviorSubject<Agent[]>([]);
  public agents$ = this.agentsSubject.asObservable();

  // Current Phase
  private currentPhaseSubject = new BehaviorSubject<WorkflowPhase>('INPUT_CONFIGURATION');
  public currentPhase$ = this.currentPhaseSubject.asObservable();

  // Phases Detail
  private phasesSubject = new BehaviorSubject<WorkflowPhaseDetail[]>([]);
  public phases$ = this.phasesSubject.asObservable();

  // Decisions
  private decisionsSubject = new BehaviorSubject<Decision[]>([]);
  public decisions$ = this.decisionsSubject.asObservable();

  // Active Decision (for approval)
  private activeDecisionSubject = new BehaviorSubject<Decision | null>(null);
  public activeDecision$ = this.activeDecisionSubject.asObservable();

  // Approval Request
  private approvalRequestSubject = new BehaviorSubject<ApprovalRequest | null>(null);
  public approvalRequest$ = this.approvalRequestSubject.asObservable();

  // Recovery Plan
  private recoveryPlanSubject = new BehaviorSubject<RecoveryPlan | null>(null);
  public recoveryPlan$ = this.recoveryPlanSubject.asObservable();

  // Timeline Events
  private timelineSubject = new BehaviorSubject<TimelineEvent[]>([]);
  public timeline$ = this.timelineSubject.asObservable();

  // Workflow Output
  private outputSubject = new BehaviorSubject<WorkflowOutput | null>(null);
  public output$ = this.outputSubject.asObservable();

  // UI State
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

  // Scenario Input
  private scenarioInputSubject = new BehaviorSubject<ScenarioInput | null>(null);
  public scenarioInput$ = this.scenarioInputSubject.asObservable();

  // ============================================================================
  // NEW AGENTIC FEATURE SUBJECTS
  // ============================================================================

  // AI Copilot
  private copilotSubject = new BehaviorSubject<AICopilot>(this.createInitialCopilot());
  public copilot$ = this.copilotSubject.asObservable();

  // Agent Communications
  private communicationsSubject = new BehaviorSubject<AgentCommunication[]>([]);
  public communications$ = this.communicationsSubject.asObservable();

  // Self-Healing System
  private selfHealingSubject = new BehaviorSubject<SelfHealingSystem>(this.createInitialSelfHealing());
  public selfHealing$ = this.selfHealingSubject.asObservable();

  // Predictive Insights
  private predictionsSubject = new BehaviorSubject<PredictiveInsight[]>([]);
  public predictions$ = this.predictionsSubject.asObservable();

  // Anomaly Detection
  private anomaliesSubject = new BehaviorSubject<AnomalyDetection[]>([]);
  public anomalies$ = this.anomaliesSubject.asObservable();

  // Digital Twins
  private digitalTwinsSubject = new BehaviorSubject<DigitalTwin[]>([]);
  public digitalTwins$ = this.digitalTwinsSubject.asObservable();

  // Knowledge Base
  private knowledgeBaseSubject = new BehaviorSubject<KnowledgeBase>(this.createInitialKnowledgeBase());
  public knowledgeBase$ = this.knowledgeBaseSubject.asObservable();

  // Autonomous Mode
  private autonomousModeSubject = new BehaviorSubject<AutonomousMode>(this.createInitialAutonomousMode());
  public autonomousMode$ = this.autonomousModeSubject.asObservable();

  // Edge Nodes
  private edgeNodesSubject = new BehaviorSubject<EdgeNode[]>([]);
  public edgeNodes$ = this.edgeNodesSubject.asObservable();

  // Simulation Control
  private stopSimulation$ = new Subject<void>();
  private isRunning = false;

  // Speed multiplier (1 = normal, 2 = 2x speed, etc.)
  private speedMultiplier = 1;

  // Base time factor to extend workflow to ~3.5 minutes (applied on top of user speed selection)
  private readonly baseTimeFactor = 0.55;

  constructor(private mockDataService: AgenticMockDataServiceR1) {
    this.initializeService();
  }

  // ============================================================================
  // INITIAL STATE CREATORS
  // ============================================================================

  private createInitialCopilot(): AICopilot {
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
      conversationHistory: [
        {
          id: 'msg-init',
          role: 'COPILOT',
          content: 'Hello! I\'m your AI Copilot for crisis recovery. I\'ll help guide you through the process and provide real-time insights. How can I assist you today?',
          timestamp: new Date(),
          messageType: 'RESPONSE',
          confidence: 100
        }
      ],
      suggestions: [],
      learningEnabled: true,
      proactiveMode: true,
      expertiseAreas: ['Crisis Recovery', 'OT Security', 'Compliance', 'Predictive Maintenance']
    };
  }

  private createInitialSelfHealing(): SelfHealingSystem {
    return {
      id: 'sh-001',
      name: 'NEXGILE Self-Healing Engine',
      status: 'ACTIVE',
      capabilities: [
        {
          id: 'cap-001',
          name: 'Memory Leak Remediation',
          description: 'Automatically detects and resolves memory leaks in PLC controllers',
          triggerConditions: [{ metricName: 'memory_usage', operator: 'GT', threshold: 85, duration: 300, windowSize: 600 }],
          remediationActions: [{ id: 'act-001', name: 'Clear Memory Cache', type: 'CONFIG_RESET', parameters: {}, timeout: 60000, retryPolicy: { maxRetries: 3, backoffMs: 5000 }, validationChecks: ['memory_usage < 70'] }],
          successRate: 94.5,
          avgExecutionTime: 45,
          requiresApproval: false,
          riskLevel: 'LOW'
        },
        {
          id: 'cap-002',
          name: 'Communication Recovery',
          description: 'Restores failed communication links between devices',
          triggerConditions: [{ metricName: 'packet_loss', operator: 'GT', threshold: 5, duration: 60, windowSize: 120 }],
          remediationActions: [{ id: 'act-002', name: 'Reset Network Interface', type: 'RESTART', parameters: { target: 'network' }, timeout: 30000, retryPolicy: { maxRetries: 2, backoffMs: 3000 }, validationChecks: ['packet_loss < 1'] }],
          successRate: 89.2,
          avgExecutionTime: 30,
          requiresApproval: false,
          riskLevel: 'LOW'
        },
        {
          id: 'cap-003',
          name: 'Configuration Rollback',
          description: 'Rolls back unauthorized or problematic configuration changes',
          triggerConditions: [{ metricName: 'config_drift_score', operator: 'GT', threshold: 0.3, duration: 0, windowSize: 60 }],
          remediationActions: [{ id: 'act-003', name: 'Restore Last Good Config', type: 'ROLLBACK', parameters: { version: 'last_known_good' }, timeout: 120000, retryPolicy: { maxRetries: 1, backoffMs: 10000 }, validationChecks: ['config_drift_score < 0.1'] }],
          successRate: 97.8,
          avgExecutionTime: 90,
          requiresApproval: true,
          riskLevel: 'MEDIUM'
        },
        {
          id: 'cap-004',
          name: 'Failover Activation',
          description: 'Activates standby systems when primary fails',
          triggerConditions: [{ metricName: 'device_health', operator: 'LT', threshold: 20, duration: 30, windowSize: 60 }],
          remediationActions: [{ id: 'act-004', name: 'Activate Standby', type: 'FAILOVER', parameters: { mode: 'hot_standby' }, timeout: 60000, retryPolicy: { maxRetries: 1, backoffMs: 5000 }, validationChecks: ['standby_active == true'] }],
          successRate: 99.1,
          avgExecutionTime: 25,
          requiresApproval: true,
          riskLevel: 'HIGH'
        }
      ],
      autoRecoveryEnabled: true,
      confidenceThreshold: 85,
      maxAutoActions: 5,
      learningHistory: [],
      activeRemediations: [],
      metrics: {
        totalRemediations: 156,
        successfulRemediations: 147,
        failedRemediations: 9,
        avgRecoveryTime: 52,
        costSaved: 284500,
        incidentsAutoResolved: 147,
        mttr: 52,
        falsePositives: 3,
        learningAccuracy: 94.2
      }
    };
  }

  private createInitialKnowledgeBase(): KnowledgeBase {
    return {
      id: 'kb-001',
      name: 'NEXGILE Knowledge Repository',
      entries: [],
      categories: ['INCIDENT', 'PROCEDURE', 'BEST_PRACTICE', 'LESSON_LEARNED', 'FAQ'],
      tags: ['PLC', 'SCADA', 'HMI', 'Memory', 'Network', 'Security', 'Compliance'],
      lastUpdated: new Date(),
      totalEntries: 0,
      searchIndex: true
    };
  }

  private createInitialAutonomousMode(): AutonomousMode {
    return {
      enabled: false,
      confidenceThreshold: 90,
      maxAutonomousActions: 3,
      allowedActionTypes: ['CONFIG_RESET', 'RESTART', 'CACHE_CLEAR'],
      excludedDevices: [],
      requiresPostApproval: true,
      escalationConditions: [
        { type: 'CONFIDENCE_LOW', threshold: 70, action: 'ESCALATE', notifyUsers: ['plant_manager'] },
        { type: 'HIGH_RISK', threshold: 0, action: 'PAUSE', notifyUsers: ['plant_manager', 'safety_officer'] },
        { type: 'COMPLIANCE_SENSITIVE', threshold: 0, action: 'ESCALATE', notifyUsers: ['compliance_officer'] }
      ],
      history: []
    };
  }

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  private initializeService(): void {
    // Initialize phases
    this.phasesSubject.next(this.mockDataService.generateWorkflowPhases());

    // Initialize agents (dormant state)
    this.agentsSubject.next(this.mockDataService.generateAgents());
  }

  // ============================================================================
  // PUBLIC API - WORKFLOW CONTROL
  // ============================================================================

  /**
   * Start the agentic workflow with given scenario input
   */
  startWorkflow(scenarioInput: ScenarioInput): void {
    if (this.isRunning) {
      console.warn('Workflow already running');
      return;
    }

    this.isRunning = true;
    this.scenarioInputSubject.next(scenarioInput);

    // Create workflow instance
    const workflow: AgenticWorkflow = {
      id: `WF-${Date.now()}`,
      scenarioInput,
      status: 'INITIALIZING',
      currentPhase: 'AGENT_INITIALIZATION',
      phases: this.mockDataService.generateWorkflowPhases(),
      agents: this.mockDataService.generateAgents(),
      decisions: [],
      approvals: [],
      timeline: [],
      output: null,
      startTime: new Date()
    };

    this.workflowSubject.next(workflow);
    this.agentsSubject.next(workflow.agents);

    // Add initial timeline event
    this.addTimelineEvent({
      id: `EVT-${Date.now()}`,
      timestamp: new Date(),
      type: 'WORKFLOW_STARTED',
      category: 'SYSTEM',
      title: 'Agentic Workflow Initiated',
      description: `Crisis recovery workflow started for ${scenarioInput.affectedSystem.deviceName}`,
      actor: 'System',
      actorType: 'SYSTEM',
      severity: 'INFO'
    });

    // Update UI state
    this.updateUIState({ currentScreen: 'ORCHESTRA' });

    // Start the simulation sequence
    this.runPhaseSequence();
  }

  /**
   * Stop the current workflow
   */
  stopWorkflow(): void {
    this.stopSimulation$.next();
    this.isRunning = false;
    this.updateWorkflowStatus('CANCELLED');
  }

  /**
   * Reset the workflow to initial state
   */
  resetWorkflow(): void {
    this.stopSimulation$.next();
    this.isRunning = false;

    this.workflowSubject.next(null);
    this.scenarioInputSubject.next(null);
    this.currentPhaseSubject.next('INPUT_CONFIGURATION');
    this.phasesSubject.next(this.mockDataService.generateWorkflowPhases());
    this.agentsSubject.next(this.mockDataService.generateAgents());
    this.decisionsSubject.next([]);
    this.activeDecisionSubject.next(null);
    this.approvalRequestSubject.next(null);
    this.recoveryPlanSubject.next(null);
    this.timelineSubject.next([]);
    this.outputSubject.next(null);
    this.updateUIState({ currentScreen: 'TRIGGER' });
  }

  /**
   * Set playback speed
   */
  setPlaybackSpeed(speed: number): void {
    // Ensure minimum speed of 0.1 to prevent division issues
    this.speedMultiplier = Math.max(0.1, speed || 1);
    this.updateUIState({ playbackSpeed: this.speedMultiplier });
  }

  /**
   * Approve recovery plan
   */
  approveRecoveryPlan(approverName: string, comments?: string, selectedOptionId?: string): void {
    console.log('[OrchestrationService] approveRecoveryPlan called');
    console.log('[OrchestrationService] approverName:', approverName);
    console.log('[OrchestrationService] selectedOptionId:', selectedOptionId);
    console.log('[OrchestrationService] comments:', comments);

    // Update the active decision with the selected option if provided
    const decision = this.activeDecisionSubject.value;
    console.log('[OrchestrationService] Current decision:', decision);

    if (decision && selectedOptionId) {
      decision.selectedOption = selectedOptionId;
      this.activeDecisionSubject.next(decision);
      console.log('[OrchestrationService] Updated decision with selectedOption:', selectedOptionId);

      // Update decisions list
      const decisions = this.decisionsSubject.value;
      const decisionIndex = decisions.findIndex(d => d.id === decision.id);
      if (decisionIndex !== -1) {
        decisions[decisionIndex] = decision;
        this.decisionsSubject.next([...decisions]);
        console.log('[OrchestrationService] Updated decisions list');
      }
    }

    const approval: Approval = {
      approverId: 'USR-001',
      approverName,
      decision: 'APPROVE',
      comments,
      timestamp: new Date(),
      signatureHash: `sha256:${Math.random().toString(36).substr(2, 64)}`
    };

    const request = this.approvalRequestSubject.value;
    console.log('[OrchestrationService] Current approval request:', request);

    if (request) {
      request.currentApprovals.push(approval);
      request.status = 'APPROVED';
      this.approvalRequestSubject.next(request);
      console.log('[OrchestrationService] Updated approval request to APPROVED');
    }

    const selectedOption = decision?.options.find(o => o.id === selectedOptionId);
    const optionLabel = selectedOption ? ` (${selectedOption.name})` : '';

    this.addTimelineEvent({
      id: `EVT-${Date.now()}`,
      timestamp: new Date(),
      type: 'APPROVAL_RECEIVED',
      category: 'HUMAN',
      title: 'Approval Granted',
      description: `${approverName} approved the recovery plan${optionLabel}`,
      actor: approverName,
      actorType: 'HUMAN',
      severity: 'SUCCESS'
    });

    console.log('[OrchestrationService] Added timeline event for approval');

    // Continue to execution phase
    console.log('[OrchestrationService] Calling runExecutionPhase...');
    try {
      this.runExecutionPhase();
      console.log('[OrchestrationService] runExecutionPhase called');
    } catch (error) {
      console.error('[OrchestrationService] ERROR in runExecutionPhase:', error);
    }
  }

  /**
   * Reject recovery plan
   */
  rejectRecoveryPlan(approverName: string, reason: string): void {
    const approval: Approval = {
      approverId: 'USR-001',
      approverName,
      decision: 'REJECT',
      comments: reason,
      timestamp: new Date()
    };

    const request = this.approvalRequestSubject.value;
    if (request) {
      request.currentApprovals.push(approval);
      request.status = 'REJECTED';
      this.approvalRequestSubject.next(request);
    }

    this.addTimelineEvent({
      id: `EVT-${Date.now()}`,
      timestamp: new Date(),
      type: 'APPROVAL_RECEIVED',
      category: 'HUMAN',
      title: 'Approval Rejected',
      description: `${approverName} rejected the recovery plan: ${reason}`,
      actor: approverName,
      actorType: 'HUMAN',
      severity: 'ERROR'
    });
  }

  // ============================================================================
  // UI STATE MANAGEMENT
  // ============================================================================

  updateUIState(partial: Partial<ScenarioUIState>): void {
    const current = this.uiStateSubject.value;
    console.log('[OrchestrationService] updateUIState called');
    console.log('[OrchestrationService] Current UI state:', current);
    console.log('[OrchestrationService] Partial update:', partial);
    const newState = { ...current, ...partial };
    console.log('[OrchestrationService] New UI state:', newState);
    this.uiStateSubject.next(newState);
    console.log('[OrchestrationService] UI state updated and emitted');
  }

  selectAgent(agentId: string | null): void {
    this.updateUIState({ selectedAgent: agentId });
  }

  navigateToScreen(screen: ScenarioUIState['currentScreen']): void {
    this.updateUIState({ currentScreen: screen });
  }

  // ============================================================================
  // SIMULATION ENGINE
  // ============================================================================

  private async runPhaseSequence(): Promise<void> {
    // Phase 1: Agent Initialization
    await this.runAgentInitializationPhase();

    // Phase 2: Crisis Analysis
    await this.runCrisisAnalysisPhase();

    // Phase 3: Strategy Generation
    await this.runStrategyGenerationPhase();

    // Phase 4: Human Approval (waits for user input)
    await this.runHumanApprovalPhase();
  }

  private async runAgentInitializationPhase(): Promise<void> {
    this.advancePhase('AGENT_INITIALIZATION');

    const agents = this.agentsSubject.value;

    // Activate Master Orchestrator first (extended timing for 1.5-3 min total)
    await this.activateAgent('MASTER_ORCHESTRATOR', 'Initializing agent ensemble and loading context...');
    await this.delay(3000);

    // Add thought to orchestrator
    this.addAgentThought('MASTER_ORCHESTRATOR', 0);
    await this.delay(4000);

    this.completePhase('AGENT_INITIALIZATION');
  }

  private async runCrisisAnalysisPhase(): Promise<void> {
    this.advancePhase('CRISIS_ANALYSIS');

    // Activate analysis agents in parallel
    await Promise.all([
      this.activateAgent('ANOMALY_SENTINEL', 'Running ensemble anomaly detection algorithms...'),
      this.activateAgent('FORENSIC_INVESTIGATOR', 'Initiating log analysis and event correlation...'),
      this.activateAgent('DEPENDENCY_MAPPER', 'Building system dependency graph...')
    ]);

    // Simulate analysis progress (extended timing for 1.5-3 min total)
    for (let i = 0; i < 3; i++) {
      await this.delay(4000);

      // Add thoughts and tool calls
      this.addAgentThought('ANOMALY_SENTINEL', i);
      await this.delay(1500);

      this.addToolCall('ANOMALY_SENTINEL', i === 0 ? 'query_telemetry' : i === 1 ? 'run_anomaly_detection' : 'run_anomaly_detection');
      await this.delay(2500);

      this.addAgentThought('FORENSIC_INVESTIGATOR', i);
      await this.delay(1500);

      this.addToolCall('FORENSIC_INVESTIGATOR', i === 0 ? 'analyze_logs' : i === 1 ? 'compare_configs' : 'compare_configs');
      await this.delay(2500);

      this.addAgentThought('DEPENDENCY_MAPPER', i);
      await this.delay(1500);

      this.addToolCall('DEPENDENCY_MAPPER', 'build_dependency_graph');
      await this.delay(2500);

      // Update phase progress
      this.updatePhaseProgress('CRISIS_ANALYSIS', ((i + 1) / 3) * 100);
    }

    // Inter-agent communication
    this.addAgentMessage('ANOMALY_SENTINEL', 'FORENSIC_INVESTIGATOR', 'RESPONSE');
    await this.delay(1500);
    this.addAgentMessage('FORENSIC_INVESTIGATOR', 'MASTER_ORCHESTRATOR', 'RESPONSE');
    await this.delay(1500);
    this.addAgentMessage('DEPENDENCY_MAPPER', 'MASTER_ORCHESTRATOR', 'RESPONSE');

    // Complete agents
    this.completeAgent('ANOMALY_SENTINEL');
    this.completeAgent('FORENSIC_INVESTIGATOR');
    this.completeAgent('DEPENDENCY_MAPPER');

    this.addTimelineEvent({
      id: `EVT-${Date.now()}`,
      timestamp: new Date(),
      type: 'DECISION_MADE',
      category: 'DECISION',
      title: 'Root Cause Identified',
      description: 'Unauthorized parameter modification confirmed with 96% confidence',
      actor: 'FORENSIC_INVESTIGATOR',
      actorType: 'AGENT',
      severity: 'SUCCESS'
    });

    this.completePhase('CRISIS_ANALYSIS');
  }

  private async runStrategyGenerationPhase(): Promise<void> {
    this.advancePhase('STRATEGY_GENERATION');

    // Activate strategy agents (extended timing for 1.5-3 min total)
    await this.activateAgent('RECOVERY_STRATEGIST', 'Generating recovery strategy options using MCDA framework...');
    await this.delay(2000);
    await this.activateAgent('COMPLIANCE_GUARDIAN', 'Validating compliance requirements...');

    // Strategy generation simulation
    for (let i = 0; i < 3; i++) {
      await this.delay(4000);

      this.addAgentThought('RECOVERY_STRATEGIST', i);
      await this.delay(2000);

      this.addToolCall('RECOVERY_STRATEGIST', 'run_monte_carlo');
      await this.delay(2500);

      this.addAgentThought('COMPLIANCE_GUARDIAN', i);
      await this.delay(2000);

      this.updatePhaseProgress('STRATEGY_GENERATION', ((i + 1) / 3) * 100);
    }

    // Generate decision
    const options = this.mockDataService.generateDecisionOptions();
    const decision: Decision = {
      id: `DEC-${Date.now()}`,
      type: 'HUMAN_REQUIRED',
      category: 'STRATEGY_SELECTION',
      question: 'Select the recovery strategy to execute',
      context: {
        relevantData: {
          rootCause: 'Unauthorized parameter modification',
          affectedDevices: 5,
          predictedFailureTime: '4.2 minutes'
        },
        constraints: ['Maximum downtime: 15 minutes', 'Compliance: FDA 21 CFR Part 11 required'],
        risks: ['Potential cascading failures if not addressed'],
        opportunities: ['Full restore has 98% success rate']
      },
      options,
      reasoning: ['Multiple strategies evaluated using Monte Carlo simulation', 'Risk-adjusted expected values calculated', 'Compliance requirements validated'],
      madeBy: 'AI',
      madeByAgent: 'RECOVERY_STRATEGIST',
      timestamp: new Date(),
      confidence: 96,
      selectedOption: 'OPTION-A' // AI recommendation
    };

    this.decisionsSubject.next([...this.decisionsSubject.value, decision]);
    this.activeDecisionSubject.next(decision);

    // Generate recovery plan
    const plan = this.mockDataService.generateRecoveryPlan();
    this.recoveryPlanSubject.next(plan);

    // Inter-agent communication (extended timing)
    this.addAgentMessage('RECOVERY_STRATEGIST', 'MASTER_ORCHESTRATOR', 'RESPONSE');
    await this.delay(1500);
    this.addAgentMessage('COMPLIANCE_GUARDIAN', 'MASTER_ORCHESTRATOR', 'RESPONSE');
    await this.delay(1500);

    this.completeAgent('RECOVERY_STRATEGIST');
    this.completeAgent('COMPLIANCE_GUARDIAN');

    this.completePhase('STRATEGY_GENERATION');
  }

  private async runHumanApprovalPhase(): Promise<void> {
    this.advancePhase('HUMAN_APPROVAL');
    this.updateWorkflowStatus('AWAITING_APPROVAL');

    // Generate approval request
    const decision = this.activeDecisionSubject.value;
    if (decision) {
      const approvalRequest = this.mockDataService.generateApprovalRequest(decision.id);
      this.approvalRequestSubject.next(approvalRequest);
    }

    this.addTimelineEvent({
      id: `EVT-${Date.now()}`,
      timestamp: new Date(),
      type: 'APPROVAL_REQUESTED',
      category: 'HUMAN',
      title: 'Human Approval Requested',
      description: 'Recovery plan requires Plant Manager approval before execution',
      actor: 'MASTER_ORCHESTRATOR',
      actorType: 'AGENT',
      severity: 'WARNING'
    });

    // Navigate to approval screen
    this.updateUIState({ currentScreen: 'APPROVAL' });

    // Wait for human approval (this phase doesn't auto-complete)
  }

  private async runExecutionPhase(): Promise<void> {
    console.log('[OrchestrationService] runExecutionPhase started');

    console.log('[OrchestrationService] Advancing to RECOVERY_EXECUTION phase');
    this.advancePhase('RECOVERY_EXECUTION');

    console.log('[OrchestrationService] Updating workflow status to EXECUTING_RECOVERY');
    this.updateWorkflowStatus('EXECUTING_RECOVERY');

    console.log('[OrchestrationService] Updating UI state to EXECUTION screen');
    this.updateUIState({ currentScreen: 'EXECUTION' });

    console.log('[OrchestrationService] Activating EXECUTION_CONTROLLER agent');
    await this.activateAgent('EXECUTION_CONTROLLER', 'Preparing execution environment with rollback capabilities...');

    const plan = this.recoveryPlanSubject.value;
    if (!plan) return;

    // Execute each step
    for (let i = 0; i < plan.steps.length; i++) {
      const step = plan.steps[i];
      step.status = 'IN_PROGRESS';
      step.startTime = new Date();
      this.recoveryPlanSubject.next({ ...plan });

      this.addTimelineEvent({
        id: `EVT-${Date.now()}`,
        timestamp: new Date(),
        type: 'STEP_STARTED',
        category: 'EXECUTION',
        title: `Step ${i + 1}/${plan.steps.length}: ${step.name}`,
        description: step.description,
        actor: 'EXECUTION_CONTROLLER',
        actorType: 'AGENT',
        severity: 'INFO'
      });

      // Simulate step execution with realistic timing (~15-18 seconds total)
      for (let p = 0; p <= 100; p += 20) {
        step.progress = p;
        this.recoveryPlanSubject.next({ ...plan });
        await this.delay(450);
      }

      step.status = 'COMPLETED';
      step.endTime = new Date();
      step.result = { success: true, message: 'Step completed successfully' };
      this.recoveryPlanSubject.next({ ...plan });

      await this.delay(700);

      // Check for checkpoints
      const checkpoint = plan.checkpoints.find(cp => cp.afterStep === step.sequenceNumber);
      if (checkpoint) {
        checkpoint.status = 'REACHED';
        checkpoint.validations.forEach(v => v.status = 'PASSED');

        this.addTimelineEvent({
          id: `EVT-${Date.now()}`,
          timestamp: new Date(),
          type: 'CHECKPOINT_REACHED',
          category: 'EXECUTION',
          title: `Checkpoint: ${checkpoint.name}`,
          description: `All ${checkpoint.validations.length} validations passed`,
          actor: 'EXECUTION_CONTROLLER',
          actorType: 'AGENT',
          severity: 'SUCCESS'
        });

        this.recoveryPlanSubject.next({ ...plan });
        await this.delay(800);
      }

      this.updatePhaseProgress('RECOVERY_EXECUTION', ((i + 1) / plan.steps.length) * 100);
    }

    this.completeAgent('EXECUTION_CONTROLLER');
    this.completePhase('RECOVERY_EXECUTION');

    // Run validation phase
    await this.runValidationPhase();
  }

  private async runValidationPhase(): Promise<void> {
    this.advancePhase('VALIDATION_TESTING');
    this.updateWorkflowStatus('VALIDATING');

    await this.activateAgent('VALIDATION_AUDITOR', 'Preparing comprehensive validation test suite...');

    // Simulate validation tests
    const testCategories = ['Communication', 'Configuration', 'Safety'];

    for (let i = 0; i < testCategories.length; i++) {
      this.addAgentThought('VALIDATION_AUDITOR', i);
      await this.delay(800);

      this.addToolCall('VALIDATION_AUDITOR', 'run_validation_test');
      await this.delay(1000);

      this.addTimelineEvent({
        id: `EVT-${Date.now()}`,
        timestamp: new Date(),
        type: 'VALIDATION_PASSED',
        category: 'EXECUTION',
        title: `${testCategories[i]} Tests Passed`,
        description: `5/5 ${testCategories[i].toLowerCase()} tests completed successfully`,
        actor: 'VALIDATION_AUDITOR',
        actorType: 'AGENT',
        severity: 'SUCCESS'
      });

      this.updatePhaseProgress('VALIDATION_TESTING', ((i + 1) / testCategories.length) * 100);
    }

    this.completeAgent('VALIDATION_AUDITOR');
    this.completePhase('VALIDATION_TESTING');

    // Run output generation
    await this.runOutputGenerationPhase();
  }

  private async runOutputGenerationPhase(): Promise<void> {
    this.advancePhase('OUTPUT_GENERATION');
    this.updateWorkflowStatus('COMPLETED');

    // Generate final output
    const scenarioInput = this.scenarioInputSubject.value;
    if (scenarioInput) {
      const output = this.mockDataService.generateWorkflowOutput(scenarioInput);
      this.outputSubject.next(output);
    }

    this.addTimelineEvent({
      id: `EVT-${Date.now()}`,
      timestamp: new Date(),
      type: 'WORKFLOW_COMPLETED',
      category: 'SYSTEM',
      title: 'Workflow Completed Successfully',
      description: 'Crisis resolved - all systems operational. Reports generated.',
      actor: 'MASTER_ORCHESTRATOR',
      actorType: 'AGENT',
      severity: 'SUCCESS'
    });

    this.completePhase('OUTPUT_GENERATION');
    this.completeAgent('MASTER_ORCHESTRATOR');

    // Navigate to results
    this.updateUIState({ currentScreen: 'RESULTS' });
    this.isRunning = false;
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  private async activateAgent(role: AgentRole, initialTask: string): Promise<void> {
    const agents = this.agentsSubject.value;
    const agent = agents.find(a => a.role === role);
    if (agent) {
      agent.state = 'INITIALIZING';
      agent.activatedAt = new Date();
      this.agentsSubject.next([...agents]);

      await this.delay(1500);

      agent.state = 'THINKING';
      this.agentsSubject.next([...agents]);

      this.addTimelineEvent({
        id: `EVT-${Date.now()}`,
        timestamp: new Date(),
        type: 'AGENT_ACTIVATED',
        category: 'AGENT',
        title: `${agent.name} Activated`,
        description: initialTask,
        actor: role,
        actorType: 'AGENT',
        severity: 'INFO'
      });
    }
  }

  private completeAgent(role: AgentRole): void {
    const agents = this.agentsSubject.value;
    const agent = agents.find(a => a.role === role);
    if (agent) {
      agent.state = 'COMPLETE';
      agent.completedAt = new Date();
      agent.metrics.tasksCompleted++;
      this.agentsSubject.next([...agents]);
    }
  }

  private addAgentThought(role: AgentRole, index: number): void {
    const agents = this.agentsSubject.value;
    const agent = agents.find(a => a.role === role);
    if (agent) {
      agent.currentThought = this.mockDataService.generateAgentThought(role, index);
      agent.state = 'THINKING';
      this.agentsSubject.next([...agents]);

      this.addTimelineEvent({
        id: `EVT-${Date.now()}`,
        timestamp: new Date(),
        type: 'AGENT_THINKING',
        category: 'AGENT',
        title: `${agent.name} - ${agent.currentThought.type}`,
        description: agent.currentThought.content,
        actor: role,
        actorType: 'AGENT',
        severity: 'INFO'
      });
    }
  }

  private addToolCall(role: AgentRole, toolKey: string): void {
    const agents = this.agentsSubject.value;
    const agent = agents.find(a => a.role === role);
    if (agent) {
      const toolCall = this.mockDataService.generateToolCall(toolKey);
      agent.toolCalls.push(toolCall);
      agent.state = 'TOOL_CALLING';
      agent.metrics.toolCallsCount++;
      this.agentsSubject.next([...agents]);

      this.addTimelineEvent({
        id: `EVT-${Date.now()}`,
        timestamp: new Date(),
        type: 'TOOL_CALLED',
        category: 'AGENT',
        title: `Tool: ${toolCall.toolName}`,
        description: `${agent.name} executed ${toolCall.toolName}`,
        actor: role,
        actorType: 'AGENT',
        severity: 'INFO'
      });
    }
  }

  private addAgentMessage(fromRole: AgentRole, toRole: AgentRole, type: AgentMessage['type']): void {
    const agents = this.agentsSubject.value;
    const fromAgent = agents.find(a => a.role === fromRole);
    const toAgent = agents.find(a => a.role === toRole);

    if (fromAgent) {
      const message = this.mockDataService.generateAgentMessage(fromRole, toRole, type);
      fromAgent.messages.push(message);
      fromAgent.state = 'COMMUNICATING';
      fromAgent.metrics.messagesExchanged++;
      this.agentsSubject.next([...agents]);

      this.addTimelineEvent({
        id: `EVT-${Date.now()}`,
        timestamp: new Date(),
        type: 'MESSAGE_SENT',
        category: 'AGENT',
        title: `Message: ${fromAgent.name} → ${toAgent?.name || toRole}`,
        description: message.subject,
        actor: fromRole,
        actorType: 'AGENT',
        severity: 'INFO'
      });
    }
  }

  private advancePhase(phase: WorkflowPhase): void {
    this.currentPhaseSubject.next(phase);

    const phases = this.phasesSubject.value;
    const phaseIndex = phases.findIndex(p => p.phase === phase);

    phases.forEach((p, i) => {
      if (i < phaseIndex) {
        p.status = 'COMPLETED';
        p.progress = 100;
      } else if (i === phaseIndex) {
        p.status = 'ACTIVE';
        p.startTime = new Date();
      } else {
        p.status = 'PENDING';
      }
    });

    this.phasesSubject.next([...phases]);
  }

  private completePhase(phase: WorkflowPhase): void {
    const phases = this.phasesSubject.value;
    const phaseDetail = phases.find(p => p.phase === phase);
    if (phaseDetail) {
      phaseDetail.status = 'COMPLETED';
      phaseDetail.progress = 100;
      phaseDetail.endTime = new Date();
    }
    this.phasesSubject.next([...phases]);
  }

  private updatePhaseProgress(phase: WorkflowPhase, progress: number): void {
    const phases = this.phasesSubject.value;
    const phaseDetail = phases.find(p => p.phase === phase);
    if (phaseDetail) {
      phaseDetail.progress = progress;
    }
    this.phasesSubject.next([...phases]);
  }

  private updateWorkflowStatus(status: WorkflowStatus): void {
    const workflow = this.workflowSubject.value;
    if (workflow) {
      workflow.status = status;
      this.workflowSubject.next(workflow);
    }
  }

  private addTimelineEvent(event: TimelineEvent): void {
    const timeline = this.timelineSubject.value;
    this.timelineSubject.next([...timeline, event]);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms / (this.speedMultiplier * this.baseTimeFactor)));
  }

  // ============================================================================
  // GETTERS
  // ============================================================================

  getAgent(role: AgentRole): Agent | undefined {
    return this.agentsSubject.value.find(a => a.role === role);
  }

  getCurrentPhase(): WorkflowPhase {
    return this.currentPhaseSubject.value;
  }

  isWorkflowRunning(): boolean {
    return this.isRunning;
  }

  getDecisionOptions(): DecisionOption[] {
    const decision = this.activeDecisionSubject.value;
    return decision?.options || [];
  }

  // ============================================================================
  // NEW AGENTIC FEATURES API
  // ============================================================================

  /**
   * Send a message to the AI Copilot
   */
  sendCopilotMessage(content: string): void {
    const copilot = this.copilotSubject.value;

    // Add user message
    const userMessage: CopilotMessage = {
      id: `msg-${Date.now()}`,
      role: 'USER',
      content,
      timestamp: new Date(),
      messageType: 'QUERY'
    };
    copilot.conversationHistory.push(userMessage);
    copilot.status = 'THINKING';
    this.copilotSubject.next({ ...copilot });

    // Simulate AI response
    setTimeout(() => {
      const response = this.generateCopilotResponse(content);
      copilot.conversationHistory.push(response);
      copilot.status = 'IDLE';
      this.copilotSubject.next({ ...copilot });
    }, 1000 + Math.random() * 1000);
  }

  private generateCopilotResponse(query: string): CopilotMessage {
    const lowerQuery = query.toLowerCase();
    let content = '';
    let actions: any[] = [];

    if (lowerQuery.includes('next') || lowerQuery.includes('step')) {
      const phase = this.currentPhaseSubject.value;
      content = this.getNextStepGuidance(phase);
      actions = [{ type: 'NAVIGATE', label: 'Go to Next Step', target: this.getNextScreen(phase), requiresConfirmation: false }];
    } else if (lowerQuery.includes('status')) {
      content = this.getCurrentStatusSummary();
    } else if (lowerQuery.includes('risk')) {
      content = this.getRiskAssessment();
    } else {
      content = `I understand you're asking about "${query}". Based on the current workflow state, I recommend focusing on the active phase. The system is operating normally with all agents coordinated. Would you like me to provide more specific guidance?`;
    }

    return {
      id: `msg-${Date.now()}`,
      role: 'COPILOT',
      content,
      timestamp: new Date(),
      messageType: 'RESPONSE',
      confidence: 85 + Math.random() * 15,
      actions
    };
  }

  private getNextStepGuidance(phase: WorkflowPhase): string {
    const guidance: Record<WorkflowPhase, string> = {
      'INPUT_CONFIGURATION': 'Configure your crisis scenario parameters. Select the crisis type, severity level, and compliance requirements. Then click "Launch Workflow" to begin.',
      'AGENT_INITIALIZATION': 'Agents are initializing. The Master Orchestrator will coordinate the ensemble. Wait for all agents to reach ACTIVE state.',
      'CRISIS_ANALYSIS': 'Analysis is in progress. The Anomaly Sentinel, Forensic Investigator, and Dependency Mapper are examining the issue. Results will appear shortly.',
      'STRATEGY_GENERATION': 'Recovery strategies are being generated. The Recovery Strategist is running Monte Carlo simulations to find optimal solutions.',
      'HUMAN_APPROVAL': 'Review the recommended recovery plan. Check the risk assessment and compliance requirements, then approve or reject the plan.',
      'RECOVERY_EXECUTION': 'Recovery is executing. Monitor the progress of each step. The system will validate at checkpoints.',
      'VALIDATION_TESTING': 'Validation tests are running. The Validation Auditor is confirming system recovery.',
      'OUTPUT_GENERATION': 'Reports are being generated. You\'ll see executive summary, technical details, and compliance documentation shortly.'
    };
    return guidance[phase] || 'Please continue with the current workflow phase.';
  }

  private getCurrentStatusSummary(): string {
    const workflow = this.workflowSubject.value;
    const agents = this.agentsSubject.value;
    const activeAgents = agents.filter(a => a.state !== 'DORMANT' && a.state !== 'COMPLETE').length;
    const completedAgents = agents.filter(a => a.state === 'COMPLETE').length;

    if (!workflow) {
      return 'No active workflow. Configure a crisis scenario and launch the workflow to begin.';
    }

    return `Current Status:
- Workflow: ${workflow.status}
- Phase: ${workflow.currentPhase}
- Active Agents: ${activeAgents}/8
- Completed Agents: ${completedAgents}/8
- Timeline Events: ${this.timelineSubject.value.length}

The system is operating normally.`;
  }

  private getRiskAssessment(): string {
    return `Risk Assessment Summary:
- Overall Risk Level: MEDIUM
- Primary Risk: Potential cascading failures if not addressed promptly
- Mitigation: AI-recommended recovery strategy has 98% success probability
- Compliance: All FDA 21 CFR Part 11 requirements validated
- Estimated Recovery Time: 8.5 minutes with automated execution

Recommendation: Proceed with the AI-recommended recovery plan for optimal results.`;
  }

  private getNextScreen(phase: WorkflowPhase): string {
    const screenMap: Record<WorkflowPhase, string> = {
      'INPUT_CONFIGURATION': 'TRIGGER',
      'AGENT_INITIALIZATION': 'ORCHESTRA',
      'CRISIS_ANALYSIS': 'ORCHESTRA',
      'STRATEGY_GENERATION': 'ORCHESTRA',
      'HUMAN_APPROVAL': 'APPROVAL',
      'RECOVERY_EXECUTION': 'EXECUTION',
      'VALIDATION_TESTING': 'EXECUTION',
      'OUTPUT_GENERATION': 'RESULTS'
    };
    return screenMap[phase] || 'TRIGGER';
  }

  /**
   * Add a copilot suggestion
   */
  addCopilotSuggestion(suggestion: CopilotSuggestion): void {
    const copilot = this.copilotSubject.value;
    copilot.suggestions.push(suggestion);
    copilot.status = 'SUGGESTING';
    this.copilotSubject.next({ ...copilot });

    setTimeout(() => {
      copilot.status = 'IDLE';
      this.copilotSubject.next({ ...copilot });
    }, 500);
  }

  /**
   * Toggle autonomous mode
   */
  toggleAutonomousMode(enabled: boolean): void {
    const mode = this.autonomousModeSubject.value;
    mode.enabled = enabled;
    this.autonomousModeSubject.next({ ...mode });

    if (enabled) {
      this.addCopilotSuggestion({
        id: `sug-${Date.now()}`,
        type: 'WARNING',
        priority: 'HIGH',
        title: 'Autonomous Mode Enabled',
        description: 'The system will now execute low-risk recovery actions automatically. High-risk actions still require approval.',
        rationale: 'Reduces response time for common issues',
        confidence: 95,
        dismissed: false
      });
    }
  }

  /**
   * Initialize enhanced data for the workflow
   */
  initializeEnhancedData(): void {
    // Initialize Digital Twins
    this.digitalTwinsSubject.next(this.mockDataService.generateDigitalTwins());

    // Initialize Edge Nodes
    this.edgeNodesSubject.next(this.mockDataService.generateEdgeNodes());

    // Initialize Predictions
    this.predictionsSubject.next(this.mockDataService.generatePredictiveInsights());

    // Initialize Anomalies
    this.anomaliesSubject.next(this.mockDataService.generateAnomalies());

    // Initialize Knowledge Base with entries
    const kb = this.knowledgeBaseSubject.value;
    kb.entries = this.mockDataService.generateKnowledgeEntries();
    kb.totalEntries = kb.entries.length;
    this.knowledgeBaseSubject.next(kb);
  }

  /**
   * Add inter-agent communication
   */
  addInterAgentCommunication(communication: AgentCommunication): void {
    const comms = this.communicationsSubject.value;
    comms.push(communication);
    this.communicationsSubject.next([...comms]);
  }

  /**
   * Track a new inter-agent message
   */
  trackAgentCommunication(fromRole: AgentRole, toRole: AgentRole | 'BROADCAST', messageType: string, subject: string, content: string): void {
    const agents = this.agentsSubject.value;
    const fromAgent = agents.find(a => a.role === fromRole);
    const toAgent = toRole !== 'BROADCAST' ? agents.find(a => a.role === toRole) : null;

    const message: InterAgentMessage = {
      id: `iam-${Date.now()}`,
      fromAgentId: fromAgent?.id || fromRole,
      fromAgentName: fromAgent?.name || fromRole,
      fromAgentRole: fromRole,
      toAgentId: toRole === 'BROADCAST' ? 'BROADCAST' : (toAgent?.id || toRole),
      toAgentName: toRole === 'BROADCAST' ? 'ALL_AGENTS' : (toAgent?.name || toRole),
      messageType: messageType as any,
      priority: 'NORMAL',
      subject,
      content,
      timestamp: new Date(),
      acknowledged: false,
      threadId: `thread-${Date.now()}`
    };

    // Add to or create communication session
    let comms = this.communicationsSubject.value;
    let activeComm = comms.find(c => c.status === 'ACTIVE');

    if (!activeComm) {
      activeComm = {
        id: `comm-${Date.now()}`,
        sessionId: `session-${Date.now()}`,
        participants: [message.fromAgentId],
        messages: [],
        topic: 'Crisis Recovery Coordination',
        status: 'ACTIVE',
        startedAt: new Date()
      };
      comms.push(activeComm);
    }

    if (!activeComm.participants.includes(message.fromAgentId)) {
      activeComm.participants.push(message.fromAgentId);
    }

    activeComm.messages.push(message);
    this.communicationsSubject.next([...comms]);
  }

  /**
   * Trigger a self-healing remediation
   */
  triggerSelfHealing(capabilityId: string): void {
    const system = this.selfHealingSubject.value;
    const capability = system.capabilities.find(c => c.id === capabilityId);

    if (!capability) return;

    const remediation: AutoRemediation = {
      id: `rem-${Date.now()}`,
      triggeredAt: new Date(),
      capability: capability.name,
      status: 'EXECUTING',
      affectedResources: ['PLC-001', 'HMI-002'],
      actionsExecuted: capability.remediationActions.map(a => ({
        actionId: a.id,
        actionName: a.name,
        startTime: new Date(),
        status: 'EXECUTING' as const
      })),
      startTime: new Date()
    };

    system.activeRemediations.push(remediation);
    system.status = 'EXECUTING';
    this.selfHealingSubject.next({ ...system });

    // Simulate remediation completion
    setTimeout(() => {
      remediation.status = 'SUCCESS';
      remediation.endTime = new Date();
      remediation.actionsExecuted.forEach(a => {
        a.status = 'SUCCESS';
        a.endTime = new Date();
      });
      remediation.outcome = {
        success: true,
        message: 'Remediation completed successfully',
        metricsImproved: { memory_usage: { before: 92, after: 45 } }
      };

      system.metrics.totalRemediations++;
      system.metrics.successfulRemediations++;
      system.status = 'ACTIVE';
      this.selfHealingSubject.next({ ...system });

      // Add learning entry
      system.learningHistory.push({
        id: `learn-${Date.now()}`,
        timestamp: new Date(),
        eventType: 'AUTO_REMEDIATION',
        pattern: capability.name,
        action: capability.remediationActions[0]?.name || 'Unknown',
        outcome: 'SUCCESS',
        confidenceGain: 0.5,
        appliedCount: 1,
        lastApplied: new Date()
      });
      this.selfHealingSubject.next({ ...system });
    }, 3000);
  }

  /**
   * Get copilot state
   */
  getCopilot(): AICopilot {
    return this.copilotSubject.value;
  }

  /**
   * Get self-healing system state
   */
  getSelfHealingSystem(): SelfHealingSystem {
    return this.selfHealingSubject.value;
  }

  /**
   * Get digital twins
   */
  getDigitalTwins(): DigitalTwin[] {
    return this.digitalTwinsSubject.value;
  }

  /**
   * Get predictions
   */
  getPredictions(): PredictiveInsight[] {
    return this.predictionsSubject.value;
  }

  /**
   * Get anomalies
   */
  getAnomalies(): AnomalyDetection[] {
    return this.anomaliesSubject.value;
  }

  /**
   * Get communications
   */
  getCommunications(): AgentCommunication[] {
    return this.communicationsSubject.value;
  }
}
