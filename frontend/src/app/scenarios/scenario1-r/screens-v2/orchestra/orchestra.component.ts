import { Component, OnInit, OnDestroy, ChangeDetectorRef, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AgenticOrchestrationServiceR1 } from '../../services/agentic-orchestration.service';
import {
  Agent,
  AgentState,
  WorkflowPhaseDetail,
  TimelineEvent,
  ScenarioInput,
  AICopilot,
  CopilotAction,
  AgentCommunication,
  InterAgentMessage,
  PredictiveInsight,
  AnomalyDetection,
  AutonomousMode,
  SelfHealingSystem,
  WorkflowPhase
} from '../../models/agentic-system.models';
import { AgentCommunicationPanelComponentR1 } from '../../shared/components/agent-communication-panel/agent-communication-panel.component';
import { PredictiveInsightsComponentR1 } from '../../shared/components/predictive-insights/predictive-insights.component';
import { SelfHealingDashboardComponentR1 } from '../../shared/components/self-healing-dashboard/self-healing-dashboard.component';

@Component({
  selector: 'app-orchestra-r1',
  standalone: true,
  imports: [
    CommonModule,
    AgentCommunicationPanelComponentR1,
    PredictiveInsightsComponentR1,
    SelfHealingDashboardComponentR1
  ],
  templateUrl: './orchestra.component.html',
  styleUrls: ['./orchestra.component.scss']
})
export class OrchestraComponentR1 implements OnInit, OnDestroy, AfterViewChecked {
  private destroy$ = new Subject<void>();
  @ViewChild('toolFlowContainer') private toolFlowContainer?: ElementRef;
  private previousToolCount = 0;
  private shouldScrollToBottom = false;

  agents: Agent[] = [];
  phases: WorkflowPhaseDetail[] = [];
  timeline: TimelineEvent[] = [];
  scenarioInput: ScenarioInput | null = null;
  selectedAgentId: string | null = null;

  // Agentic features state
  copilot!: AICopilot;
  communications: AgentCommunication[] = [];
  predictions: PredictiveInsight[] = [];
  anomalies: AnomalyDetection[] = [];
  autonomousMode!: AutonomousMode;
  selfHealing!: SelfHealingSystem;

  // View toggle states
  showCommunicationsPanel = false;
  showPredictionsPanel = false;
  showSelfHealingPanel = false;
  activeInsightTab: 'communications' | 'predictions' | 'selfhealing' = 'communications';

  // Visualization panel state
  activeVisualizationTab: 'tools' | 'agents' | 'messages' = 'tools';
  selectedToolId: string | null = null;
  selectedMessageId: string | null = null;

