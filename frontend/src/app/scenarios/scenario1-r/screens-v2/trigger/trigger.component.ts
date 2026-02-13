import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, firstValueFrom } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AgenticOrchestrationServiceR1 } from '../../services/agentic-orchestration.service';
import { AgenticMockDataServiceR1 } from '../../services/agentic-mock-data.service';
import { ScenarioInput, CrisisType, SeverityLevel, ComplianceStandard, AICopilot, CopilotAction, AutonomousMode } from '../../models/agentic-system.models';
import { BackendApiService } from '../../../../core/services/backend-api.service';

@Component({
  selector: 'app-trigger-r1',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './trigger.component.html',
  styleUrls: ['./trigger.component.scss']
})
export class TriggerComponentR1 implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Copilot state
  copilot!: AICopilot;
  autonomousMode!: AutonomousMode;
  // Scenario selection
  selectedScenarioIndex = 0;
  scenarioInput: ScenarioInput | null = null;

  // Demo data modal
  showDemoDataModal = false;
  isLoadingDemoData = false;
  isDemoDataLoaded = false;
  selectedOutcomeFilter: string = 'ALL';
  demoDataOptions = [
    // ACCEPTED scenarios (5)
    {
      id: 'accepted-1',
      name: 'PLC Memory Leak - Critical Recovery',
      description: 'Production line controller memory leak with automatic approval',
      status: 'APPROVED',
      statusColor: '#10b981',
      outcomeType: 'ACCEPTED',
      data: {
        crisisType: 'MEMORY_LEAK' as CrisisType,
        severity: 'CRITICAL' as SeverityLevel,
        deviceName: 'PLC-LINE-03',
        maxDowntime: 15,
        maxBudget: 50000
      }
    },
    {
      id: 'accepted-2',
      name: 'Configuration Drift - Standard Fix',
      description: 'SCADA configuration mismatch with low risk recovery',
      status: 'APPROVED',
      statusColor: '#10b981',
      outcomeType: 'ACCEPTED',
      data: {
        crisisType: 'CONFIGURATION_DRIFT' as CrisisType,
        severity: 'MEDIUM' as SeverityLevel,
        deviceName: 'SCADA-MAIN',
        maxDowntime: 10,
        maxBudget: 25000
      }
    },
    {
      id: 'accepted-3',
      name: 'Performance Optimization - Auto Resolved',
      description: 'System performance degradation resolved automatically',
      status: 'APPROVED',
      statusColor: '#10b981',
      outcomeType: 'ACCEPTED',
      data: {
        crisisType: 'PERFORMANCE_DEGRADATION' as CrisisType,
        severity: 'MEDIUM' as SeverityLevel,
        deviceName: 'APP-SERVER-01',
        maxDowntime: 12,
        maxBudget: 30000
      }
    },
    {
      id: 'accepted-4',
      name: 'Network Latency - Quick Fix',
      description: 'Communication delay resolved within tolerance',
      status: 'APPROVED',
      statusColor: '#10b981',
      outcomeType: 'ACCEPTED',
      data: {
        crisisType: 'COMMUNICATION_FAILURE' as CrisisType,
        severity: 'LOW' as SeverityLevel,
        deviceName: 'NET-SWITCH-04',
        maxDowntime: 8,
        maxBudget: 20000
      }
    },
    {
      id: 'accepted-5',
      name: 'Sensor Calibration - Auto Corrected',
      description: 'Sensor drift detected and corrected automatically',
      status: 'APPROVED',
      statusColor: '#10b981',
      outcomeType: 'ACCEPTED',
      data: {
        crisisType: 'CONFIGURATION_DRIFT' as CrisisType,
        severity: 'LOW' as SeverityLevel,
        deviceName: 'SENSOR-ARRAY-02',
        maxDowntime: 5,
        maxBudget: 15000
      }
    },
    // REJECTED scenarios (5)
    {
      id: 'rejected-1',
      name: 'Unauthorized Access - High Risk',
      description: 'Security breach requiring manual investigation',
      status: 'REJECTED',
      statusColor: '#ef4444',
      outcomeType: 'REJECTED',
      data: {
        crisisType: 'UNAUTHORIZED_CHANGE' as CrisisType,
        severity: 'CRITICAL' as SeverityLevel,
        deviceName: 'SEC-GATEWAY-01',
        maxDowntime: 5,
        maxBudget: 100000
      }
    },
    {
      id: 'rejected-2',
      name: 'Hardware Failure - Complex Recovery',
      description: 'Multiple device failures exceeding risk tolerance',
      status: 'REJECTED',
      statusColor: '#ef4444',
      outcomeType: 'REJECTED',
      data: {
        crisisType: 'HARDWARE_FAILURE' as CrisisType,
        severity: 'CRITICAL' as SeverityLevel,
        deviceName: 'ROBOT-ARM-05',
        maxDowntime: 30,
        maxBudget: 150000
      }
    },
    {
      id: 'rejected-3',
      name: 'Data Corruption - Safety Critical',
      description: 'Critical data integrity issue requiring human review',
      status: 'REJECTED',
      statusColor: '#ef4444',
      outcomeType: 'REJECTED',
      data: {
        crisisType: 'UNAUTHORIZED_CHANGE' as CrisisType,
        severity: 'CRITICAL' as SeverityLevel,
        deviceName: 'DATABASE-PRIMARY',
        maxDowntime: 10,
        maxBudget: 120000
      }
    },
    {
      id: 'rejected-4',
      name: 'Power System Failure - High Impact',
      description: 'Critical power infrastructure issue beyond automation',
      status: 'REJECTED',
      statusColor: '#ef4444',
      outcomeType: 'REJECTED',
      data: {
        crisisType: 'HARDWARE_FAILURE' as CrisisType,
        severity: 'CRITICAL' as SeverityLevel,
        deviceName: 'UPS-SYSTEM-01',
        maxDowntime: 20,
        maxBudget: 200000
      }
    },
    {
      id: 'rejected-5',
      name: 'Firmware Corruption - Dangerous Recovery',
      description: 'Firmware integrity compromised requiring manual intervention',
      status: 'REJECTED',
      statusColor: '#ef4444',
      outcomeType: 'REJECTED',
      data: {
        crisisType: 'CONFIGURATION_DRIFT' as CrisisType,
        severity: 'CRITICAL' as SeverityLevel,
        deviceName: 'PLC-CONTROLLER-07',
        maxDowntime: 15,
        maxBudget: 80000
      }
    },
    // MIXED scenarios (5)
    {
      id: 'mixed-1',
      name: 'Communication Failure - Partial Success',
      description: 'Network issue with mixed recovery results',
      status: 'PARTIAL',
      statusColor: '#f59e0b',
      outcomeType: 'MIXED',
      data: {
        crisisType: 'COMMUNICATION_FAILURE' as CrisisType,
        severity: 'HIGH' as SeverityLevel,
        deviceName: 'NET-SWITCH-02',
        maxDowntime: 20,
        maxBudget: 40000
      }
    },
    {
      id: 'mixed-2',
      name: 'Multi-Device Sync - Partial Recovery',
      description: 'Some devices recovered, others require attention',
      status: 'PARTIAL',
      statusColor: '#f59e0b',
      outcomeType: 'MIXED',
      data: {
        crisisType: 'CONFIGURATION_DRIFT' as CrisisType,
        severity: 'HIGH' as SeverityLevel,
        deviceName: 'SYNC-CLUSTER-03',
        maxDowntime: 18,
        maxBudget: 45000
      }
    },
    {
      id: 'mixed-3',
      name: 'Redundancy Failover - Incomplete',
      description: 'Primary systems restored, backup systems need manual check',
      status: 'PARTIAL',
      statusColor: '#f59e0b',
      outcomeType: 'MIXED',
      data: {
        crisisType: 'HARDWARE_FAILURE' as CrisisType,
        severity: 'HIGH' as SeverityLevel,
        deviceName: 'REDUNDANCY-ARRAY',
        maxDowntime: 22,
        maxBudget: 55000
      }
    },
    {
      id: 'mixed-4',
      name: 'Memory Leak - Partial Mitigation',
      description: 'Memory issues reduced but monitoring required',
      status: 'PARTIAL',
      statusColor: '#f59e0b',
      outcomeType: 'MIXED',
      data: {
        crisisType: 'MEMORY_LEAK' as CrisisType,
        severity: 'MEDIUM' as SeverityLevel,
        deviceName: 'APP-SERVER-05',
        maxDowntime: 14,
        maxBudget: 35000
      }
    },
    {
      id: 'mixed-5',
      name: 'Security Patch - Partial Deployment',
      description: 'Some systems patched successfully, others pending',
      status: 'PARTIAL',
      statusColor: '#f59e0b',
      outcomeType: 'MIXED',
      data: {
        crisisType: 'UNAUTHORIZED_CHANGE' as CrisisType,
        severity: 'MEDIUM' as SeverityLevel,
        deviceName: 'SECURITY-CLUSTER',
        maxDowntime: 16,
        maxBudget: 38000
      }
    },
    // HUMAN_INTERVENTION scenarios (5)
    {
      id: 'intervention-1',
      name: 'Performance Degradation - Manual Override',
      description: 'System slowdown requiring human decision',
      status: 'PENDING',
      statusColor: '#3b82f6',
      outcomeType: 'HUMAN_INTERVENTION',
      data: {
        crisisType: 'PERFORMANCE_DEGRADATION' as CrisisType,
        severity: 'HIGH' as SeverityLevel,
        deviceName: 'APP-SERVER-03',
        maxDowntime: 25,
        maxBudget: 60000
      }
    },
    {
      id: 'intervention-2',
      name: 'Compliance Violation - Approval Needed',
      description: 'Regulatory compliance issue requiring authorization',
      status: 'PENDING',
      statusColor: '#3b82f6',
      outcomeType: 'HUMAN_INTERVENTION',
      data: {
        crisisType: 'UNAUTHORIZED_CHANGE' as CrisisType,
        severity: 'HIGH' as SeverityLevel,
        deviceName: 'AUDIT-SYSTEM-01',
        maxDowntime: 18,
        maxBudget: 70000
      }
    },
    {
      id: 'intervention-3',
      name: 'Budget Exceeded - Financial Approval',
      description: 'Recovery cost exceeds authorization limit',
      status: 'PENDING',
      statusColor: '#3b82f6',
      outcomeType: 'HUMAN_INTERVENTION',
      data: {
        crisisType: 'HARDWARE_FAILURE' as CrisisType,
        severity: 'MEDIUM' as SeverityLevel,
        deviceName: 'PRODUCTION-LINE-02',
        maxDowntime: 20,
        maxBudget: 95000
      }
    },
    {
      id: 'intervention-4',
      name: 'Strategic Decision - Business Impact',
      description: 'Recovery requires strategic business decision',
      status: 'PENDING',
      statusColor: '#3b82f6',
      outcomeType: 'HUMAN_INTERVENTION',
      data: {
        crisisType: 'PERFORMANCE_DEGRADATION' as CrisisType,
        severity: 'MEDIUM' as SeverityLevel,
        deviceName: 'ERP-INTEGRATION',
        maxDowntime: 30,
        maxBudget: 85000
      }
    },
    {
      id: 'intervention-5',
      name: 'Novel Failure Pattern - Expert Review',
      description: 'Unprecedented failure mode requiring expert analysis',
      status: 'PENDING',
      statusColor: '#3b82f6',
      outcomeType: 'HUMAN_INTERVENTION',
      data: {
        crisisType: 'COMMUNICATION_FAILURE' as CrisisType,
        severity: 'HIGH' as SeverityLevel,
        deviceName: 'IOT-GATEWAY-08',
        maxDowntime: 22,
        maxBudget: 65000
      }
    }
  ];

  // Configuration options
  crisisTypes: { value: CrisisType; label: string; icon: string }[] = [
    { value: 'MEMORY_LEAK', label: 'Memory Leak', icon: 'memory' },
    { value: 'CONFIGURATION_DRIFT', label: 'Configuration Drift', icon: 'settings' },
    { value: 'UNAUTHORIZED_CHANGE', label: 'Unauthorized Change', icon: 'security' },
    { value: 'COMMUNICATION_FAILURE', label: 'Communication Failure', icon: 'wifi_off' },
    { value: 'PERFORMANCE_DEGRADATION', label: 'Performance Issue', icon: 'speed' },
    { value: 'HARDWARE_FAILURE', label: 'Hardware Failure', icon: 'error' }
  ];

  severityLevels: { value: SeverityLevel; label: string; color: string }[] = [
    { value: 'LOW', label: 'Low', color: 'bg-green-100 text-green-800' },
    { value: 'MEDIUM', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'HIGH', label: 'High', color: 'bg-orange-100 text-orange-800' },
    { value: 'CRITICAL', label: 'Critical', color: 'bg-red-100 text-red-800' }
  ];

  complianceStandards: { value: ComplianceStandard; label: string; selected: boolean }[] = [
    { value: 'FDA_21_CFR_PART_11', label: 'FDA 21 CFR Part 11', selected: false },
    { value: 'ISO_27001', label: 'ISO 27001', selected: false },
    { value: 'IEC_62443', label: 'IEC 62443', selected: false },
    { value: 'NIST_CSF', label: 'NIST CSF', selected: false },
    { value: 'SOC2', label: 'SOC2', selected: false },
    { value: 'GxP', label: 'GxP', selected: false }
  ];

  // AI Agents that will be activated
  agents = [
    { name: 'ARIA', role: 'Master Orchestrator', icon: 'hub', description: 'Coordinates all agents and manages workflow' },
    { name: 'SENTINEL', role: 'Anomaly Detector', icon: 'radar', description: 'Real-time anomaly detection using ML' },
    { name: 'SHERLOCK', role: 'Forensic Analyst', icon: 'biotech', description: 'Root cause analysis and evidence collection' },
    { name: 'ATHENA', role: 'Recovery Strategist', icon: 'psychology', description: 'Strategy generation with risk analysis' },
    { name: 'NEXUS', role: 'Dependency Mapper', icon: 'device_hub', description: 'System dependency graph analysis' },
    { name: 'GUARDIAN', role: 'Compliance Officer', icon: 'verified_user', description: 'Regulatory compliance validation' },
    { name: 'EXECUTOR', role: 'Recovery Controller', icon: 'play_circle', description: 'Executes recovery with checkpoints' },
    { name: 'VERITAS', role: 'Validation Auditor', icon: 'fact_check', description: 'Post-recovery validation testing' }
  ];

  // Configuration values
  maxDowntimeMinutes = 0;
  maxBudget = 0;
  riskTolerance: 'CONSERVATIVE' | 'MODERATE' | 'AGGRESSIVE' | '' = '';
  requireManualApproval = false;
  playbackSpeed = 1;

  constructor(
    private orchestrationService: AgenticOrchestrationServiceR1,
    private mockDataService: AgenticMockDataServiceR1,
    private router: Router,
    private backendApi: BackendApiService
  ) {}

  ngOnInit(): void {
    // Load scenario structure but clear the fields - wait for user to select from demo data modal
    this.loadScenario(0);

    // Clear all the fields - wait for user to load demo data
    if (this.scenarioInput) {
      this.scenarioInput.crisisType = '' as CrisisType;
      this.scenarioInput.severity = '' as any;
      this.scenarioInput.name = '';
      this.scenarioInput.description = '';
      this.scenarioInput.affectedSystem.deviceName = '';
      this.scenarioInput.affectedSystem.deviceType = '' as any;
      this.scenarioInput.affectedSystem.location = '';
      this.scenarioInput.affectedSystem.criticality = '' as any;
    }
    this.maxDowntimeMinutes = 0;
    this.maxBudget = 0;

    // Subscribe to copilot updates
    this.orchestrationService.copilot$
      .pipe(takeUntil(this.destroy$))
      .subscribe(copilot => this.copilot = copilot);

    // Subscribe to autonomous mode
    this.orchestrationService.autonomousMode$
      .pipe(takeUntil(this.destroy$))
      .subscribe(mode => this.autonomousMode = mode);

    // Initialize enhanced data
    this.orchestrationService.initializeEnhancedData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadScenario(index: number): void {
    this.selectedScenarioIndex = index;
    this.scenarioInput = this.mockDataService.generateScenarioInput(index);
  }

  toggleComplianceStandard(standard: ComplianceStandard): void {
    const item = this.complianceStandards.find(s => s.value === standard);
    if (item) {
      item.selected = !item.selected;
    }
  }

  getSelectedComplianceStandards(): ComplianceStandard[] {
    return this.complianceStandards.filter(s => s.selected).map(s => s.value);
  }

  async launchAgenticWorkflow(): Promise<void> {
    if (!this.scenarioInput) return;

    // Update scenario input with user configuration
    this.scenarioInput.parameters.maxDowntimeMinutes = this.maxDowntimeMinutes;
    this.scenarioInput.parameters.maxBudget = this.maxBudget;
    this.scenarioInput.parameters.riskTolerance = this.riskTolerance as any;
    this.scenarioInput.parameters.requireManualApproval = this.requireManualApproval;
    this.scenarioInput.constraints.requiredCompliance = this.getSelectedComplianceStandards();

    // Set playback speed
    this.orchestrationService.setPlaybackSpeed(this.playbackSpeed);

    try {
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      await firstValueFrom(
        this.backendApi.saveScenarioSubmission(
          'scenario1-r',
          this.scenarioInput,
          currentUser?.email
        )
      );
    } catch (error) {
      console.error('Failed to persist scenario1-r submission:', error);
    }

    // Start the workflow
    this.orchestrationService.startWorkflow(this.scenarioInput);

    // Navigate to orchestra view
    this.router.navigate(['/scenario1-r/orchestra']);
  }

  getSeverityClass(severity: SeverityLevel): string {
    const level = this.severityLevels.find(s => s.value === severity);
    return level?.color || '';
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  }

  // Copilot interactions
  onCopilotMessage(message: string): void {
    this.orchestrationService.sendCopilotMessage(message);
  }

  onCopilotAction(action: CopilotAction): void {
    if (action.type === 'NAVIGATE') {
      this.router.navigate([action.target]);
    } else if (action.type === 'EXECUTE') {
      if (action.target === 'launch_workflow') {
        this.launchAgenticWorkflow();
      }
    }
  }

  onProactiveModeChanged(enabled: boolean): void {
    // Handle proactive mode toggle
    console.log('Proactive mode:', enabled);
  }

  toggleAutonomousMode(): void {
    this.orchestrationService.toggleAutonomousMode(!this.autonomousMode.enabled);
  }

  // Demo data methods
  openDemoDataModal(): void {
    this.showDemoDataModal = true;
    // Freeze background
    document.body.style.overflow = 'hidden';
  }

  closeDemoDataModal(): void {
    this.showDemoDataModal = false;
    // Unfreeze background
    document.body.style.overflow = '';
  }

  loadDemoData(option: any): void {
    // Prevent multiple rapid clicks
    if (this.isLoadingDemoData) {
      console.log('Already loading demo data, ignoring click');
      return;
    }

    console.log('Loading demo data:', option.name);
    this.isLoadingDemoData = true;

    // Load fresh scenario data for the selected index
    const scenarioMapping: { [key: string]: number } = {
      'accepted-1': 0,  // PLC Memory Leak
      'accepted-2': 1,  // Configuration Drift
      'accepted-3': 0,  // Performance Optimization
      'accepted-4': 1,  // Network Latency
      'accepted-5': 1,  // Sensor Calibration
      'rejected-1': 2,  // Unauthorized Access
      'rejected-2': 0,  // Hardware Failure
      'rejected-3': 2,  // Data Corruption
      'rejected-4': 0,  // Power System
      'rejected-5': 1,  // Firmware Corruption
      'mixed-1': 1,     // Communication Failure
      'mixed-2': 1,     // Multi-Device Sync
      'mixed-3': 0,     // Redundancy Failover
      'mixed-4': 0,     // Memory Leak
      'mixed-5': 2,     // Security Patch
      'intervention-1': 2,  // Performance Degradation
      'intervention-2': 2,  // Compliance Violation
      'intervention-3': 0,  // Budget Exceeded
      'intervention-4': 1,  // Strategic Decision
      'intervention-5': 1   // Novel Failure
    };

    const scenarioIndex = scenarioMapping[option.id] || 0;
    this.loadScenario(scenarioIndex);

    // Update scenario input with demo data immediately (loadScenario is synchronous)
    if (!this.scenarioInput) {
      console.error('scenarioInput is null after loadScenario');
      this.isLoadingDemoData = false;
      return;
    }

    console.log('Updating scenario with demo data');
    this.scenarioInput.crisisType = option.data.crisisType;
    this.scenarioInput.severity = option.data.severity;
    this.scenarioInput.affectedSystem.deviceName = option.data.deviceName;
    this.maxDowntimeMinutes = option.data.maxDowntime;
    this.maxBudget = option.data.maxBudget;

    // Mark as loaded to show the data sections
    this.isDemoDataLoaded = true;

    console.log('Closing modal');
    // Close modal
    this.closeDemoDataModal();

    // Reset loading flag
    this.isLoadingDemoData = false;

    console.log(`Demo data loaded successfully: ${option.name}`);
  }

  // Filter demo data by outcome type
  getFilteredDemoData(): any[] {
    if (this.selectedOutcomeFilter === 'ALL') {
      return this.demoDataOptions;
    }
    return this.demoDataOptions.filter(option => option.outcomeType === this.selectedOutcomeFilter);
  }

  // Set outcome filter
  setOutcomeFilter(filter: string): void {
    this.selectedOutcomeFilter = filter;
  }

  // Get count for each outcome type
  getOutcomeCount(outcomeType: string): number {
    if (outcomeType === 'ALL') {
      return this.demoDataOptions.length;
    }
    return this.demoDataOptions.filter(option => option.outcomeType === outcomeType).length;
  }
}
