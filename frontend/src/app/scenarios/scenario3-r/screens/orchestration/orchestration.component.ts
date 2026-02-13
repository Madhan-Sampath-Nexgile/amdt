import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import {
  OrchestrationState,
  AgentRuntimeState,
  AgentId,
  AGENT_DEFINITIONS,
  ThoughtProcess,
  ToolCall,
  AgentFinding,
  AgentMessage
} from '../../models/agentic.models';
import { AgenticOrchestrationServiceR3 } from '../../services/agentic-orchestration.service';

@Component({
  selector: 'app-scenario3-orchestration-r3',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './orchestration.component.html',
  styleUrls: ['./orchestration.component.scss']
})
export class OrchestrationComponentR3 implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  state: OrchestrationState | null = null;
  thoughts: ThoughtProcess[] = [];
  toolCalls: ToolCall[] = [];
  findings: AgentFinding[] = [];
  messages: AgentMessage[] = [];

  agentDefinitions = AGENT_DEFINITIONS;
  activeTab: 'thoughts' | 'tools' | 'findings' | 'messages' = 'thoughts';

  // Elapsed time tracking
  elapsedTime = '00:00';
  private timerInterval: any;

  // Real-time metrics
  metrics = {
    tokensProcessed: 0,
    apiCalls: 0,
    devicesScanned: 0,
    rulesChecked: 0
  };

  // Severity counts for findings
  severityCounts = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0
  };

  constructor(
    private router: Router,
    private orchestration: AgenticOrchestrationServiceR3,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Get current state
    this.state = this.orchestration.getState();

    if (!this.state) {
      // No active analysis, redirect to input
      this.router.navigate(['/scenario3-r']);
      return;
    }

    // Start timer
    this.startTimer();

    // Subscribe to state changes
    this.orchestration.orchestrationState$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        this.state = state;
        this.cdr.detectChanges();
      });

    // Subscribe to thought stream
    this.orchestration.thoughtStream$
      .pipe(takeUntil(this.destroy$))
      .subscribe(thought => {
        this.thoughts = [thought, ...this.thoughts].slice(0, 50);
        this.cdr.detectChanges();
      });

    // Subscribe to tool call stream
    this.orchestration.toolCallStream$
      .pipe(takeUntil(this.destroy$))
      .subscribe(toolCall => {
        const existing = this.toolCalls.findIndex(t => t.id === toolCall.id);
        if (existing >= 0) {
          this.toolCalls[existing] = toolCall;
        } else {
          this.toolCalls = [toolCall, ...this.toolCalls].slice(0, 50);
        }
        this.cdr.detectChanges();
      });

    // Subscribe to finding stream
    this.orchestration.findingStream$
      .pipe(takeUntil(this.destroy$))
      .subscribe(finding => {
        this.findings = [finding, ...this.findings].slice(0, 50);
        this.updateSeverityCounts();
        this.cdr.detectChanges();
      });

    // Subscribe to message stream
    this.orchestration.messageStream$
      .pipe(takeUntil(this.destroy$))
      .subscribe(message => {
        this.messages = [message, ...this.messages].slice(0, 50);
        this.cdr.detectChanges();
      });

    // Subscribe to analysis complete
    this.orchestration.analysisComplete$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        // Wait a bit then navigate to results
        setTimeout(() => {
          this.router.navigate(['/scenario3-r/results']);
        }, 2000);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  private startTimer(): void {
    this.timerInterval = setInterval(() => {
      if (this.state?.startTime) {
        const elapsed = Date.now() - this.state.startTime.getTime();
        const minutes = Math.floor(elapsed / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        this.elapsedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        this.cdr.detectChanges();
      }
    }, 1000);
  }

  // Helpers
  getAgentList(): AgentRuntimeState[] {
    if (!this.state) return [];
    return Array.from(this.state.agents.values());
  }

  getAgentDefinition(agentId: AgentId) {
    return AGENT_DEFINITIONS[agentId];
  }

  getActiveAgentsCount(): number {
    if (!this.state) return 0;
    return Array.from(this.state.agents.values())
      .filter(a => a.state === 'thinking' || a.state === 'tool-calling' || a.state === 'communicating')
      .length;
  }

  getCompletedAgentsCount(): number {
    if (!this.state) return 0;
    return Array.from(this.state.agents.values())
      .filter(a => a.state === 'completed')
      .length;
  }

  getOverallProgress(): number {
    if (!this.state) return 0;
    const phases = this.state.phases;
    const completedPhases = phases.filter(p => p.status === 'completed').length;
    const activePhase = phases.find(p => p.status === 'active');
    const activeProgress = activePhase ? activePhase.progress / 100 : 0;
    return Math.round(((completedPhases + activeProgress) / phases.length) * 100);
  }

  getAgentStateClass(state: string): string {
    return `state-${state}`;
  }

  getAgentStateIcon(state: string): string {
    const icons: Record<string, string> = {
      idle: 'radio_button_unchecked',
      thinking: 'psychology',
      'tool-calling': 'build',
      communicating: 'forum',
      completed: 'check_circle',
      error: 'error'
    };
    return icons[state] || 'help';
  }

  getSeverityClass(severity: string): string {
    return `severity-${severity}`;
  }

  getSeverityIcon(severity: string): string {
    const icons: Record<string, string> = {
      critical: 'dangerous',
      high: 'error',
      medium: 'warning',
      low: 'info',
      info: 'lightbulb'
    };
    return icons[severity] || 'info';
  }

  getToolIcon(toolName: string): string {
    const icons: Record<string, string> = {
      query_device_inventory: 'inventory_2',
      scan_network_topology: 'lan',
      fetch_cve_database: 'security',
      analyze_protocol_traffic: 'router',
      check_compliance_rules: 'verified_user',
      run_risk_simulation: 'analytics',
      predict_performance: 'speed',
      generate_test_cases: 'science',
      create_deployment_plan: 'rocket_launch',
      send_agent_message: 'send',
      // New agentic tools for Industry 4.0
      simulate_digital_twin: 'view_in_ar',
      query_real_time_telemetry: 'sensors',
      analyze_supply_chain: 'local_shipping',
      check_supplier_risk: 'assignment_late',
      calculate_carbon_footprint: 'eco',
      assess_esg_impact: 'nature',
      query_threat_intelligence: 'gpp_maybe',
      analyze_attack_surface: 'shield'
    };
    return icons[toolName] || 'build';
  }

  getToolStatusClass(status: string): string {
    return `tool-${status}`;
  }

  getThoughtTypeIcon(type: string): string {
    const icons: Record<string, string> = {
      reasoning: 'psychology',
      planning: 'event_note',
      analyzing: 'search',
      deciding: 'gavel',
      summarizing: 'summarize'
    };
    return icons[type] || 'lightbulb';
  }

  getMessageTypeIcon(type: string): string {
    const icons: Record<string, string> = {
      request: 'send',
      response: 'reply',
      alert: 'notification_important',
      update: 'update',
      query: 'help'
    };
    return icons[type] || 'message';
  }

  formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  setActiveTab(tab: 'thoughts' | 'tools' | 'findings' | 'messages'): void {
    this.activeTab = tab;
  }

  cancelAnalysis(): void {
    if (confirm('Are you sure you want to cancel the analysis?')) {
      this.orchestration.stopAnalysis();
      this.router.navigate(['/scenario3-r']);
    }
  }

  // Update severity counts for findings
  private updateSeverityCounts(): void {
    this.severityCounts = {
      critical: this.findings.filter(f => f.severity === 'critical').length,
      high: this.findings.filter(f => f.severity === 'high').length,
      medium: this.findings.filter(f => f.severity === 'medium').length,
      low: this.findings.filter(f => f.severity === 'low').length,
      info: this.findings.filter(f => f.severity === 'info').length
    };

    // Simulate metrics update
    this.updateMetrics();
  }

  // Simulate real-time metrics
  private updateMetrics(): void {
    this.metrics = {
      tokensProcessed: Math.floor(this.thoughts.length * 850 + this.toolCalls.length * 320),
      apiCalls: this.toolCalls.length,
      devicesScanned: Math.min(12, Math.floor(this.toolCalls.filter(t =>
        t.toolName === 'query_device_inventory' || t.toolName === 'scan_network_topology'
      ).length * 4) + 1),
      rulesChecked: this.toolCalls.filter(t => t.toolName === 'check_compliance_rules').length * 47
    };
  }

  // Get phase estimated time
  getPhaseEstimate(phase: any): string {
    const estimates: Record<string, string> = {
      'Discovery': '~15s',
      'Security Analysis': '~20s',
      'Risk Assessment': '~15s',
      'Test & Deploy Planning': '~12s',
      'Synthesis': '~8s'
    };
    return estimates[phase.name] || '~10s';
  }

  // Get phase elapsed time
  getPhaseElapsed(phase: any): string {
    if (!phase.startTime) return '--';
    const end = phase.endTime || new Date();
    const elapsed = end.getTime() - new Date(phase.startTime).getTime();
    return `${Math.floor(elapsed / 1000)}s`;
  }

  // Get total tool calls by agent
  getAgentToolCallCount(agentId: AgentId): number {
    return this.toolCalls.filter(t => t.agentId === agentId).length;
  }

  // Get total thoughts by agent
  getAgentThoughtCount(agentId: AgentId): number {
    return this.thoughts.filter(t => t.agentId === agentId).length;
  }

  // Get category icon
  getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
      dependency: 'account_tree',
      security: 'security',
      compliance: 'verified_user',
      risk: 'warning',
      performance: 'speed',
      test: 'science',
      deployment: 'rocket_launch'
    };
    return icons[category] || 'info';
  }

  // Format tokens
  formatTokens(tokens: number): string {
    if (tokens >= 1000) {
      return (tokens / 1000).toFixed(1) + 'K';
    }
    return tokens.toString();
  }

  // Get highest severity finding
  getHighestSeverity(): string {
    if (this.severityCounts.critical > 0) return 'critical';
    if (this.severityCounts.high > 0) return 'high';
    if (this.severityCounts.medium > 0) return 'medium';
    if (this.severityCounts.low > 0) return 'low';
    return 'info';
  }
}
