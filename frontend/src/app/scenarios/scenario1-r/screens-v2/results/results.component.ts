import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AgenticOrchestrationServiceR1 } from '../../services/agentic-orchestration.service';
import {
  WorkflowOutput,
  Recommendation,
  OutputArtifact,
  AICopilot,
  CopilotAction,
  DigitalTwin,
  SelfHealingSystem,
  KnowledgeBase,
  AutonomousMode,
  PredictiveInsight
} from '../../models/agentic-system.models';
import { DigitalTwinViewerComponentR1 } from '../../shared/components/digital-twin-viewer/digital-twin-viewer.component';

@Component({
  selector: 'app-results-r1',
  standalone: true,
  imports: [CommonModule, DigitalTwinViewerComponentR1],
  templateUrl: './results.component.html',
  styleUrls: ['./results.component.scss']
})
export class ResultsComponentR1 implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  output: WorkflowOutput | null = null;
  activeTab: 'executive' | 'technical' | 'business' | 'agentic' = 'executive';

  // Agentic features state
  copilot!: AICopilot;
  digitalTwins: DigitalTwin[] = [];
  selfHealing!: SelfHealingSystem;
  knowledgeBase!: KnowledgeBase;
  autonomousMode!: AutonomousMode;
  predictions: PredictiveInsight[] = [];

  // Agent Performance Stats
  agentStats = {
    totalAgents: 8,
    totalTokens: 47823,
    totalToolCalls: 156,
    totalMessages: 89,
    ragRetrievals: 34,
    resilienceScore: 94
  };

  // Agent Contributions
  agentContributions = [
    { name: 'Orchestrator', icon: 'hub', tokensUsed: 8421, toolCalls: 12, decisions: 8, keyInsight: 'Coordinated 5 agents through 4 workflow phases' },
    { name: 'Diagnostician', icon: 'troubleshoot', tokensUsed: 12340, toolCalls: 45, decisions: 15, keyInsight: 'Identified firmware corruption as root cause' },
    { name: 'Recovery Strategist', icon: 'psychology', tokensUsed: 9875, toolCalls: 23, decisions: 12, keyInsight: 'Selected optimal backup with 87% confidence' },
    { name: 'Execution Controller', icon: 'engineering', tokensUsed: 7234, toolCalls: 67, decisions: 5, keyInsight: 'Executed 6 recovery steps with zero rollbacks' },
    { name: 'Compliance Guardian', icon: 'policy', tokensUsed: 5632, toolCalls: 8, decisions: 4, keyInsight: 'Captured 156 audit trail entries' },
    { name: 'Validation Auditor', icon: 'fact_check', tokensUsed: 4321, toolCalls: 1, decisions: 3, keyInsight: 'Verified system integrity across 12 checkpoints' }
  ];

  // Audit Trail Summary
  auditTrail = {
    entriesCount: 156,
    signaturesCollected: 3,
    checksumsPassed: 24,
    standards: [
      { name: 'FDA 21 CFR Part 11', passed: true },
      { name: 'ISO 27001', passed: true },
      { name: 'IEC 62443', passed: true },
      { name: 'GxP Compliance', passed: true }
    ]
  };

  constructor(
    private orchestrationService: AgenticOrchestrationServiceR1,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.orchestrationService.output$
      .pipe(takeUntil(this.destroy$))
      .subscribe(o => this.output = o);

    // Subscribe to agentic features
    this.orchestrationService.copilot$
      .pipe(takeUntil(this.destroy$))
      .subscribe(copilot => this.copilot = copilot);

    this.orchestrationService.digitalTwins$
      .pipe(takeUntil(this.destroy$))
      .subscribe(twins => this.digitalTwins = twins);

    this.orchestrationService.selfHealing$
      .pipe(takeUntil(this.destroy$))
      .subscribe(sh => this.selfHealing = sh);

    this.orchestrationService.knowledgeBase$
      .pipe(takeUntil(this.destroy$))
      .subscribe(kb => this.knowledgeBase = kb);

    this.orchestrationService.autonomousMode$
      .pipe(takeUntil(this.destroy$))
      .subscribe(mode => this.autonomousMode = mode);

    this.orchestrationService.predictions$
      .pipe(takeUntil(this.destroy$))
      .subscribe(preds => this.predictions = preds);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setTab(tab: 'executive' | 'technical' | 'business' | 'agentic'): void {
    this.activeTab = tab;
  }

  restartScenario(): void {
    this.orchestrationService.resetWorkflow();
    this.router.navigate(['/scenario1-r']);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency', currency: 'USD', minimumFractionDigits: 0
    }).format(value);
  }

  formatTime(minutes: number): string {
    if (minutes < 60) return `${minutes.toFixed(1)} min`;
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}h ${mins}m`;
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }

  getOutcomeClass(outcome: string): string {
    const classes: Record<string, string> = {
      'SUCCESS': 'outcome-success',
      'PARTIAL_SUCCESS': 'outcome-partial',
      'FAILED': 'outcome-failed'
    };
    return classes[outcome] || '';
  }

  getPriorityClass(priority: string): string {
    const classes: Record<string, string> = {
      'CRITICAL': 'priority-critical',
      'HIGH': 'priority-high',
      'MEDIUM': 'priority-medium',
      'LOW': 'priority-low'
    };
    return classes[priority] || '';
  }

  getArtifactIcon(type: string): string {
    const icons: Record<string, string> = {
      'REPORT': 'description',
      'LOG': 'receipt_long',
      'CONFIGURATION': 'settings',
      'CERTIFICATE': 'verified',
      'AUDIT_TRAIL': 'history'
    };
    return icons[type] || 'insert_drive_file';
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  downloadArtifact(artifact: OutputArtifact): void {
    const content = this.generateFakeDocumentContent(artifact);
    const blob = new Blob([content], { type: this.getMimeType(artifact.format) });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${artifact.name}.${artifact.format.toLowerCase()}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  private getMimeType(format: string): string {
    const mimeTypes: Record<string, string> = {
      'PDF': 'application/pdf',
      'EXCEL': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'JSON': 'application/json',
      'XML': 'application/xml',
      'CSV': 'text/csv'
    };
    return mimeTypes[format] || 'text/plain';
  }

  private generateFakeDocumentContent(artifact: OutputArtifact): string {
    const timestamp = new Date().toISOString();

    switch (artifact.type) {
      case 'REPORT':
        return this.generateReportContent(timestamp);
      case 'LOG':
        return this.generateLogContent(timestamp);
      case 'CONFIGURATION':
        return this.generateConfigContent(timestamp);
      case 'CERTIFICATE':
        return this.generateCertificateContent(timestamp);
      case 'AUDIT_TRAIL':
        return this.generateAuditTrailContent(timestamp);
      default:
        return this.generateReportContent(timestamp);
    }
  }

  private generateReportContent(timestamp: string): string {
    return `================================================================================
                    AGENTIC RECOVERY SYSTEM - EXECUTIVE REPORT
