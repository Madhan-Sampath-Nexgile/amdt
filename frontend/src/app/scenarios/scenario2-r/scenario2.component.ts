import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { firstValueFrom } from 'rxjs';

import { LayoutService } from '../../core/services/layout.service';
import { BackendApiService } from '../../core/services/backend-api.service';
import { Scenario2DataServiceR2 } from './services/scenario2-data.service';
import {
  AIAgent, AgentStatus, AgentMessage, MessageRole,
  OrchestrationPlan, RAGQuery, RetrievedDocument, KnowledgeNode,
  GeneratedDocument, DocumentStatus, ComplianceCheck, ComplianceStatus,
  RiskAssessment, RiskLevel, FailureMode, AuditEntry, ApprovalWorkflow,
  ChangeRequest, ChangeType, SystemMetrics, ProcessingTimeline, SCREEN_CONFIG,
  ToolCall, ToolType, AgentCommunication,
  // Industry 4.0 Agentic Enhancements
  AgentCollaboration, CollaborationType, AutonomousDecision, DecisionType,
  SelfHealingAction, SelfHealingTrigger, DigitalTwinState, AnomalyDetection,
  AnomalyType, PredictiveInsight, InsightType, SupplyChainImpact,
  EnvironmentalData, EnhancedResults
} from './models/scenario2.models';