  constructor(
    private orchestrationService: AgenticOrchestrationServiceR1,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Subscribe to agents
    this.orchestrationService.agents$
      .pipe(takeUntil(this.destroy$))
      .subscribe(agents => {
        this.agents = agents;
        this.cdr.detectChanges();
      });

    // Subscribe to phases
    this.orchestrationService.phases$
      .pipe(takeUntil(this.destroy$))
      .subscribe(phases => {
        this.phases = phases;
        this.cdr.detectChanges();
      });

    // Subscribe to timeline
    this.orchestrationService.timeline$
      .pipe(takeUntil(this.destroy$))
      .subscribe(timeline => {
        this.timeline = timeline.slice(-15).reverse();
        this.cdr.detectChanges();
      });

    // Subscribe to scenario input
    this.orchestrationService.scenarioInput$
      .pipe(takeUntil(this.destroy$))
      .subscribe(input => {
        this.scenarioInput = input;
        this.cdr.detectChanges();
      });

    // Subscribe to UI state for screen navigation
    this.orchestrationService.uiState$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        console.log('[OrchestraComponentR1] UI state changed:', state);
        console.log('[OrchestraComponentR1] Current screen:', state.currentScreen);

        if (state.currentScreen === 'APPROVAL') {
          console.log('[OrchestraComponentR1] Navigating to /scenario1/approval');
          this.router.navigate(['/scenario1-r/approval']);
        } else if (state.currentScreen === 'EXECUTION') {
          console.log('[OrchestraComponentR1] Navigating to /scenario1/execution');
          this.router.navigate(['/scenario1-r/execution']);
        } else if (state.currentScreen === 'RESULTS') {
          console.log('[OrchestraComponentR1] Navigating to /scenario1/results');
          this.router.navigate(['/scenario1-r/results']);
        }
      });

    // Subscribe to agentic features
    this.orchestrationService.copilot$
      .pipe(takeUntil(this.destroy$))
      .subscribe(copilot => this.copilot = copilot);

    this.orchestrationService.communications$
      .pipe(takeUntil(this.destroy$))
      .subscribe(comms => this.communications = comms);

    this.orchestrationService.predictions$
      .pipe(takeUntil(this.destroy$))
      .subscribe(predictions => this.predictions = predictions);

    this.orchestrationService.anomalies$
      .pipe(takeUntil(this.destroy$))
      .subscribe(anomalies => this.anomalies = anomalies);

    this.orchestrationService.autonomousMode$
      .pipe(takeUntil(this.destroy$))
      .subscribe(mode => this.autonomousMode = mode);

    this.orchestrationService.selfHealing$
      .pipe(takeUntil(this.destroy$))
      .subscribe(selfHealing => this.selfHealing = selfHealing);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    // Restore body scroll in case modal was open when component is destroyed
    document.body.style.overflow = '';
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  private scrollToBottom(): void {
    try {
      if (this.toolFlowContainer) {
        this.toolFlowContainer.nativeElement.scrollTop = this.toolFlowContainer.nativeElement.scrollHeight;
      }
    } catch (err) {
      console.error('Error scrolling to bottom:', err);
    }
  }

  selectAgent(agentId: string): void {
    this.selectedAgentId = this.selectedAgentId === agentId ? null : agentId;
    this.orchestrationService.selectAgent(this.selectedAgentId);
  }

  getSelectedAgent(): Agent | undefined {
    return this.agents.find(a => a.id === this.selectedAgentId);
  }

  getAgentStateClass(state: AgentState): string {
    const classes: Record<AgentState, string> = {
      'DORMANT': 'state-dormant',
      'INITIALIZING': 'state-initializing',
      'THINKING': 'state-thinking',
      'TOOL_CALLING': 'state-tool-calling',
      'COMMUNICATING': 'state-communicating',
      'WAITING': 'state-waiting',
      'COMPLETE': 'state-complete',
      'ERROR': 'state-error'
    };
    return classes[state] || '';
  }

  getAgentStateIcon(state: AgentState): string {
    const icons: Record<AgentState, string> = {
      'DORMANT': 'bedtime',
      'INITIALIZING': 'hourglass_top',
      'THINKING': 'psychology',
      'TOOL_CALLING': 'build',
      'COMMUNICATING': 'forum',
      'WAITING': 'hourglass_empty',
      'COMPLETE': 'check_circle',
      'ERROR': 'error'
    };
    return icons[state] || 'help';
  }

  getPhaseStatusClass(status: string): string {
    const classes: Record<string, string> = {
      'PENDING': 'phase-pending',
      'ACTIVE': 'phase-active',
      'COMPLETED': 'phase-completed',
      'SKIPPED': 'phase-skipped'
    };
    return classes[status] || '';
  }

  getTimelineEventIcon(type: string): string {
    const icons: Record<string, string> = {
      'WORKFLOW_STARTED': 'play_arrow',
      'AGENT_ACTIVATED': 'power_settings_new',
      'AGENT_THINKING': 'psychology',
      'TOOL_CALLED': 'build',
      'MESSAGE_SENT': 'send',
      'MEMORY_ACCESSED': 'memory',
      'DECISION_MADE': 'gavel',
      'APPROVAL_REQUESTED': 'approval',
      'APPROVAL_RECEIVED': 'thumb_up',
      'STEP_STARTED': 'play_circle',
      'STEP_COMPLETED': 'task_alt',
      'CHECKPOINT_REACHED': 'flag',
      'VALIDATION_PASSED': 'verified',
      'VALIDATION_FAILED': 'error',
      'ROLLBACK_INITIATED': 'undo',
      'WORKFLOW_COMPLETED': 'celebration',
      'ERROR_OCCURRED': 'error_outline'
    };
    return icons[type] || 'info';
  }

  getTimelineSeverityClass(severity: string): string {
    const classes: Record<string, string> = {
      'INFO': 'severity-info',
      'WARNING': 'severity-warning',
      'ERROR': 'severity-error',
      'SUCCESS': 'severity-success'
    };
    return classes[severity] || '';
  }

  formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  getActiveAgentsCount(): number {
    return this.agents.filter(a =>
      a.state !== 'DORMANT' && a.state !== 'COMPLETE'
    ).length;
  }

  getCompletedAgentsCount(): number {
    return this.agents.filter(a => a.state === 'COMPLETE').length;
  }

  getActivePhase(): WorkflowPhaseDetail | undefined {
    return this.phases.find(p => p.status === 'ACTIVE');
  }

  getCompletedPhasesCount(): number {
    return this.phases.filter(p => p.status === 'COMPLETED').length;
  }

  trackAgentById(index: number, agent: Agent): string {
    return agent.id;
  }

  trackPhaseByPhase(index: number, phase: WorkflowPhaseDetail): string {
    return phase.phase;
  }

  trackEventById(index: number, event: TimelineEvent): string {
    return event.id;
  }

  // Helper functions for footer statistics
  sumToolCalls = (acc: number, agent: Agent) => acc + agent.metrics.toolCallsCount;
  sumMessages = (acc: number, agent: Agent) => acc + agent.metrics.messagesExchanged;

  // Copilot interactions
  onCopilotMessage(message: string): void {
    this.orchestrationService.sendCopilotMessage(message);
  }

  onCopilotAction(action: CopilotAction): void {
    if (action.type === 'NAVIGATE') {
      this.router.navigate([action.target]);
    } else if (action.type === 'EXECUTE') {
      if (action.target === 'toggle_communications') {
        this.toggleInsightPanel('communications');
      } else if (action.target === 'toggle_predictions') {
        this.toggleInsightPanel('predictions');
      } else if (action.target === 'toggle_selfhealing') {
        this.toggleInsightPanel('selfhealing');
      }
    }
  }

  onProactiveModeChanged(enabled: boolean): void {
    console.log('Proactive mode:', enabled);
  }

  // Panel toggles
  toggleInsightPanel(panel: 'communications' | 'predictions' | 'selfhealing'): void {
    this.activeInsightTab = panel;
    this.showCommunicationsPanel = panel === 'communications';
    this.showPredictionsPanel = panel === 'predictions';
    this.showSelfHealingPanel = panel === 'selfhealing';
    // Freeze background scroll when modal is open
    document.body.style.overflow = 'hidden';
  }

  closeInsightPanel(): void {
    this.showCommunicationsPanel = false;
    this.showPredictionsPanel = false;
    this.showSelfHealingPanel = false;
    // Restore background scroll when modal is closed
    document.body.style.overflow = '';
  }

  // Get active communications count
  getActiveCommunicationsCount(): number {
    return this.communications.filter(c =>
      c.messages.some(m => Date.now() - new Date(m.timestamp).getTime() < 60000)
    ).length;
  }

  // Get critical anomalies count
  getCriticalAnomaliesCount(): number {
    return this.anomalies.filter(a => a.severity === 'CRITICAL' || a.severity === 'HIGH').length;
  }

  // Get active remediations count
  getActiveRemediationsCount(): number {
    return this.selfHealing?.activeRemediations?.filter(r => r.status === 'EXECUTING').length || 0;
  }

  // Communication event handler
  onMessageSelect(message: InterAgentMessage): void {
    // Find and select the relevant agent
    const agent = this.agents.find(a => a.id === message.fromAgentId || a.id === message.toAgentId);
    if (agent) {
      this.selectAgent(agent.id);
    }
  }

  // Prediction action handler
  onInsightAction(insight: PredictiveInsight): void {
    console.log('Acting on insight:', insight.id);
    // In a real app, this would trigger appropriate actions
  }

  // Anomaly action handler
  onAnomalySelect(anomaly: AnomalyDetection): void {
    console.log('Anomaly selected:', anomaly.id);
    // In a real app, this would trigger investigation or remediation
  }

  // Self-healing action handler
  onAutoRecoveryToggled(enabled: boolean): void {
    console.log('Auto recovery toggled:', enabled);
    // In a real app, this would toggle the self-healing auto recovery
  }

  // Get current phase for copilot (convert to WorkflowPhase type)
  getCurrentPhaseForCopilot(): WorkflowPhase {
    const activePhase = this.getActivePhase();
    if (activePhase) {
      // Map phase name to WorkflowPhase enum
      const phaseMap: Record<string, WorkflowPhase> = {
        'Detection': 'CRISIS_ANALYSIS',
        'Analysis': 'CRISIS_ANALYSIS',
        'Strategy': 'STRATEGY_GENERATION',
        'Approval': 'HUMAN_APPROVAL',
        'Execution': 'RECOVERY_EXECUTION',
        'Validation': 'VALIDATION_TESTING'
      };
      return phaseMap[activePhase.name] || 'AGENT_INITIALIZATION';
    }
    return 'AGENT_INITIALIZATION';
  }

  // Visualization panel methods
  switchVisualizationTab(tab: 'tools' | 'agents' | 'messages'): void {
    this.activeVisualizationTab = tab;
    this.selectedToolId = null;
    this.selectedMessageId = null;
  }

  // Get all tool calls across all agents
  getAllToolCalls(): any[] {
    const toolCalls: any[] = [];
    this.agents.forEach(agent => {
      agent.toolCalls.forEach(tool => {
        toolCalls.push({
          ...tool,
          agentId: agent.id,
          agentName: agent.name,
          timestamp: tool.startTime || new Date()
        });
      });
    });
    // Sort by timestamp, oldest first (chronological order)
    const sorted = toolCalls.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    // Check if new tools were added to trigger auto-scroll
    if (sorted.length > this.previousToolCount) {
      this.shouldScrollToBottom = true;
      this.previousToolCount = sorted.length;
    }

    return sorted;
  }

  // Get all messages across all agents
  getAllMessages(): any[] {
    const messages: any[] = [];
    this.agents.forEach(agent => {
      agent.messages.forEach(msg => {
        messages.push({
          ...msg,
          agentId: agent.id,
          agentName: agent.name
        });
      });
    });
    // Sort by timestamp if available
    return messages.reverse();
  }

  // Get tool call count
  getToolCallsCount(): number {
    return this.agents.reduce((sum, agent) => sum + agent.toolCalls.length, 0);
  }

  // Get messages count
  getMessagesCount(): number {
    return this.agents.reduce((sum, agent) => sum + agent.messages.length, 0);
  }

  // Get unique tool names count
  getUniqueToolsCount(): number {
    const uniqueTools = new Set<string>();
    this.agents.forEach(agent => {
      agent.toolCalls.forEach(tool => uniqueTools.add(tool.toolName));
    });
    return uniqueTools.size;
  }

  // Select tool for details
  selectTool(toolId: string): void {
    this.selectedToolId = this.selectedToolId === toolId ? null : toolId;
  }

  // Select message for details
  selectMessage(messageId: string): void {
    this.selectedMessageId = this.selectedMessageId === messageId ? null : messageId;
  }

  // Get tool invocation count per tool
  getToolInvocationCount(toolName: string): number {
    let count = 0;
    this.agents.forEach(agent => {
      count += agent.toolCalls.filter(t => t.toolName === toolName).length;
    });
    return count;
  }

  // Track tool by unique ID
  trackToolById(index: number, tool: any): string {
    return `${tool.agentId}-${tool.toolName}-${index}`;
  }

  // Track message by unique ID
  trackMessageById(index: number, message: any): string {
    return `${message.agentId}-${message.subject}-${index}`;
  }

  // Get tool status icon
  getToolStatusIcon(status: string): string {
    const icons: Record<string, string> = {
      'SUCCESS': 'check_circle',
      'PENDING': 'hourglass_empty',
      'RUNNING': 'sync',
      'FAILED': 'error'
    };
    return icons[status] || 'help';
  }
}