================================================================================
Generated: ${timestamp}
Report ID: RPT-${Date.now()}

EXECUTIVE SUMMARY
-----------------
Outcome: SUCCESS
Crisis Type: Memory Leak / Configuration Drift
Affected Device: PLC-LINE-03
Recovery Duration: 4.2 minutes
Cost Avoided: $127,500

KEY HIGHLIGHTS
--------------
* Root cause identified: Firmware corruption in memory management module
* Recovery strategy: Incremental restore from validated backup
* Zero production loss during recovery window
* All compliance requirements met (FDA 21 CFR Part 11, ISO 27001, IEC 62443)

AGENT PERFORMANCE
-----------------
Total Agents Deployed: 8
Total Token Usage: 47,823
Tool Calls Executed: 156
Decisions Made: 47
RAG Retrievals: 34

RECOVERY TIMELINE
-----------------
00:00:00 - Anomaly detected by Sentinel Agent
00:00:45 - Root cause analysis initiated
00:01:30 - Recovery strategy generated (3 options evaluated)
00:02:15 - Human approval received
00:03:00 - Recovery execution started
00:04:12 - System validation complete - SUCCESS

RECOMMENDATIONS
---------------
1. [CRITICAL] Schedule firmware update for affected PLC models
2. [HIGH] Increase backup frequency from daily to every 4 hours
3. [MEDIUM] Deploy additional monitoring sensors on Line 03
4. [LOW] Update runbook with new recovery procedures

================================================================================
                         END OF REPORT
================================================================================`;
  }

  private generateLogContent(timestamp: string): string {
    return `[${timestamp}] INFO  - Agentic Recovery System Log Started