@Component({
  selector: 'app-scenario2-r2',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './scenario2.component.html',
  styleUrls: ['./scenario2.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Scenario2R2Component implements OnInit, OnDestroy {
  // Screen navigation
  currentScreen = 1;
  totalScreens = 7;
  screens = SCREEN_CONFIG;

  // State
  agents: AIAgent[] = [];
  messages: AgentMessage[] = [];
  orchestrationPlan?: OrchestrationPlan;
  changeRequest?: ChangeRequest;
  documents: GeneratedDocument[] = [];
  complianceChecks: ComplianceCheck[] = [];
  riskAssessment?: RiskAssessment;
  approvalWorkflow?: ApprovalWorkflow;
  auditTrail: AuditEntry[] = [];
  timeline: ProcessingTimeline[] = [];
  metrics?: SystemMetrics;
  ragQueries: RAGQuery[] = [];
  knowledgeGraph: KnowledgeNode[] = [];

  // Form
  changeForm!: FormGroup;
  changeTypes = Object.values(ChangeType);
  riskLevels = Object.values(RiskLevel);

  // UI state
  isProcessing = false;
  selectedAgent?: AIAgent;
  selectedDocument?: GeneratedDocument;
  expandedAuditEntry?: string;
  showDemoDataModal = false;
  selectedOutcomeFilter: string = 'all';

  // Agent Activity Filter
  activityFilter: 'agents' | 'tools' | 'communications' = 'agents';
  toolCalls: ToolCall[] = [];
  agentCommunications: AgentCommunication[] = [];

  // Signature form
  signaturePassword = '';
  signatureMfaCode = '';
  signatureComment = '';

  // Demo Data Scenarios
  demoDataScenarios = [
    // ==================== APPROVED SCENARIOS ====================
    {
      id: 'accepted-routine',
      name: 'Routine Parameter Change - Standard Approval',
      description: 'Low-risk parameter adjustment with complete documentation',
      status: 'Approved',
      statusClass: 'approved',
      data: {
        equipmentId: 'PLC-LINE-02',
        equipmentName: 'Packaging Line Controller - Allen Bradley',
        changeType: ChangeType.PARAMETER_MODIFICATION,
        title: 'Temperature Setpoint Adjustment',
        description: 'Minor temperature setpoint adjustment from 65°C to 68°C for improved sealing quality based on quality control feedback.',
        technicalDetails: 'Parameter TAG_TEMP_SP adjusted from 65.0 to 68.0. PID parameters remain unchanged. No impact to critical process parameters.',
        priority: 'low',
        gxpImpact: false,
        productImpact: 'indirect',
        patientSafetyRisk: RiskLevel.LOW,
        productQualityRisk: RiskLevel.LOW,
        dataIntegrityRisk: RiskLevel.LOW,
        regulatoryRisk: RiskLevel.LOW,
        justification: 'Non-GxP equipment. Quality improvement with minimal risk profile.'
      }
    },
    {
      id: 'rejected-high-risk',
      name: 'Critical System Change - Insufficient Documentation',
      description: 'High-risk change missing key safety validations',
      status: 'Rejected',
      statusClass: 'rejected',
      data: {
        equipmentId: 'REACTOR-01',
        equipmentName: 'Primary Synthesis Reactor - GxP Critical',
        changeType: ChangeType.SOFTWARE_UPDATE,
        title: 'Control System Firmware Upgrade',
        description: 'Upgrade reactor control firmware to enable advanced process monitoring capabilities.',
        technicalDetails: 'Firmware upgrade from v2.3 to v3.1. Includes new PID tuning algorithm and enhanced alarm management.',
        priority: 'critical',
        gxpImpact: true,
        productImpact: 'direct',
        patientSafetyRisk: RiskLevel.HIGH,
        productQualityRisk: RiskLevel.HIGH,
        dataIntegrityRisk: RiskLevel.HIGH,
        regulatoryRisk: RiskLevel.HIGH,
        justification: 'Insufficient risk assessment. Missing validation protocol for critical GxP system.'
      }
    },
    {
      id: 'mixed-outcomes',
      name: 'Multi-Line Configuration - Partial Approval',
      description: 'Some changes approved, others require revision',
      status: 'Mixed',
      statusClass: 'mixed',
      data: {
        equipmentId: 'PLC-LINE-03',
        equipmentName: 'Assembly Line Controller - Siemens S7-1500',
        changeType: ChangeType.CONFIGURATION,
        title: 'Production Line Speed Optimization',
        description: 'Increase production line speed from 120 units/min to 150 units/min across three process stations.',
        technicalDetails: 'Station 1: Speed increased to 155 u/min. Station 2: Speed maintained at 120 u/min (requires mechanical upgrade). Station 3: Speed increased to 145 u/min.',
        priority: 'high',
        gxpImpact: true,
        productImpact: 'direct',
        patientSafetyRisk: RiskLevel.MEDIUM,
        productQualityRisk: RiskLevel.MEDIUM,
        dataIntegrityRisk: RiskLevel.MEDIUM,
        regulatoryRisk: RiskLevel.MEDIUM,
        justification: 'Mixed risk profile. Station 1 and 3 approved with validation. Station 2 requires mechanical assessment before implementation.'
      }
    },
    {
      id: 'human-intervention',
      name: 'Novel Process Change - Expert Review Required',
      description: 'AI uncertain - requires human SME evaluation',
      status: 'Human Review',
      statusClass: 'review',
      data: {
        equipmentId: 'AUTOCLAVE-05',
        equipmentName: 'Sterilization Autoclave - FDA Validated',
        changeType: ChangeType.PARAMETER_MODIFICATION,
        title: 'Novel Sterilization Cycle Implementation',
        description: 'Implement new rapid sterilization cycle using advanced hydrogen peroxide vaporization method not previously validated in facility.',
        technicalDetails: 'New cycle: H2O2 concentration 6%, exposure time 45 min, temperature 55°C. Differs from existing validated cycles (steam sterilization).',
        priority: 'high',
        gxpImpact: true,
        productImpact: 'direct',
        patientSafetyRisk: RiskLevel.HIGH,
        productQualityRisk: RiskLevel.MEDIUM,
        dataIntegrityRisk: RiskLevel.MEDIUM,
        regulatoryRisk: RiskLevel.HIGH,
        justification: 'Novel technology requires expert microbiologist review, process validation studies, and regulatory pre-approval assessment.'
      }
    },
    {
      id: 'accepted-emergency',
      name: 'Emergency Safety Fix - Expedited Approval',
      description: 'Critical safety issue - fast-track approval granted',
      status: 'Approved',
      statusClass: 'approved',
      data: {
        equipmentId: 'SAFETY-SYS-01',
        equipmentName: 'Emergency Shutdown System - Safety Critical',
        changeType: ChangeType.HARDWARE_REPLACEMENT,
        title: 'Emergency Stop System Sensor Replacement',
        description: 'Replace failing emergency stop sensor that triggered two false alarms. Safety-critical component requires immediate replacement per safety protocol.',
        technicalDetails: 'Replace Pilz PSEN sensor (S/N: 45782) with identical certified replacement. Pre-validated component from qualified supplier.',
        priority: 'critical',
        gxpImpact: true,
        productImpact: 'indirect',
        patientSafetyRisk: RiskLevel.HIGH,
        productQualityRisk: RiskLevel.LOW,
        dataIntegrityRisk: RiskLevel.LOW,
        regulatoryRisk: RiskLevel.MEDIUM,
        justification: 'Emergency safety repair. Like-for-like replacement with pre-validated component. Retrospective documentation acceptable per deviation protocol.'
      }
    },
    {
      id: 'rejected-incomplete',
      name: 'Incomplete Change Request - Missing Information',
      description: 'Insufficient technical details and risk assessment',
      status: 'Rejected',
      statusClass: 'rejected',
      data: {
        equipmentId: 'MIXER-07',
        equipmentName: 'Blending System - Production',
        changeType: ChangeType.PARAMETER_MODIFICATION,
        title: 'Mixing Speed Adjustment',
        description: 'Increase mixing speed for faster batch processing.',
        technicalDetails: 'Speed increase requested but exact parameters not specified.',
        priority: 'medium',
        gxpImpact: true,
        productImpact: 'direct',
        patientSafetyRisk: RiskLevel.MEDIUM,
        productQualityRisk: RiskLevel.MEDIUM,
        dataIntegrityRisk: RiskLevel.LOW,
        regulatoryRisk: RiskLevel.MEDIUM,
        justification: 'Incomplete information. Missing: exact parameter values, engineering justification, quality impact assessment, validation approach.'
      }
    },
    // Additional Approved Scenarios
    {
      id: 'accepted-software-patch',
      name: 'Security Patch - Approved Implementation',
      description: 'Critical security update for HMI system',
      status: 'Approved',
      statusClass: 'approved',
      data: {
        equipmentId: 'HMI-CTRL-01',
        equipmentName: 'Human Machine Interface - Wonderware',
        changeType: ChangeType.SOFTWARE_UPDATE,
        title: 'Security Patch Installation',
        description: 'Install security patch to address CVE-2024-1234 vulnerability in HMI software. This patch fixes authentication bypass issue.',
        technicalDetails: 'Patch version SP-2024-03-A. Affects authentication module only. No functional changes to production operations.',
        priority: 'high',
        gxpImpact: true,
        productImpact: 'none',
        patientSafetyRisk: RiskLevel.LOW,
        productQualityRisk: RiskLevel.LOW,
        dataIntegrityRisk: RiskLevel.MEDIUM,
        regulatoryRisk: RiskLevel.LOW,
        justification: 'Security patch is pre-validated by vendor. No impact to GxP functions. Addresses cybersecurity compliance requirement.'
      }
    },
    {
      id: 'accepted-calibration',
      name: 'Routine Calibration - Standard Process',
      description: 'Annual calibration of temperature sensors',
      status: 'Approved',
      statusClass: 'approved',
      data: {
        equipmentId: 'SENSOR-TEMP-05',
        equipmentName: 'Temperature Sensor Array - RTD Pt100',
        changeType: ChangeType.CALIBRATION,
        title: 'Annual Temperature Sensor Calibration',
        description: 'Perform annual calibration of temperature sensors per SOP-CAL-012. Calibration against NIST-traceable standards.',
        technicalDetails: 'Calibration range: 0-150°C. Accuracy ±0.1°C. NIST-traceable reference standard used.',
        priority: 'medium',
        gxpImpact: true,
        productImpact: 'indirect',
        patientSafetyRisk: RiskLevel.LOW,
        productQualityRisk: RiskLevel.LOW,
        dataIntegrityRisk: RiskLevel.LOW,
        regulatoryRisk: RiskLevel.LOW,
        justification: 'Routine calibration per established SOP. Maintains measurement system accuracy within validated range.'
      }
    },
    {
      id: 'accepted-configuration',
      name: 'Alarm Threshold Update - Approved',
      description: 'Optimize alarm thresholds based on process data',
      status: 'Approved',
      statusClass: 'approved',
      data: {
        equipmentId: 'SCADA-SYS-01',
        equipmentName: 'SCADA System - Siemens WinCC',
        changeType: ChangeType.CONFIGURATION,
        title: 'Process Alarm Threshold Optimization',
        description: 'Update alarm thresholds for pressure and temperature based on 6-month process capability study. Reduces nuisance alarms while maintaining safety margins.',
        technicalDetails: 'Pressure alarm: 85 PSI → 90 PSI (high), Temperature alarm: 75°C → 78°C (high). Based on statistical analysis showing 3-sigma capability.',
        priority: 'medium',
        gxpImpact: true,
        productImpact: 'indirect',
        patientSafetyRisk: RiskLevel.LOW,
        productQualityRisk: RiskLevel.LOW,
        dataIntegrityRisk: RiskLevel.LOW,
        regulatoryRisk: RiskLevel.LOW,
        justification: 'Data-driven alarm optimization. Safety margins maintained above critical process parameters.'
      }
    },
    {
      id: 'accepted-hardware-upgrade',
      name: 'Hardware Upgrade - Pre-Validated Component',
      description: 'Replace aging PLC processor with newer model',
      status: 'Approved',
      statusClass: 'approved',
      data: {
        equipmentId: 'PLC-MAIN-04',
        equipmentName: 'Main Production PLC - Siemens S7-300',
        changeType: ChangeType.HARDWARE_REPLACEMENT,
        title: 'PLC Processor Upgrade to S7-1500',
        description: 'Upgrade from legacy S7-300 to S7-1500 processor. Maintains backward compatibility with existing program. Improved performance and reliability.',
        technicalDetails: 'Migration from CPU 315-2DP to CPU 1515-2 PN. Program converted using TIA Portal migration tool. All I/O addresses preserved.',
        priority: 'high',
        gxpImpact: true,
        productImpact: 'none',
        patientSafetyRisk: RiskLevel.MEDIUM,
        productQualityRisk: RiskLevel.MEDIUM,
        dataIntegrityRisk: RiskLevel.LOW,
        regulatoryRisk: RiskLevel.MEDIUM,
        justification: 'Vendor-supported migration path. Pre-validated migration process. Maintains functional equivalence.'
      }
    },
    // Additional Rejected Scenarios
    {
      id: 'rejected-untested',
      name: 'Unvalidated Software - Rejected',
      description: 'Attempt to deploy untested custom software',
      status: 'Rejected',
      statusClass: 'rejected',
      data: {
        equipmentId: 'DATA-SYS-03',
        equipmentName: 'Data Acquisition System - Custom',
        changeType: ChangeType.SOFTWARE_UPDATE,
        title: 'Deploy Custom Data Export Module',
        description: 'Install custom-developed data export module for regulatory submissions.',
        technicalDetails: 'Python-based export tool. No validation documentation provided. No testing evidence.',
        priority: 'medium',
        gxpImpact: true,
        productImpact: 'direct',
        patientSafetyRisk: RiskLevel.MEDIUM,
        productQualityRisk: RiskLevel.MEDIUM,
        dataIntegrityRisk: RiskLevel.HIGH,
        regulatoryRisk: RiskLevel.HIGH,
        justification: 'Rejected: No validation protocol, no testing evidence, no development documentation. Violates GAMP 5 Category 5 requirements.'
      }
    },
    {
      id: 'rejected-unauthorized',
      name: 'Unauthorized Change - Rejected',
      description: 'Change submitted without proper approval authority',
      status: 'Rejected',
      statusClass: 'rejected',
      data: {
        equipmentId: 'CLEANROOM-ENV-02',
        equipmentName: 'Cleanroom Environmental System',
        changeType: ChangeType.CONFIGURATION,
        title: 'Modify Air Change Rate Settings',
        description: 'Reduce air change rate to save energy costs.',
        technicalDetails: 'Reduce from 20 ACH to 15 ACH in ISO Class 7 area.',
        priority: 'low',
        gxpImpact: true,
        productImpact: 'direct',
        patientSafetyRisk: RiskLevel.HIGH,
        productQualityRisk: RiskLevel.HIGH,
        dataIntegrityRisk: RiskLevel.LOW,
        regulatoryRisk: RiskLevel.HIGH,
        justification: 'Rejected: Submitted by unauthorized personnel. Violates validated cleanroom classification. No engineering study provided.'
      }
    },
    {
      id: 'rejected-no-backup',
      name: 'No Rollback Plan - Rejected',
      description: 'Critical change without recovery procedure',
      status: 'Rejected',
      statusClass: 'rejected',
      data: {
        equipmentId: 'DATABASE-PROD-01',
        equipmentName: 'Production Database Server - SQL Server',
        changeType: ChangeType.SOFTWARE_UPDATE,
        title: 'Database Schema Modification',
        description: 'Modify production database schema to add new data fields.',
        technicalDetails: 'Add columns to batch_records table. No backup procedure defined. No rollback script provided.',
        priority: 'high',
        gxpImpact: true,
        productImpact: 'direct',
        patientSafetyRisk: RiskLevel.MEDIUM,
        productQualityRisk: RiskLevel.MEDIUM,
        dataIntegrityRisk: RiskLevel.CRITICAL,
        regulatoryRisk: RiskLevel.HIGH,
        justification: 'Rejected: No backup strategy, no rollback procedure, no data migration validation plan. Unacceptable risk to data integrity.'
      }
    },
    {
      id: 'rejected-vendor-unsupported',
      name: 'Unsupported Modification - Rejected',
      description: 'Modification not supported by equipment vendor',
      status: 'Rejected',
      statusClass: 'rejected',
      data: {
        equipmentId: 'CHROMATOGRAPHY-01',
        equipmentName: 'HPLC System - Waters Alliance',
        changeType: ChangeType.CONFIGURATION,
        title: 'Custom Flow Rate Programming',
        description: 'Implement custom flow rate control algorithm beyond standard software capabilities.',
        technicalDetails: 'Modify embedded firmware to implement custom flow control. Vendor documentation does not support this modification.',
        priority: 'medium',
        gxpImpact: true,
        productImpact: 'direct',
        patientSafetyRisk: RiskLevel.MEDIUM,
        productQualityRisk: RiskLevel.HIGH,
        dataIntegrityRisk: RiskLevel.MEDIUM,
        regulatoryRisk: RiskLevel.HIGH,
        justification: 'Rejected: Modification not supported by vendor. Voids warranty and support agreement. Creates unvalidatable system state.'
      }
    },
    {
      id: 'rejected-compliance-gap',
      name: 'Compliance Gap Identified - Rejected',
      description: 'Change violates 21 CFR Part 11 requirements',
      status: 'Rejected',
      statusClass: 'rejected',
      data: {
        equipmentId: 'MES-SYSTEM-01',
        equipmentName: 'Manufacturing Execution System',
        changeType: ChangeType.SOFTWARE_UPDATE,
        title: 'Disable Audit Trail Feature',
        description: 'Disable audit trail logging to improve system performance.',
        technicalDetails: 'Turn off audit trail feature in MES configuration. Expected 15% performance improvement.',
        priority: 'low',
        gxpImpact: true,
        productImpact: 'direct',
        patientSafetyRisk: RiskLevel.LOW,
        productQualityRisk: RiskLevel.LOW,
        dataIntegrityRisk: RiskLevel.CRITICAL,
        regulatoryRisk: RiskLevel.CRITICAL,
        justification: 'Rejected: Direct violation of 21 CFR Part 11.10(e) audit trail requirements. Not acceptable under any circumstances.'
      }
    },
    // Additional Mixed Outcome Scenarios
    {
      id: 'mixed-phased-approval',
      name: 'Phased Implementation - Partial Approval',
      description: 'Multi-phase project with conditional approvals',
      status: 'Mixed',
      statusClass: 'mixed',
      data: {
        equipmentId: 'FACILITY-UPGRADE-01',
        equipmentName: 'Facility Automation Upgrade Project',
        changeType: ChangeType.CONFIGURATION,
        title: 'Facility-Wide SCADA System Upgrade',
        description: 'Upgrade SCADA system across three production areas. Phase 1 approved, Phase 2 requires additional validation, Phase 3 deferred.',
        technicalDetails: 'Phase 1 (Non-GxP areas): Approved for implementation. Phase 2 (GxP areas): Requires IQ/OQ completion. Phase 3 (New features): Requires risk assessment.',
        priority: 'high',
        gxpImpact: true,
        productImpact: 'direct',
        patientSafetyRisk: RiskLevel.MEDIUM,
        productQualityRisk: RiskLevel.MEDIUM,
        dataIntegrityRisk: RiskLevel.MEDIUM,
        regulatoryRisk: RiskLevel.MEDIUM,
        justification: 'Mixed approval: Non-GxP areas ready for implementation. GxP areas require additional validation before proceeding.'
      }
    },
    {
      id: 'mixed-conditional-approval',
      name: 'Conditional Approval - Mitigation Required',
      description: 'Approved with mandatory risk mitigations',
      status: 'Mixed',
      statusClass: 'mixed',
      data: {
        equipmentId: 'REACTOR-CTRL-02',
        equipmentName: 'Reaction Control System - Emerson DeltaV',
        changeType: ChangeType.PARAMETER_MODIFICATION,
        title: 'Temperature Control Loop Tuning',
        description: 'Retune temperature control PID parameters for improved stability. Approved with enhanced monitoring requirement.',
        technicalDetails: 'PID tuning: Kp=3.5→4.2, Ki=1.2→1.5, Kd=0.8→0.6. Requires 24/7 monitoring for first 10 batches.',
        priority: 'high',
        gxpImpact: true,
        productImpact: 'direct',
        patientSafetyRisk: RiskLevel.MEDIUM,
        productQualityRisk: RiskLevel.MEDIUM,
        dataIntegrityRisk: RiskLevel.LOW,
        regulatoryRisk: RiskLevel.MEDIUM,
        justification: 'Conditional approval: Proceed with implementation under enhanced monitoring protocol. Mandatory review after 10 batches.'
      }
    },
    // Additional Human Review Scenarios
    {
      id: 'human-review-novel-technology',
      name: 'Novel Technology - Expert Panel Review',
      description: 'New technology requiring SME evaluation',
      status: 'Human Review',
      statusClass: 'review',
      data: {
        equipmentId: 'INSPECTION-AI-01',
        equipmentName: 'AI-Powered Visual Inspection System',
        changeType: ChangeType.SOFTWARE_UPDATE,
        title: 'Deploy AI-Based Defect Detection',
        description: 'Implement machine learning-based visual inspection system for product quality assessment. First-of-kind deployment in facility.',
        technicalDetails: 'Convolutional neural network (CNN) model trained on 50,000 images. 98.5% accuracy in testing. Real-time inference at 60 FPS.',
        priority: 'high',
        gxpImpact: true,
        productImpact: 'direct',
        patientSafetyRisk: RiskLevel.MEDIUM,
        productQualityRisk: RiskLevel.MEDIUM,
        dataIntegrityRisk: RiskLevel.MEDIUM,
        regulatoryRisk: RiskLevel.HIGH,
        justification: 'Novel AI/ML technology requires expert panel review. Regulatory precedent unclear. Risk-benefit analysis by quality SMEs needed.'
      }
    },
    {
      id: 'human-review-regulatory-uncertainty',
      name: 'Regulatory Uncertainty - Legal Review',
      description: 'Unclear regulatory pathway requires legal assessment',
      status: 'Human Review',
      statusClass: 'review',
      data: {
        equipmentId: 'DATA-CLOUD-01',
        equipmentName: 'Cloud-Based Data Storage System',
        changeType: ChangeType.CONFIGURATION,
        title: 'Migrate GxP Data to Cloud Storage',
        description: 'Migrate electronic batch records to FDA-compliant cloud platform. Regulatory guidance interpretation required.',
        technicalDetails: 'AWS GovCloud deployment. 21 CFR Part 11 compliant infrastructure. Data residency in US East region. Encryption at rest and in transit.',
        priority: 'high',
        gxpImpact: true,
        productImpact: 'direct',
        patientSafetyRisk: RiskLevel.LOW,
        productQualityRisk: RiskLevel.LOW,
        dataIntegrityRisk: RiskLevel.MEDIUM,
        regulatoryRisk: RiskLevel.HIGH,
        justification: 'Regulatory interpretation required: Cloud storage compliance with 21 CFR Part 11. Legal and QA review of vendor qualification approach.'
      }
    },
    {
      id: 'human-review-business-impact',
      name: 'High Business Impact - Executive Review',
      description: 'Significant business implications require C-level decision',
      status: 'Human Review',
      statusClass: 'review',
      data: {
        equipmentId: 'PRODUCTION-LINE-A',
        equipmentName: 'Primary Production Line - Complete System',
        changeType: ChangeType.CONFIGURATION,
        title: 'Production Line Capacity Increase',
        description: 'Increase production line speed by 35% to meet market demand. Requires significant capital investment and validation effort.',
        technicalDetails: 'Speed increase from 120 to 162 units/min. Requires mechanical upgrades, PLC programming changes, and full revalidation. Estimated cost: $2.5M, timeline: 6 months.',
        priority: 'critical',
        gxpImpact: true,
        productImpact: 'direct',
        patientSafetyRisk: RiskLevel.MEDIUM,
        productQualityRisk: RiskLevel.MEDIUM,
        dataIntegrityRisk: RiskLevel.LOW,
        regulatoryRisk: RiskLevel.MEDIUM,
        justification: 'Business case review required: $2.5M investment, 6-month timeline, supply chain impact. Executive approval needed for resource allocation.'
      }
    },
    {
      id: 'human-review-precedent-setting',
      name: 'Precedent-Setting Change - Policy Review',
      description: 'Change establishes new precedent requiring policy update',
      status: 'Human Review',
      statusClass: 'review',
      data: {
        equipmentId: 'QUALITY-LAB-01',
        equipmentName: 'Quality Control Laboratory System',
        changeType: ChangeType.SOFTWARE_UPDATE,
        title: 'Implement Continuous Verification Approach',
        description: 'Replace periodic equipment qualification with continuous verification model per new FDA guidance. First implementation of this approach in company.',
        technicalDetails: 'Real-time statistical process control replacing quarterly OQ. Automated trending and alert generation. Requires new SOPs and training program.',
        priority: 'high',
        gxpImpact: true,
        productImpact: 'indirect',
        patientSafetyRisk: RiskLevel.LOW,
        productQualityRisk: RiskLevel.MEDIUM,
        dataIntegrityRisk: RiskLevel.LOW,
        regulatoryRisk: RiskLevel.MEDIUM,
        justification: 'Precedent-setting change: Establishes continuous verification approach. Quality policy update required. Training and SOP implications for entire organization.'
      }
    }
  ];

  // Industry 4.0 Agentic Enhancements
  agentCollaborations: AgentCollaboration[] = [];
  autonomousDecisions: AutonomousDecision[] = [];
  selfHealingActions: SelfHealingAction[] = [];
  digitalTwinState?: DigitalTwinState;
  anomalyDetections: AnomalyDetection[] = [];
  predictiveInsights: PredictiveInsight[] = [];
  supplyChainImpact?: SupplyChainImpact;
  environmentalData: EnvironmentalData[] = [];
  enhancedResults?: EnhancedResults;
  selectedCollaboration?: AgentCollaboration;
  selectedDecision?: AutonomousDecision;
  selectedAnomaly?: AnomalyDetection;
  showAgenticPanel = true;

  // Cleanup
  private destroy$ = new Subject<void>();

  // Layout state
  sidebarOpen = true;

  // Enums for template
  AgentStatus = AgentStatus;
  MessageRole = MessageRole;
  DocumentStatus = DocumentStatus;
  ComplianceStatus = ComplianceStatus;
  RiskLevel = RiskLevel;
  CollaborationType = CollaborationType;
  DecisionType = DecisionType;
  SelfHealingTrigger = SelfHealingTrigger;
  AnomalyType = AnomalyType;
  InsightType = InsightType;
  Math = Math; // Helper for template calculations

  constructor(
    private dataService: Scenario2DataServiceR2,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private layoutService: LayoutService,
    private backendApi: BackendApiService
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    this.subscribeToData();
    this.loadInitialData();
    this.subscribeToSidebarState();
  }

  private subscribeToSidebarState(): void {
    this.layoutService.sidebarOpen$
      .pipe(takeUntil(this.destroy$))
      .subscribe((isOpen: boolean) => {
        this.sidebarOpen = isOpen;
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    // Ensure background scroll is restored
    document.body.style.overflow = '';
  }

  // ==================== INITIALIZATION ====================

  private initForm(): void {
    this.changeForm = this.fb.group({
      equipmentId: ['', Validators.required],
      equipmentName: ['', Validators.required],
      changeType: ['', Validators.required],
      title: ['', Validators.required],
      description: ['', [Validators.required, Validators.minLength(50)]],
      technicalDetails: ['', Validators.required],
      priority: ['', Validators.required],
      gxpImpact: [false],
      productImpact: ['', Validators.required],
      patientSafetyRisk: ['', Validators.required],
      productQualityRisk: ['', Validators.required],
      dataIntegrityRisk: ['', Validators.required],
      regulatoryRisk: ['', Validators.required],
      justification: ['', Validators.required]
    });
  }

  private subscribeToData(): void {
    this.dataService.getAgents()
      .pipe(takeUntil(this.destroy$))
      .subscribe(agents => {
        this.agents = agents;
        this.cdr.markForCheck();
      });

    this.dataService.getMessages()
      .pipe(takeUntil(this.destroy$))
      .subscribe(messages => {
        this.messages = messages;

        // Extract tool calls from messages
        this.toolCalls = messages
          .filter(msg => msg.toolCall !== undefined)
          .map(msg => msg.toolCall!);

        this.cdr.markForCheck();
      });

    this.dataService.getTimeline()
      .pipe(takeUntil(this.destroy$))
      .subscribe(timeline => {
        this.timeline = timeline;
        this.cdr.markForCheck();
      });

    // Subscribe to agent communications as they happen
    this.dataService.getCommunications()
      .pipe(takeUntil(this.destroy$))
      .subscribe(communication => {
        this.agentCommunications.push(communication);
        this.cdr.markForCheck();
      });

    this.dataService.getState()
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        this.orchestrationPlan = state.orchestrationPlan;
        this.isProcessing = state.isProcessing;
        this.metrics = state.metrics;
        this.auditTrail = state.auditTrail;
        if (state.changeRequest) {
          this.changeRequest = state.changeRequest;
        }
        this.cdr.markForCheck();
      });
  }

  private loadInitialData(): void {
    this.metrics = {
      totalChangesProcessed: 1247,
      documentsGenerated: 8934,
      averageProcessingTime: 18.5,
      complianceRate: 98.7,
      firstPassApprovalRate: 94.2,
      auditFindingsReduction: 86,
      costSavings: 2847500,
      timeSavingsHours: 31420,
      activeAgents: 7,
      totalTokensUsed: 0,
      estimatedLLMCost: 0
    };

    // Initialize empty arrays - will be populated during orchestration
    this.toolCalls = [];
    this.agentCommunications = [];

    // Note: Tool calls and communications will be populated dynamically
    // as agents execute during the orchestration process

    this.cdr.markForCheck();
  }

  private initializeMockToolCalls(): void {
    this.toolCalls = [
      {
        id: 'tc-001',
        toolType: ToolType.REGULATORY_SEARCH,
        toolName: 'FDA 21 CFR Part 11 Search',
        input: {
          query: 'validation requirements for production system changes',
          regulations: ['FDA 21 CFR Part 11', 'EU GMP Annex 11'],
          changeType: 'parameter_modification'
        },
        output: {
          sections: [
            { regulation: 'FDA 21 CFR Part 11.10', content: 'Validation of systems to ensure accuracy, reliability...' },
            { regulation: 'FDA 21 CFR Part 11.50', content: 'Signature manifestations must contain...' }
          ],
          relevanceScore: 0.94,
          totalResults: 12
        },
        status: 'success',
        durationMs: 2847
      },
      {
        id: 'tc-002',
        toolType: ToolType.DOCUMENT_RETRIEVAL,
        toolName: 'Historical Template Retrieval',
        input: {
          documentType: 'validation_protocol',
          equipment: 'PLC-LINE-03',
          changeType: 'parameter_modification',
          similarity_threshold: 0.85
        },
        output: {
          templates: [
            { id: 'VP-2024-087', title: 'Temperature Parameter Validation', similarity: 0.92 },
            { id: 'VP-2024-063', title: 'PLC Parameter Change Protocol', similarity: 0.88 }
          ],
          totalFound: 8,
          averageSimilarity: 0.87
        },
        status: 'success',
        durationMs: 1523
      },
      {
        id: 'tc-003',
        toolType: ToolType.RISK_CALCULATOR,
        toolName: 'Multi-Factor Risk Assessment',
        input: {
          changeType: 'parameter_modification',
          gxpImpact: true,
          productImpact: 'direct',
          patientSafetyRisk: 'medium',
          productQualityRisk: 'medium',
          dataIntegrityRisk: 'low',
          regulatoryRisk: 'medium',
          historicalData: { similarChanges: 24, failures: 1 }
        },
        output: {
          overallRiskScore: 6.2,
          riskLevel: 'MEDIUM',
          breakdown: {
            patientSafety: 5.5,
            productQuality: 6.8,
            dataIntegrity: 3.2,
            regulatory: 7.1
          },
          confidenceInterval: [5.8, 6.6],
          recommendation: 'Enhanced validation with partial requalification required'
        },
        status: 'success',
        durationMs: 892
      },
      {
        id: 'tc-004',
        toolType: ToolType.TEMPLATE_ENGINE,
        toolName: 'Validation Protocol Generator',
        input: {
          templateId: 'VP-2024-087',
          changeData: {
            equipmentId: 'PLC-LINE-03',
            parameter: 'mixing_speed',
            oldValue: 350,
            newValue: 375
          },
          riskLevel: 'MEDIUM',
          regulatoryContext: ['FDA 21 CFR Part 11', 'ISO 13485']
        },
        output: {
          documentId: 'VP-2025-001',
          sections: 15,
          totalPages: 42,
          testCases: 28,
          acceptanceCriteria: 35,
          generationTime: 4521
        },
        status: 'success',
        durationMs: 4521
      },
      {
        id: 'tc-005',
        toolType: ToolType.COMPLIANCE_CHECKER,
        toolName: 'Multi-Regulatory Compliance Validation',
        input: {
          documents: ['VP-2025-001', 'IQ-2025-001', 'OQ-2025-001'],
          regulations: ['FDA 21 CFR Part 11', 'EU GMP Annex 11', 'ISO 13485'],
          checkDepth: 'comprehensive'
        },
        output: {
          overallCompliance: 98.5,
          checks: [
            { regulation: 'FDA 21 CFR Part 11', score: 100, issues: 0 },
            { regulation: 'EU GMP Annex 11', score: 97, issues: 2 },
            { regulation: 'ISO 13485', score: 98.5, issues: 1 }
          ],
          criticalIssues: 0,
          minorIssues: 3,
          totalChecks: 247
        },
        status: 'success',
        durationMs: 3248
      },
      {
        id: 'tc-006',
        toolType: ToolType.SIGNATURE_VALIDATOR,
        toolName: 'Electronic Signature Compliance Check',
        input: {
          signatureType: 'electronic',
          authMethod: 'password+mfa',
          userId: 'ENG-0047',
          documentId: 'VP-2025-001',
          timestamp: new Date().toISOString()
        },
        output: {
          valid: true,
          complianceLevel: '21 CFR Part 11 Compliant',
          checks: {
            uniqueIdentity: true,
            authentication: true,
            timestampValid: true,
            intentVerified: true,
            nonRepudiation: true
          },
          auditTrailCreated: true
        },
        status: 'success',
        durationMs: 412
      },
      {
        id: 'tc-007',
        toolType: ToolType.AUDIT_LOGGER,
        toolName: 'Comprehensive Audit Trail Generation',
        input: {
          eventType: 'document_approval',
          documentId: 'VP-2025-001',
          actor: 'QA Manager Sarah Chen',
          action: 'approve_with_comments',
          metadata: {
            version: '1.0',
            reviewDuration: 145,
            comments: 12
          }
        },
        output: {
          auditEntryId: 'AUD-2025-00842',
          hash: 'sha256:a3f4b2c1...',
          previousHash: 'sha256:d8e9f1a2...',
          blockchainVerified: true,
          immutable: true,
          timestamp: new Date().toISOString()
        },
        status: 'success',
        durationMs: 234
      },
      {
        id: 'tc-008',
        toolType: ToolType.REGULATORY_SEARCH,
        toolName: 'HACCP Standards Search',
        input: {
          query: 'critical control points for mixing operations',
          standards: ['HACCP', 'ISO 22000'],
          industry: 'food_pharmaceutical'
        },
        output: {
          sections: [
            { standard: 'HACCP Principle 2', content: 'Determine critical control points (CCPs)...' },
            { standard: 'ISO 22000:2018', content: 'Control measures at CCPs shall be validated...' }
          ],
          relevanceScore: 0.89,
          totalResults: 7
        },
        status: 'success',
        durationMs: 1876
      },
      {
        id: 'tc-009',
        toolType: ToolType.DOCUMENT_RETRIEVAL,
        toolName: 'Failure Mode Database Query',
        input: {
          equipment: 'mixing_system',
          parameter: 'speed',
          historicalYears: 5
        },
        output: {
          failureModes: [
            { mode: 'Motor overcurrent', frequency: 3, severity: 'low' },
            { mode: 'Speed sensor drift', frequency: 7, severity: 'medium' },
            { mode: 'Mechanical imbalance', frequency: 2, severity: 'high' }
          ],
          totalIncidents: 12,
          mtbf: 18240
        },
        status: 'success',
        durationMs: 2134
      },
      {
        id: 'tc-010',
        toolType: ToolType.COMPLIANCE_CHECKER,
        toolName: 'Traceability Matrix Validation',
        input: {
          requirementsDoc: 'URD-2025-001',
          validationDocs: ['VP-2025-001', 'IQ-2025-001', 'OQ-2025-001', 'PQ-2025-001'],
          checkBidirectional: true
        },
        output: {
          totalRequirements: 47,
          tracedRequirements: 47,
          coverage: 100,
          orphanedTests: 0,
          missingTests: 0,
          bidirectionalComplete: true
        },
        status: 'success',
        durationMs: 1456
      }
    ];
  }

  private initializeMockAgentCommunications(): void {
    this.agentCommunications = [
      {
        id: 'comm-001',
        fromAgentId: 'orchestrator',
        toAgentId: 'change-analyzer',
        messageType: 'request',
        content: 'Analyze equipment change request PLC-LINE-03 parameter modification',
        data: {
          changeId: 'CHG-2025-042',
          priority: 'high',
          deadline: '2025-12-20T17:00:00Z'
        },
        timestamp: new Date('2025-12-17T09:00:00Z')
      },
      {
        id: 'comm-002',
        fromAgentId: 'change-analyzer',
        toAgentId: 'orchestrator',
        messageType: 'response',
        content: 'Change analysis complete. Medium risk classification. GxP impact confirmed.',
        data: {
          riskScore: 6.2,
          impactArea: ['product_quality', 'regulatory_compliance'],
          recommendedActions: ['validation_protocol', 'partial_requalification']
        },
        timestamp: new Date('2025-12-17T09:02:15Z')
      },
      {
        id: 'comm-003',
        fromAgentId: 'orchestrator',
        toAgentId: 'regulatory-intelligence',
        messageType: 'request',
        content: 'Retrieve relevant regulatory requirements for parameter modification on GxP equipment',
        data: {
          regulations: ['FDA 21 CFR Part 11', 'EU GMP Annex 11'],
          equipmentClass: 'critical',
          changeType: 'parameter_modification'
        },
        timestamp: new Date('2025-12-17T09:02:30Z')
      },
      {
        id: 'comm-004',
        fromAgentId: 'regulatory-intelligence',
        toAgentId: 'documentation-specialist',
        messageType: 'handoff',
        content: 'Regulatory requirements compiled. Handing off to documentation generation.',
        data: {
          requirements: {
            validation: 'enhanced_protocol_required',
            testing: ['installation_qualification', 'operational_qualification', 'performance_qualification'],
            signatures: 'dual_approval_required',
            retention: '10_years_plus_product_lifecycle'
          }
        },
        timestamp: new Date('2025-12-17T09:05:45Z')
      },
      {
        id: 'comm-005',
        fromAgentId: 'documentation-specialist',
        toAgentId: 'template-engine',
        messageType: 'request',
        content: 'Generate validation protocol using enhanced template for medium-risk GxP change',
        data: {
          templateType: 'validation_protocol',
          riskLevel: 'medium',
          sections: ['purpose', 'scope', 'responsibilities', 'test_cases', 'acceptance_criteria', 'signatures']
        },
        timestamp: new Date('2025-12-17T09:06:00Z')
      },
      {
        id: 'comm-006',
        fromAgentId: 'risk-assessor',
        toAgentId: 'documentation-specialist',
        messageType: 'broadcast',
        content: 'Risk assessment complete. FMEA analysis identifies 3 potential failure modes requiring mitigation.',
        data: {
          failureModes: 3,
          highRisk: 1,
          mediumRisk: 2,
          mitigationsRequired: 3,
          contingencyPlan: 'rollback_procedure_mandatory'
        },
        timestamp: new Date('2025-12-17T09:08:20Z')
      },
      {
        id: 'comm-007',
        fromAgentId: 'compliance-verifier',
        toAgentId: 'documentation-specialist',
        messageType: 'response',
        content: 'Document review complete. 3 minor compliance gaps identified in traceability section.',
        data: {
          documentsReviewed: 4,
          complianceScore: 98.5,
          gaps: [
            { section: 'traceability_matrix', severity: 'minor', fix: 'add_bidirectional_links' },
            { section: 'change_history', severity: 'minor', fix: 'add_version_comparison' },
            { section: 'appendix_b', severity: 'minor', fix: 'add_cross_references' }
          ]
        },
        timestamp: new Date('2025-12-17T09:12:35Z')
      },
      {
        id: 'comm-008',
        fromAgentId: 'documentation-specialist',
        toAgentId: 'compliance-verifier',
        messageType: 'request',
        content: 'Gaps addressed. Re-verify documentation package for final compliance check.',
        data: {
          revision: '1.1',
          changesApplied: 3,
          readyForReview: true
        },
        timestamp: new Date('2025-12-17T09:15:10Z')
      },
      {
        id: 'comm-009',
        fromAgentId: 'compliance-verifier',
        toAgentId: 'orchestrator',
        messageType: 'response',
        content: 'Final compliance verification complete. All regulatory requirements met. Package ready for approval.',
        data: {
          finalScore: 100,
          regulationsCompliant: ['FDA 21 CFR Part 11', 'EU GMP Annex 11', 'ISO 13485'],
          recommendApproval: true
        },
        timestamp: new Date('2025-12-17T09:18:45Z')
      },
      {
        id: 'comm-010',
        fromAgentId: 'orchestrator',
        toAgentId: 'quality-reviewer',
        messageType: 'handoff',
        content: 'Documentation package complete and compliant. Routing to quality assurance for final review.',
        data: {
          packageId: 'DOC-2025-042',
          documents: 4,
          totalPages: 87,
          estimatedReviewTime: 145
        },
        timestamp: new Date('2025-12-17T09:19:00Z')
      },
      {
        id: 'comm-011',
        fromAgentId: 'quality-reviewer',
        toAgentId: 'orchestrator',
        messageType: 'response',
        content: 'Quality review complete. Documentation meets all quality standards. Approved for implementation.',
        data: {
          reviewDuration: 142,
          issuesFound: 0,
          qualityScore: 9.8,
          approvalStatus: 'approved',
          approver: 'QA Manager Sarah Chen',
          nextSteps: ['signature_collection', 'implementation_scheduling']
        },
        timestamp: new Date('2025-12-17T11:41:00Z')
      },
      {
        id: 'comm-012',
        fromAgentId: 'orchestrator',
        toAgentId: 'audit-logger',
        messageType: 'broadcast',
        content: 'Workflow complete. Generate comprehensive audit trail for entire documentation process.',
        data: {
          workflowId: 'WF-2025-042',
          totalDuration: 9660,
          agentsInvolved: 7,
          toolsUsed: 10,
          documentsGenerated: 4,
          outcome: 'approved'
        },
        timestamp: new Date('2025-12-17T11:41:30Z')
      }
    ];
  }

  // ==================== NAVIGATION ====================

  navigateToScreen(screen: number): void {
    if (screen < 1 || screen > this.totalScreens) return;
    this.currentScreen = screen;

    // Load screen-specific data
    switch (screen) {
      case 2:
        this.loadAgenticData();
        break;
      case 3:
        this.loadRAGData();
        break;
      case 4:
        this.loadDocuments();
        break;
      case 5:
        this.loadComplianceData();
        break;
      case 6:
        this.loadApprovalWorkflow();
        break;
      case 7:
        this.loadFinalMetrics();
        this.loadEnhancedResults();
        break;
    }

    this.cdr.markForCheck();
  }

  nextScreen(): void {
    if (this.currentScreen < this.totalScreens) {
      this.navigateToScreen(this.currentScreen + 1);
    }
  }

  previousScreen(): void {
    if (this.currentScreen > 1) {
      this.navigateToScreen(this.currentScreen - 1);
    }
  }

  // ==================== SCREEN 1: CHANGE INPUT ====================

  submitChangeRequest(): void {
    if (!this.changeForm.valid) return;

    const formValue = this.changeForm.value;
    this.changeRequest = {
      id: `CHG-${Date.now()}`,
      title: formValue.title,
      equipmentId: formValue.equipmentId,
      equipmentName: formValue.equipmentName,
      changeType: formValue.changeType,
      description: formValue.description,
      technicalDetails: formValue.technicalDetails,
      initiator: 'Current User',
      department: 'Production Engineering',
      priority: formValue.priority,
      submittedAt: new Date(),
      gxpImpact: formValue.gxpImpact,
      productImpact: formValue.productImpact,
      riskInputs: {
        patientSafetyRisk: formValue.patientSafetyRisk,
        productQualityRisk: formValue.productQualityRisk,
        dataIntegrityRisk: formValue.dataIntegrityRisk,
        regulatoryRisk: formValue.regulatoryRisk,
        justification: formValue.justification
      },
      attachments: [],
      status: 'submitted'
    };

    // Navigate to orchestration screen and start processing
    void this.persistScenario2Submission();
    this.navigateToScreen(2);
    this.startAIProcessing();
  }

  private async persistScenario2Submission(): Promise<void> {
    if (!this.changeRequest) return;

    try {
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      await firstValueFrom(
        this.backendApi.saveScenarioSubmission(
          'scenario2-r',
          this.changeRequest,
          currentUser?.email
        )
      );
    } catch (error) {
      console.error('Failed to persist scenario2-r submission:', error);
    }
  }

  loadSampleData(): void {
    this.changeRequest = this.dataService.createSampleChangeRequest();
    this.changeForm.patchValue({
      equipmentId: this.changeRequest.equipmentId,
      equipmentName: this.changeRequest.equipmentName,
      changeType: this.changeRequest.changeType,
      title: this.changeRequest.title,
      description: this.changeRequest.description,
      technicalDetails: this.changeRequest.technicalDetails,
      priority: this.changeRequest.priority,
      gxpImpact: this.changeRequest.gxpImpact,
      productImpact: this.changeRequest.productImpact,
      patientSafetyRisk: this.changeRequest.riskInputs.patientSafetyRisk,
      productQualityRisk: this.changeRequest.riskInputs.productQualityRisk,
      dataIntegrityRisk: this.changeRequest.riskInputs.dataIntegrityRisk,
      regulatoryRisk: this.changeRequest.riskInputs.regulatoryRisk,
      justification: this.changeRequest.riskInputs.justification
    });
    this.cdr.markForCheck();
  }

  // Demo Data Modal Methods
  openDemoDataModal(): void {
    this.showDemoDataModal = true;
    this.selectedOutcomeFilter = 'all';
    // Freeze background scroll
    document.body.style.overflow = 'hidden';
    this.cdr.markForCheck();
  }

  closeDemoDataModal(): void {
    this.showDemoDataModal = false;
    this.selectedOutcomeFilter = 'all';
    // Unfreeze background scroll
    document.body.style.overflow = '';
    this.cdr.markForCheck();
  }

  loadDemoData(scenario: any): void {
    this.changeForm.patchValue(scenario.data);
    this.closeDemoDataModal();
    this.cdr.markForCheck();
  }

  // Outcome Filter Methods
  setOutcomeFilter(filter: string): void {
    this.selectedOutcomeFilter = filter;
    this.cdr.markForCheck();
  }

  get filteredDemoScenarios(): any[] {
    if (this.selectedOutcomeFilter === 'all') {
      return this.demoDataScenarios;
    }
    return this.demoDataScenarios.filter(scenario => scenario.status === this.selectedOutcomeFilter);
  }

  getScenarioCountByOutcome(outcome: string): number {
    if (outcome === 'all') {
      return this.demoDataScenarios.length;
    }
    return this.demoDataScenarios.filter(scenario => scenario.status === outcome).length;
  }

  // Agent Activity Filter Methods
  setActivityFilter(filter: 'agents' | 'tools' | 'communications'): void {
    this.activityFilter = filter;
    this.cdr.markForCheck();
  }

  get totalToolCalls(): number {
    return this.toolCalls.length;
  }

  get totalAgentCommunications(): number {
    return this.agentCommunications.length;
  }

  get activeAgentsCount(): number {
    return this.agents.filter(a => a.status !== AgentStatus.IDLE).length;
  }

  // ==================== SCREEN 2: ORCHESTRATION ====================

  async startAIProcessing(): Promise<void> {
    if (!this.changeRequest || this.isProcessing) return;

    // Clear previous processing data
    this.toolCalls = [];
    this.agentCommunications = [];
    this.cdr.markForCheck();

    await this.dataService.startProcessing(this.changeRequest);
  }

  stopProcessing(): void {
    this.dataService.stopProcessing();
  }

  selectAgent(agent: AIAgent): void {
    this.selectedAgent = agent;
    this.cdr.markForCheck();
  }

  getAgentMessages(agentId: string): AgentMessage[] {
    return this.messages.filter(m => m.agentId === agentId);
  }

  getStepStatus(step: any): string {
    if (step.status === 'complete') return 'complete';
    if (step.status === 'in_progress') return 'active';
    return 'pending';
  }

  // ==================== SCREEN 3: RAG ====================

  private loadRAGData(): void {
    this.ragQueries = this.dataService.getRAGQueries();
    this.knowledgeGraph = this.dataService.getKnowledgeGraph();
    this.cdr.markForCheck();
  }

  // ==================== SCREEN 4: DOCUMENTS ====================

  private loadDocuments(): void {
    this.documents = this.dataService.getGeneratedDocuments();
    if (this.documents.length > 0) {
      this.selectedDocument = this.documents[0];
    }
    this.cdr.markForCheck();
  }

  selectDocument(doc: GeneratedDocument): void {
    this.selectedDocument = doc;
    this.cdr.markForCheck();
  }

  downloadDocument(doc: GeneratedDocument): void {
    // Create fake document content
    const content = this.generateFakeDocumentContent(doc);
    const blob = new Blob([content], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${doc.name.replace(/\s+/g, '_')}_v${doc.version}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  downloadAllDocuments(): void {
    // Create a fake ZIP-like text file with all document names
    const content = this.documents.map(doc =>
      `=== ${doc.name} ===\n${this.generateFakeDocumentContent(doc)}\n\n`
    ).join('\n');
    const blob = new Blob([content], { type: 'application/zip' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Compliance_Documentation_Package_${new Date().toISOString().split('T')[0]}.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  private generateFakeDocumentContent(doc: GeneratedDocument): string {
    let content = `
================================================================================
                              ${doc.name.toUpperCase()}
================================================================================

Document ID: ${doc.id}
Version: ${doc.version}
Status: ${doc.status}
Generated: ${doc.createdAt}
Pages: ${doc.pageCount}
Word Count: ${doc.wordCount}
Compliance Score: ${doc.complianceScore}%
Quality Score: ${doc.qualityScore?.toFixed(1)}%
Hash: ${doc.hash}

--------------------------------------------------------------------------------
                              DOCUMENT CONTENT
--------------------------------------------------------------------------------

`;
    doc.sections.forEach(section => {
      content += `
${section.order}. ${section.title.toUpperCase()}
${'─'.repeat(60)}

${section.content}

References: ${section.sourceReferences.join(', ')}
Compliance Items: ${section.complianceItems.join(', ')}

`;
    });

    content += `
================================================================================
                              END OF DOCUMENT
================================================================================

Generated by AI Compliance Agent
This document is electronically generated and validated.
Document Hash: ${doc.hash}
`;
    return content;
  }

  // ==================== SCREEN 5: COMPLIANCE ====================

  private loadComplianceData(): void {
    this.complianceChecks = this.dataService.getComplianceChecks();
    if (this.changeRequest) {
      this.riskAssessment = this.dataService.getRiskAssessment(this.changeRequest);
    }
    this.cdr.markForCheck();
  }

  autoFixIssue(check: ComplianceCheck): void {
    check.status = ComplianceStatus.COMPLIANT;
    check.findings = [];
    this.cdr.markForCheck();
  }

  getComplianceScore(): number {
    if (this.complianceChecks.length === 0) return 0;
    const compliant = this.complianceChecks.filter(c => c.status === ComplianceStatus.COMPLIANT).length;
    return Math.round((compliant / this.complianceChecks.length) * 100);
  }

  getRiskColor(level: RiskLevel): string {
    const colors: Record<RiskLevel, string> = {
      [RiskLevel.LOW]: '#059669',
      [RiskLevel.MEDIUM]: '#F59E0B',
      [RiskLevel.HIGH]: '#DC2626',
      [RiskLevel.CRITICAL]: '#7C2D12'
    };
    return colors[level] || '#64748b';
  }

  // ==================== SCREEN 6: APPROVAL ====================

  private loadApprovalWorkflow(): void {
    this.approvalWorkflow = this.dataService.getApprovalWorkflow();
    this.auditTrail = this.dataService.getAuditTrail();
    this.cdr.markForCheck();
  }

  signAndApprove(): void {
    if (!this.signaturePassword || !this.signatureMfaCode) return;

    const signature = this.dataService.signDocument('current-step', this.signaturePassword, this.signatureMfaCode);

    if (this.approvalWorkflow) {
      const currentStep = this.approvalWorkflow.steps[this.approvalWorkflow.currentStepIndex];
      currentStep.status = 'approved';
      currentStep.signature = signature;
      currentStep.comments = this.signatureComment;
      currentStep.completedAt = new Date();

      this.approvalWorkflow.currentStepIndex++;

      // Check if workflow complete
      if (this.approvalWorkflow.currentStepIndex >= this.approvalWorkflow.steps.length) {
        this.approvalWorkflow.status = 'approved';
        this.approvalWorkflow.completedAt = new Date();
      }
    }

    // Reset form
    this.signaturePassword = '';
    this.signatureMfaCode = '';
    this.signatureComment = '';
    this.cdr.markForCheck();
  }

  toggleAuditEntry(entryId: string): void {
    this.expandedAuditEntry = this.expandedAuditEntry === entryId ? undefined : entryId;
    this.cdr.markForCheck();
  }

  // ==================== SCREEN 7: RESULTS ====================

  private loadFinalMetrics(): void {
    // Update metrics with final values
    if (this.metrics) {
      this.metrics.totalTokensUsed = this.agents.reduce((sum, a) => sum + a.tokensUsed, 0);
      this.metrics.estimatedLLMCost = this.metrics.totalTokensUsed * 0.00001;
    }
    this.cdr.markForCheck();
  }

  exportReport(): void {
    const content = this.generateAnalyticsReportContent();
    const blob = new Blob([content], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Analytics_Report_${new Date().toISOString().split('T')[0]}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  downloadExportFormat(format: any): void {
    if (!format.generated) return;

    const content = this.generateExportFormatContent(format);
    const mimeTypes: Record<string, string> = {
      'pdf': 'application/pdf',
      'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'xml': 'application/xml',
      'json': 'application/json',
      'zip': 'application/zip'
    };

    const blob = new Blob([content], { type: mimeTypes[format.format] || 'application/octet-stream' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${format.name.replace(/\s+/g, '_')}.${format.format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  private generateAnalyticsReportContent(): string {
    const summary = this.enhancedResults?.executionSummary;
    const collab = this.enhancedResults?.collaborationMetrics;

    return `
================================================================================
                         ANALYTICS REPORT
                    AI Compliance Documentation System
================================================================================

Generated: ${new Date().toISOString()}
Report Type: Comprehensive Analytics Summary

================================================================================
                         EXECUTION SUMMARY
================================================================================

Total Processing Duration: ${summary?.totalDuration ? (summary.totalDuration / 1000).toFixed(1) : 'N/A'} seconds
Agents Involved: ${summary?.agentsInvolved || 7}
Documents Generated: ${summary?.documentsGenerated || this.documents.length}
Compliance Score: ${summary?.complianceScore || 96}%
Risk Score: ${summary?.riskScore || 67}

================================================================================
                         AGENTIC METRICS
================================================================================

Autonomous Decisions Made: ${summary?.autonomousDecisionsMade || 5}
Self-Healing Actions Executed: ${summary?.selfHealingActionsExecuted || 4}
Anomalies Detected: ${summary?.anomaliesDetected || 2}
Human Interventions Required: ${summary?.humanInterventionsRequired || 1}
Estimated Value Created: $${summary?.estimatedValueCreated?.toFixed(2) || '5,999.53'}

================================================================================
                         COLLABORATION METRICS
================================================================================

Total Collaborations: ${collab?.totalCollaborations || 6}
Consensus Decisions: ${collab?.consensusDecisions || 2}
Knowledge Shares: ${collab?.knowledgeShares || 2}
Conflicts Resolved: ${collab?.conflictsResolved || 1}
Average Consensus Time: ${collab?.avgConsensusTime || 847}ms
Collaboration Efficiency: ${collab?.collaborationEfficiency?.toFixed(1) || '94.2'}%

================================================================================
                         DOCUMENTS GENERATED
================================================================================

${this.documents.map((doc, i) => `
${i + 1}. ${doc.name}
   - Type: ${doc.type}
   - Pages: ${doc.pageCount}
   - Words: ${doc.wordCount}
   - Compliance Score: ${doc.complianceScore}%
   - Status: ${doc.status}
`).join('')}

================================================================================
                         COMPLIANCE CHECKS
================================================================================

Total Checks: ${this.complianceChecks.length}
Compliant: ${this.getCompliantCount()}
Needs Review: ${this.getNeedsReviewCount()}
Non-Compliant: ${this.getNonCompliantCount()}

================================================================================
                         END OF REPORT
================================================================================

Generated by AI Compliance Documentation System
This report is electronically generated.
`;
  }

  private generateExportFormatContent(format: any): string {
    const timestamp = new Date().toISOString();

    switch (format.format) {
      case 'json':
        return JSON.stringify({
          reportType: format.name,
          generatedAt: timestamp,
          documents: this.documents.map(d => ({
            id: d.id,
            name: d.name,
            type: d.type,
            pages: d.pageCount,
            words: d.wordCount,
            complianceScore: d.complianceScore,
            status: d.status
          })),
          metrics: this.enhancedResults?.executionSummary,
          collaboration: this.enhancedResults?.collaborationMetrics
        }, null, 2);

      case 'xml':
        return `<?xml version="1.0" encoding="UTF-8"?>
<ComplianceReport>
  <ReportType>${format.name}</ReportType>
  <GeneratedAt>${timestamp}</GeneratedAt>
  <Documents>
    ${this.documents.map(d => `
    <Document>
      <ID>${d.id}</ID>
      <Name>${d.name}</Name>
      <Type>${d.type}</Type>
      <Pages>${d.pageCount}</Pages>
      <ComplianceScore>${d.complianceScore}</ComplianceScore>
    </Document>`).join('')}
  </Documents>
  <Metrics>
    <TotalDocuments>${this.documents.length}</TotalDocuments>
    <ComplianceRate>${this.enhancedResults?.executionSummary?.complianceScore || 96}%</ComplianceRate>
  </Metrics>
</ComplianceReport>`;

      case 'xlsx':
        return `COMPLIANCE DOCUMENTATION EXPORT
================================
Report: ${format.name}
Generated: ${timestamp}

DOCUMENTS:
Name\tType\tPages\tCompliance Score\tStatus
${this.documents.map(d => `${d.name}\t${d.type}\t${d.pageCount}\t${d.complianceScore}%\t${d.status}`).join('\n')}

SUMMARY:
Total Documents: ${this.documents.length}
Total Pages: ${this.getTotalPages()}
Average Compliance: ${this.getAverageDocComplianceScore()}%
`;

      case 'pdf':
        return this.generateAnalyticsReportContent();

      case 'zip':
        return `COMPLIANCE DOCUMENTATION PACKAGE
=================================
Generated: ${timestamp}

This archive contains:
${this.documents.map(d => `- ${d.name} (${d.pageCount} pages)`).join('\n')}

Total Files: ${this.documents.length}
Total Pages: ${this.getTotalPages()}

${this.documents.map(doc => `
=== ${doc.name} ===
${this.generateFakeDocumentContent(doc)}
`).join('\n')}
`;

      default:
        return `Export: ${format.name}\nGenerated: ${timestamp}`;
    }
  }

  resetScenario(): void {
    this.dataService.reset();
    this.currentScreen = 1;
    this.changeRequest = undefined;
    this.documents = [];
    this.complianceChecks = [];
    this.riskAssessment = undefined;
    this.approvalWorkflow = undefined;
    this.initForm();
    this.cdr.markForCheck();
  }

  // ==================== HELPERS ====================

  formatDuration(ms: number): string {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${Math.floor(ms / 60000)}m ${Math.round((ms % 60000) / 1000)}s`;
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
  }

  formatNumber(num: number): string {
    return new Intl.NumberFormat('en-US').format(num);
  }

  trackByAgentId(index: number, agent: AIAgent): string {
    return agent.id;
  }

  trackByDocId(index: number, doc: GeneratedDocument): string {
    return doc.id;
  }

  trackByCheckId(index: number, check: ComplianceCheck): string {
    return check.id;
  }

  // ==================== TEMPLATE HELPER METHODS ====================

  getActiveAgentsCount(): number {
    return this.agents.filter(a => a.status !== AgentStatus.IDLE).length;
  }

  getTotalPages(): number {
    return this.documents.reduce((sum, d) => sum + d.pageCount, 0);
  }

  getAverageDocComplianceScore(): string {
    if (this.documents.length === 0) return '0';
    return (this.documents.reduce((sum, d) => sum + d.complianceScore, 0) / this.documents.length).toFixed(0);
  }

  getCompliantCount(): number {
    return this.complianceChecks.filter(c => c.status === ComplianceStatus.COMPLIANT).length;
  }

  getNeedsReviewCount(): number {
    return this.complianceChecks.filter(c => c.status === ComplianceStatus.NEEDS_REVIEW).length;
  }

  getNonCompliantCount(): number {
    return this.complianceChecks.filter(c => c.status === ComplianceStatus.NON_COMPLIANT).length;
  }

  getTotalToolCalls(): number {
    return this.agents.reduce((sum, a) => sum + a.tools.reduce((s, t) => s + t.callCount, 0), 0);
  }

  getAgentDisplayName(agentId: string): string {
    const agentNames: Record<string, string> = {
      'agent-orchestrator': 'Orchestrator Agent',
      'agent-change_analyzer': 'Change Analyzer',
      'agent-regulatory_expert': 'Regulatory Expert',
      'agent-risk_assessor': 'Risk Assessor',
      'agent-document_generator': 'Document Generator',
      'agent-compliance_validator': 'Compliance Validator',
      'agent-quality_reviewer': 'Quality Reviewer',
      // Fallback for older format
      'orchestrator': 'Orchestrator Agent',
      'change-analyzer': 'Change Analyzer',
      'regulatory-intelligence': 'Regulatory Expert',
      'documentation-specialist': 'Document Generator',
      'risk-assessor': 'Risk Assessor',
      'compliance-verifier': 'Compliance Validator',
      'quality-reviewer': 'Quality Reviewer'
    };
    return agentNames[agentId] || agentId;
  }

  getAverageConfidence(): string {
    if (this.agents.length === 0) return '0.0';
    return (this.agents.reduce((sum, a) => sum + a.confidenceScore, 0) / this.agents.length * 100).toFixed(1);
  }

  // ==================== INDUSTRY 4.0 AGENTIC FEATURES ====================

  private loadAgenticData(): void {
    this.agentCollaborations = this.dataService.getAgentCollaborations();
    this.autonomousDecisions = this.dataService.getAutonomousDecisions();
    this.selfHealingActions = this.dataService.getSelfHealingActions();
    this.digitalTwinState = this.dataService.getDigitalTwinState();
    this.anomalyDetections = this.dataService.getAnomalyDetections();
    this.cdr.markForCheck();
  }

  private loadEnhancedResults(): void {
    this.enhancedResults = this.dataService.getEnhancedResults();
    this.predictiveInsights = this.dataService.getPredictiveInsights();
    this.supplyChainImpact = this.dataService.getSupplyChainImpact();
    this.environmentalData = this.dataService.getEnvironmentalData();
    this.cdr.markForCheck();
  }

  selectCollaboration(collab: AgentCollaboration): void {
    this.selectedCollaboration = collab;
    this.cdr.markForCheck();
  }

  selectDecision(decision: AutonomousDecision): void {
    this.selectedDecision = decision;
    this.cdr.markForCheck();
  }

  selectAnomaly(anomaly: AnomalyDetection): void {
    this.selectedAnomaly = anomaly;
    this.cdr.markForCheck();
  }

  toggleAgenticPanel(): void {
    this.showAgenticPanel = !this.showAgenticPanel;
    this.cdr.markForCheck();
  }

  getCollaborationIcon(type: CollaborationType): string {
    const icons: Record<CollaborationType, string> = {
      [CollaborationType.KNOWLEDGE_SHARE]: 'share',
      [CollaborationType.DECISION_CONSENSUS]: 'how_to_vote',
      [CollaborationType.TASK_DELEGATION]: 'assignment_ind',
      [CollaborationType.CONFLICT_RESOLUTION]: 'gavel',
      [CollaborationType.VALIDATION_REQUEST]: 'fact_check',
      [CollaborationType.ESCALATION]: 'trending_up'
    };
    return icons[type] || 'chat';
  }

  getDecisionIcon(type: DecisionType): string {
    const icons: Record<DecisionType, string> = {
      [DecisionType.RISK_CLASSIFICATION]: 'warning',
      [DecisionType.DOCUMENT_TEMPLATE]: 'description',
      [DecisionType.COMPLIANCE_ROUTE]: 'route',
      [DecisionType.ESCALATION_PATH]: 'trending_up',
      [DecisionType.REMEDIATION_ACTION]: 'healing',
      [DecisionType.RESOURCE_ALLOCATION]: 'hub'
    };
    return icons[type] || 'lightbulb';
  }

  getSelfHealingIcon(trigger: SelfHealingTrigger): string {
    const icons: Record<SelfHealingTrigger, string> = {
      [SelfHealingTrigger.COMPLIANCE_GAP]: 'verified',
      [SelfHealingTrigger.DATA_INCONSISTENCY]: 'sync_problem',
      [SelfHealingTrigger.PROCESS_DEVIATION]: 'alt_route',
      [SelfHealingTrigger.DOCUMENTATION_ERROR]: 'edit_note',
      [SelfHealingTrigger.SIGNATURE_ISSUE]: 'draw',
      [SelfHealingTrigger.AUDIT_FINDING]: 'assignment_late'
    };
    return icons[trigger] || 'auto_fix_high';
  }

  getInsightIcon(type: InsightType): string {
    const icons: Record<InsightType, string> = {
      [InsightType.COMPLIANCE_RISK]: 'gavel',
      [InsightType.EQUIPMENT_FAILURE]: 'settings',
      [InsightType.PROCESS_DRIFT]: 'trending_flat',
      [InsightType.QUALITY_DEVIATION]: 'analytics',
      [InsightType.DOCUMENTATION_GAP]: 'description',
      [InsightType.AUDIT_FINDING_RISK]: 'assignment_late'
    };
    return icons[type] || 'lightbulb';
  }

  getAnomalyIcon(type: AnomalyType): string {
    const icons: Record<AnomalyType, string> = {
      [AnomalyType.POINT_ANOMALY]: 'location_on',
      [AnomalyType.CONTEXTUAL_ANOMALY]: 'help_outline',
      [AnomalyType.COLLECTIVE_ANOMALY]: 'group',
      [AnomalyType.TREND_CHANGE]: 'trending_up',
      [AnomalyType.SEASONAL_DEVIATION]: 'date_range',
      [AnomalyType.PATTERN_BREAK]: 'broken_image'
    };
    return icons[type] || 'warning';
  }

  getMetricStatus(value: number, min: number, max: number): string {
    if (value < min || value > max) return 'critical';
    const range = max - min;
    const warningThreshold = range * 0.15;
    if (value < min + warningThreshold || value > max - warningThreshold) return 'warning';
    return 'normal';
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  getTotalAutonomousDecisions(): number {
    return this.autonomousDecisions.length;
  }

  getTotalSelfHealingActions(): number {
    return this.selfHealingActions.filter(a => a.status === 'resolved').length;
  }

  getConsensusDecisions(): number {
    return this.agentCollaborations.filter(c => c.consensusRequired && c.consensusReached).length;
  }

  getDigitalTwinSyncStatus(): string {
    if (!this.digitalTwinState) return 'offline';
    return this.digitalTwinState.twinStatus;
  }

  getAnomalyCount(): number {
    return this.anomalyDetections.length;
  }

  getPredictiveInsightsCount(): number {
    return this.predictiveInsights.length;
  }

  getHighRiskInsights(): PredictiveInsight[] {
    return this.predictiveInsights.filter(i => i.impact.severity === RiskLevel.HIGH || i.impact.severity === RiskLevel.CRITICAL);
  }

  getResolvedHealingActions(): SelfHealingAction[] {
    return this.selfHealingActions.filter(a => a.status === 'resolved');
  }

  getAutoExecutedDecisions(): AutonomousDecision[] {
    return this.autonomousDecisions.filter(d => d.autoExecuted);
  }

  trackByCollabId(index: number, collab: AgentCollaboration): string {
    return collab.id;
  }

  trackByDecisionId(index: number, decision: AutonomousDecision): string {
    return decision.id;
  }

  trackByHealingId(index: number, action: SelfHealingAction): string {
    return action.id;
  }

  trackByAnomalyId(index: number, anomaly: AnomalyDetection): string {
    return anomaly.id;
  }

  trackByInsightId(index: number, insight: PredictiveInsight): string {
    return insight.id;
  }
}