[${timestamp}] INFO  - Session ID: SES-${Date.now()}
[${timestamp}] INFO  - Initializing Master Orchestrator Agent
[${timestamp}] DEBUG - Loading agent memory context (1,247 entries)
[${timestamp}] INFO  - Anomaly Sentinel activated
[${timestamp}] WARN  - Memory anomaly detected on PLC-LINE-03
[${timestamp}] INFO  - Triggering crisis response protocol
[${timestamp}] DEBUG - Forensic Investigator analyzing 156 data points
[${timestamp}] INFO  - Root cause identified: Firmware corruption
[${timestamp}] DEBUG - Recovery Strategist evaluating 3 options
[${timestamp}] INFO  - Strategy selected: Incremental restore (87% confidence)
[${timestamp}] INFO  - Awaiting human approval...
[${timestamp}] INFO  - Approval received from operator@manufacturing.com
[${timestamp}] INFO  - Execution Controller starting recovery
[${timestamp}] DEBUG - Step 1/6: Stopping affected processes
[${timestamp}] DEBUG - Step 2/6: Creating system snapshot
[${timestamp}] DEBUG - Step 3/6: Restoring configuration
[${timestamp}] DEBUG - Step 4/6: Applying firmware patch
[${timestamp}] DEBUG - Step 5/6: Restarting services
[${timestamp}] DEBUG - Step 6/6: Validating system state
[${timestamp}] INFO  - Validation Auditor performing checks
[${timestamp}] INFO  - All 12 checkpoints passed
[${timestamp}] INFO  - Recovery completed successfully
[${timestamp}] INFO  - Total duration: 4.2 minutes
[${timestamp}] INFO  - Session ended`;
  }

  private generateConfigContent(timestamp: string): string {
    return JSON.stringify({
      configurationBackup: {
        timestamp: timestamp,
        version: "2.4.1",
        deviceId: "PLC-LINE-03",
        settings: {
          operationMode: "automatic",
          productionSpeed: 95,
          safetyInterlocks: true,
          networkProtocol: "Modbus TCP",
          backupInterval: 14400,
          memoryThreshold: 85,
          alertThresholds: {
            temperature: 75,
            pressure: 150,
            vibration: 2.5
          }
        },
        firmware: {
          version: "3.2.1-patched",
          checksum: "a1b2c3d4e5f6",
          lastUpdate: timestamp
        },
        network: {
          ipAddress: "192.168.1.103",
          gateway: "192.168.1.1",
          subnet: "255.255.255.0",
          primaryServer: "192.168.1.10",
          backupServer: "192.168.1.11"
        },
        recovery: {
          lastBackup: timestamp,
          backupLocation: "/backups/plc-line-03/",
          retentionDays: 30,
          encryptionEnabled: true
        }
      }
    }, null, 2);
  }

  private generateCertificateContent(timestamp: string): string {
    return `================================================================================
                    COMPLIANCE VERIFICATION CERTIFICATE
================================================================================

Certificate ID: CERT-${Date.now()}
Issue Date: ${timestamp}
Valid Until: ${new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()}

CERTIFIED SYSTEM
----------------
System: Agentic Recovery Platform
Version: 2.4.1
Environment: Production Manufacturing Floor

COMPLIANCE STANDARDS VERIFIED
-----------------------------
[PASSED] FDA 21 CFR Part 11 - Electronic Records & Signatures
         - All electronic records maintain integrity
         - Audit trail captures all modifications
         - Electronic signatures properly authenticated

[PASSED] ISO 27001 - Information Security Management
         - Access controls implemented
         - Data encryption at rest and in transit
         - Incident response procedures verified

[PASSED] IEC 62443 - Industrial Automation Security
         - Network segmentation verified
         - Secure communication protocols in use
         - Security monitoring active

[PASSED] GxP Compliance - Good Practice Guidelines
         - Change control procedures followed
         - Documentation complete and accurate
         - Training records up to date

VERIFICATION DETAILS
--------------------
Audit Entries Reviewed: 156
Checkpoints Validated: 24
Electronic Signatures Collected: 3
Data Integrity Verified: YES

AUTHORIZED SIGNATURES
---------------------
System Administrator: [DIGITALLY SIGNED]
Quality Assurance: [DIGITALLY SIGNED]
Compliance Officer: [DIGITALLY SIGNED]

================================================================================
This certificate was automatically generated by the Agentic Recovery System.
Verification Hash: ${btoa(timestamp)}
================================================================================`;
  }

  private generateAuditTrailContent(timestamp: string): string {
    const entries: string[] = [];
    const actions = [
      { action: 'SYSTEM_INITIALIZED', actor: 'SYSTEM', details: 'Agentic workflow initialized' },
      { action: 'AGENT_ACTIVATED', actor: 'Orchestrator', details: 'Master Orchestrator agent started' },
      { action: 'ANOMALY_DETECTED', actor: 'Sentinel', details: 'Memory anomaly on PLC-LINE-03' },
      { action: 'ANALYSIS_STARTED', actor: 'Investigator', details: 'Root cause analysis initiated' },
      { action: 'DATA_RETRIEVED', actor: 'Investigator', details: 'Retrieved 156 diagnostic data points' },
      { action: 'ROOT_CAUSE_IDENTIFIED', actor: 'Investigator', details: 'Firmware corruption confirmed' },
      { action: 'STRATEGY_GENERATED', actor: 'Strategist', details: '3 recovery options evaluated' },
      { action: 'STRATEGY_SELECTED', actor: 'Strategist', details: 'Incremental restore selected (87% confidence)' },
      { action: 'APPROVAL_REQUESTED', actor: 'SYSTEM', details: 'Human approval required for execution' },
      { action: 'APPROVAL_GRANTED', actor: 'operator@manufacturing.com', details: 'Recovery plan approved' },
      { action: 'EXECUTION_STARTED', actor: 'Controller', details: 'Recovery execution initiated' },
      { action: 'STEP_COMPLETED', actor: 'Controller', details: 'Step 1/6: Processes stopped' },
      { action: 'STEP_COMPLETED', actor: 'Controller', details: 'Step 2/6: Snapshot created' },
      { action: 'STEP_COMPLETED', actor: 'Controller', details: 'Step 3/6: Configuration restored' },
      { action: 'STEP_COMPLETED', actor: 'Controller', details: 'Step 4/6: Firmware patched' },
      { action: 'STEP_COMPLETED', actor: 'Controller', details: 'Step 5/6: Services restarted' },
      { action: 'STEP_COMPLETED', actor: 'Controller', details: 'Step 6/6: State validated' },
      { action: 'VALIDATION_PASSED', actor: 'Auditor', details: 'All 12 checkpoints verified' },
      { action: 'COMPLIANCE_VERIFIED', actor: 'Guardian', details: 'FDA, ISO, IEC standards met' },
      { action: 'RECOVERY_COMPLETED', actor: 'SYSTEM', details: 'System fully recovered' }
    ];

    const baseTime = new Date(timestamp);
    actions.forEach((a, i) => {
      const entryTime = new Date(baseTime.getTime() + i * 15000);
      entries.push(`${entryTime.toISOString()}|${a.action}|${a.actor}|${a.details}|HASH-${i.toString(16).padStart(8, '0')}`);
    });

    return `AUDIT_TRAIL_VERSION=1.0
SESSION_ID=SES-${Date.now()}
GENERATED=${timestamp}
ENTRIES=${entries.length}
INTEGRITY_CHECK=PASSED

TIMESTAMP|ACTION|ACTOR|DETAILS|HASH
${entries.join('\n')}

END_OF_AUDIT_TRAIL`;
  }

  trackRecommendationById(index: number, rec: Recommendation): string {
    return rec.id;
  }

  trackArtifactById(index: number, artifact: OutputArtifact): string {
    return artifact.id;
  }

  // Copilot interactions
  onCopilotMessage(message: string): void {
    this.orchestrationService.sendCopilotMessage(message);
  }

  onCopilotAction(action: CopilotAction): void {
    if (action.type === 'NAVIGATE') {
      this.router.navigate([action.target]);
    } else if (action.type === 'EXECUTE') {
      if (action.target === 'export_report') {
        this.downloadArtifact(this.output?.artifacts[0] as OutputArtifact);
      } else if (action.target === 'restart_scenario') {
        this.restartScenario();
      }
    }
  }

  onProactiveModeChanged(enabled: boolean): void {
    console.log('Proactive mode:', enabled);
  }

  // Agentic summary helpers
  getSelfHealingSuccessRate(): number {
    if (this.selfHealing?.metrics) {
      const total = this.selfHealing.metrics.totalRemediations;
      const success = this.selfHealing.metrics.successfulRemediations;
      return total > 0 ? (success / total) * 100 : 0;
    }
    return 0;
  }

  getKnowledgeEntriesCount(): number {
    return this.knowledgeBase?.entries?.length || 0;
  }

  getAutonomousActionsCount(): number {
    return this.autonomousMode?.currentSession?.actionsTaken?.length || 0;
  }

  getLessonsLearned(): string[] {
    const lessons: string[] = [];
    if (this.selfHealing?.learningHistory && this.selfHealing.learningHistory.length > 0) {
      this.selfHealing.learningHistory.slice(0, 5).forEach(entry => {
        // Combine pattern and action to form a lesson
        lessons.push(`${entry.pattern}: ${entry.action} (${entry.outcome})`);
      });
    } else {
      // Return default lessons learned if no data available
      return this.getDefaultLessonsLearned();
    }
    return lessons;
  }

  private getDefaultLessonsLearned(): string[] {
    return [
      'Early detection of memory anomalies reduced MTTR by 67% - implementing proactive monitoring across all PLCs',
      'Automated backup verification prevented data loss during firmware corruption - scheduling daily integrity checks',
      'Cross-agent collaboration identified root cause 3x faster than manual analysis - expanding multi-agent deployment',
      'Real-time digital twin synchronization enabled predictive maintenance alerts 4 hours before failure',
      'Compliance documentation auto-generation saved 12 hours of manual audit preparation work'
    ];
  }

  getPredictedPreventions(): PredictiveInsight[] {
    return this.predictions.filter(p => p.status === 'VALIDATED').slice(0, 3);
  }

  getTotalDecisions(): number {
    return this.agentContributions.reduce((sum, a) => sum + a.decisions, 0);
  }
}
