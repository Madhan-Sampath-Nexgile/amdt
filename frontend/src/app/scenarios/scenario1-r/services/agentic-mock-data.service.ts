import { Injectable } from '@angular/core';
import {
  Agent,
  AgentRole,
  AgentThought,
  ToolCall,
  AgentMessage,
  ScenarioInput,
  CrisisType,
  AgenticWorkflow,
  WorkflowPhase,
  WorkflowPhaseDetail,
  Decision,
  DecisionOption,
  ApprovalRequest,
  RecoveryPlan,
  RecoveryStep,
  Checkpoint,
  WorkflowOutput,
  TimelineEvent,
  Evidence,
  Recommendation,
  AuditEntry,
  // New Types
  DigitalTwin,
  EdgeNode,
  PredictiveInsight,
  AnomalyDetection,
  KnowledgeEntry
} from '../models/agentic-system.models';

/**
 * AGENTIC MOCK DATA SERVICE
 *
 * Generates realistic mock data for Fortune 500-grade AI agentic system demonstration.
 * All data is designed to be believable and representative of real manufacturing scenarios.
 */
@Injectable({
  providedIn: 'root'
})
export class AgenticMockDataServiceR1 {

  // ============================================================================
  // AGENT DEFINITIONS
  // ============================================================================

  private readonly AGENT_DEFINITIONS: Omit<Agent, 'state' | 'currentThought' | 'toolCalls' | 'messages' | 'memory' | 'metrics'>[] = [
    {
      id: 'MASTER_ORCHESTRATOR',
      role: 'MASTER_ORCHESTRATOR',
      name: 'ARIA - Master Orchestrator',
      avatar: 'hub',
      description: 'Central AI coordinator managing all agent activities, resource allocation, and workflow optimization',
      capabilities: [
        'Multi-agent coordination',
        'Task prioritization',
        'Resource optimization',
        'Conflict resolution',
        'Progress monitoring',
        'Escalation management'
      ]
    },
    {
      id: 'ANOMALY_SENTINEL',
      role: 'ANOMALY_SENTINEL',
      name: 'SENTINEL - Anomaly Detector',
      avatar: 'radar',
      description: 'Real-time monitoring and anomaly detection using ensemble ML models and statistical analysis',
      capabilities: [
        'Z-Score analysis',
        'Isolation Forest detection',
        'Pattern recognition',
        'Trend analysis',
        'Threshold monitoring',
        'Predictive alerting'
      ]
    },
    {
      id: 'FORENSIC_INVESTIGATOR',
      role: 'FORENSIC_INVESTIGATOR',
      name: 'SHERLOCK - Forensic Analyst',
      avatar: 'biotech',
      description: 'Deep-dive root cause analysis through log mining, configuration comparison, and event correlation',
      capabilities: [
        'Log analysis',
        'Configuration diff',
        'Event correlation',
        'Timeline reconstruction',
        'Evidence collection',
        'Causal inference'
      ]
    },
    {
      id: 'RECOVERY_STRATEGIST',
      role: 'RECOVERY_STRATEGIST',
      name: 'ATHENA - Recovery Strategist',
      avatar: 'psychology',
      description: 'Generates optimal recovery strategies using MCDA, Monte Carlo simulation, and risk analysis',
      capabilities: [
        'Strategy generation',
        'Risk assessment',
        'Cost-benefit analysis',
        'Monte Carlo simulation',
        'Multi-criteria optimization',
        'Scenario planning'
      ]
    },
    {
      id: 'DEPENDENCY_MAPPER',
      role: 'DEPENDENCY_MAPPER',
      name: 'NEXUS - Dependency Mapper',
      avatar: 'device_hub',
      description: 'Maps system dependencies using graph algorithms to determine impact radius and recovery sequence',
      capabilities: [
        'Graph traversal',
        'Topological sorting',
        'Critical path analysis',
        'Impact assessment',
        'Parallel grouping',
        'Cycle detection'
      ]
    },
    {
      id: 'COMPLIANCE_GUARDIAN',
      role: 'COMPLIANCE_GUARDIAN',
      name: 'GUARDIAN - Compliance Officer',
      avatar: 'verified_user',
      description: 'Ensures all actions comply with FDA 21 CFR Part 11, ISO 27001, and other regulatory standards',
      capabilities: [
        'Regulatory validation',
        'Audit trail generation',
        'Electronic signatures',
        'Documentation control',
        'Compliance scoring',
        'Gap analysis'
      ]
    },
    {
      id: 'EXECUTION_CONTROLLER',
      role: 'EXECUTION_CONTROLLER',
      name: 'EXECUTOR - Recovery Controller',
      avatar: 'play_circle',
      description: 'Manages the execution of recovery plans with checkpointing, rollback, and progress monitoring',
      capabilities: [
        'Step execution',
        'Checkpoint management',
        'Rollback handling',
        'Progress tracking',
        'Error recovery',
        'Parallel execution'
      ]
    },
    {
      id: 'VALIDATION_AUDITOR',
      role: 'VALIDATION_AUDITOR',
      name: 'VERITAS - Validation Auditor',
      avatar: 'fact_check',
      description: 'Validates recovery success through comprehensive testing, verification, and quality assurance',
      capabilities: [
        'Communication tests',
        'Configuration validation',
        'Safety verification',
        'Performance testing',
        'Regression checks',
        'Quality assurance'
      ]
    }
  ];

  // ============================================================================
  // CRISIS SCENARIOS
  // ============================================================================

  private readonly CRISIS_SCENARIOS: Partial<ScenarioInput>[] = [
    {
      name: 'PLC Memory Leak Critical Alert',
      description: 'Production Line 3 PLC showing abnormal memory growth indicating potential failure within 5 minutes',
      crisisType: 'MEMORY_LEAK',
      severity: 'CRITICAL',
      affectedSystem: {
        deviceId: 'PLC-LINE-03',
        deviceName: 'Assembly Line Controller',
        deviceType: 'PLC',
        manufacturer: 'Siemens',
        location: 'Building A, Floor 2',
        productionLine: 'Production Line 3',
        criticality: 'ESSENTIAL'
      }
    },
    {
      name: 'Unauthorized Configuration Change',
      description: 'SCADA system detected unauthorized parameter modification on motor speed controller',
      crisisType: 'UNAUTHORIZED_CHANGE',
      severity: 'HIGH',
      affectedSystem: {
        deviceId: 'SCADA-MAIN',
        deviceName: 'Central SCADA Server',
        deviceType: 'SCADA',
        manufacturer: 'Wonderware',
        location: 'Control Room',
        productionLine: 'All Lines',
        criticality: 'ESSENTIAL'
      }
    },
    {
      name: 'Robot Controller Communication Failure',
      description: 'Assembly robot losing intermittent communication with PLC, risking production stoppage',
      crisisType: 'COMMUNICATION_FAILURE',
      severity: 'HIGH',
      affectedSystem: {
        deviceId: 'ROBOT-01',
        deviceName: 'Assembly Robot A1',
        deviceType: 'ROBOT',
        manufacturer: 'ABB',
        location: 'Assembly Station 1',
        productionLine: 'Production Line 1',
        criticality: 'IMPORTANT'
      }
    }
  ];

  // ============================================================================
  // AGENT THOUGHT TEMPLATES
  // ============================================================================

  private readonly THOUGHT_TEMPLATES: Record<AgentRole, { thinking: string[]; reasoning: string[][] }> = {
    'MASTER_ORCHESTRATOR': {
      thinking: [
        'Analyzing crisis severity and determining required agent activation sequence...',
        'Evaluating resource availability and optimal task distribution...',
        'Coordinating parallel analysis streams to minimize recovery time...',
        'Synthesizing inputs from all agents to form unified recovery strategy...',
        'Monitoring agent progress and adjusting priorities dynamically...'
      ],
      reasoning: [
        ['Crisis severity is CRITICAL - activating full agent ensemble', 'Time constraint: 5 minutes to predicted failure', 'Initiating parallel forensic and dependency analysis'],
        ['Forensic analysis 67% complete, dependency mapping 45% complete', 'No blockers detected - maintaining parallel execution', 'Preparing strategy generation phase'],
        ['All analysis complete - requesting recovery options from Strategist', 'Compliance check initiated in parallel', 'ETA to human decision point: 45 seconds']
      ]
    },
    'ANOMALY_SENTINEL': {
      thinking: [
        'Running ensemble anomaly detection: Z-Score + Isolation Forest + EWMA...',
        'Analyzing 127,493 telemetry data points from last 24 hours...',
        'Correlating memory usage patterns with historical baselines...',
        'Calculating anomaly score using weighted ensemble voting...',
        'Generating confidence interval for predicted failure time...'
      ],
      reasoning: [
        ['Z-Score: 4.2 (threshold: 3.0) - ANOMALY CONFIRMED', 'Isolation Forest score: 0.94 - HIGH ISOLATION', 'Modified Z-Score: 3.8 - ROBUST CONFIRMATION'],
        ['Memory growth rate: 2.3%/minute vs baseline 0.1%/minute', 'Pattern matches historical memory leak signature (96% match)', 'Predicted failure: 4.2 minutes at current rate'],
        ['Ensemble confidence: 94%', 'Cross-validated against 3 independent detection methods', 'Alerting Orchestrator with high-confidence anomaly report']
      ]
    },
    'FORENSIC_INVESTIGATOR': {
      thinking: [
        'Initiating deep-dive forensic analysis of device logs and events...',
        'Correlating configuration changes with anomaly onset timestamp...',
        'Mining 127,493 log entries for root cause indicators...',
        'Reconstructing event timeline from multiple data sources...',
        'Building evidence chain with confidence scoring...'
      ],
      reasoning: [
        ['Log analysis initiated - scanning 24-hour window', 'Configuration snapshot comparison: current vs last-known-good', 'Event correlation engine processing 847 events'],
        ['CRITICAL FINDING: Configuration change at 10:33:14 AM', 'Parameter motor_speed changed: 1500 RPM → 2200 RPM', 'No corresponding change request in ITSM system'],
        ['Root cause identified with 96% confidence', 'Unauthorized parameter modification caused memory pressure', 'Evidence chain: 4 correlated data points']
      ]
    },
    'RECOVERY_STRATEGIST': {
      thinking: [
        'Generating recovery strategy options using MCDA framework...',
        'Running Monte Carlo simulation with 10,000 iterations...',
        'Calculating risk-adjusted expected values for each option...',
        'Applying constraint optimization for time and cost bounds...',
        'Ranking strategies by Pareto efficiency...'
      ],
      reasoning: [
        ['Strategy A: Full Restore - Success: 98%, Time: 6 min, Cost: $12K', 'Strategy B: Parameter Reset - Success: 85%, Time: 3 min, Cost: $6K', 'Strategy C: Manual Intervention - Success: 70%, Time: 67 min, Cost: $135K'],
        ['Monte Carlo P95 confidence interval calculated', 'FMEA Risk Priority Number: Strategy A = 48, B = 96, C = 280', 'Applying time constraint: max 15 minutes'],
        ['RECOMMENDATION: Strategy A (Full Restore)', 'Optimal risk-adjusted expected value: -$12,240', 'Historical success rate in similar scenarios: 98.2%']
      ]
    },
    'DEPENDENCY_MAPPER': {
      thinking: [
        'Building dependency graph from device topology data...',
        'Running topological sort to determine recovery sequence...',
        'Analyzing critical path for worst-case time estimation...',
        'Identifying parallel execution groups for optimization...',
        'Detecting potential circular dependencies...'
      ],
      reasoning: [
        ['Graph built: 847 nodes, 2,341 edges', 'PLC-LINE-03 has 4 downstream dependencies', 'Impact radius: 5 devices total'],
        ['Topological sort complete - valid DAG confirmed', 'No circular dependencies detected', 'Critical path length: 4 devices'],
        ['Recovery sequence: PLC → SCADA → HMI → ROBOT → SCANNER', 'Parallel groups identified: [PLC], [SCADA, HMI], [ROBOT, SCANNER]', 'Estimated coordination time: 7.2 minutes']
      ]
    },
    'COMPLIANCE_GUARDIAN': {
      thinking: [
        'Validating recovery actions against FDA 21 CFR Part 11...',
        'Generating tamper-evident audit trail entries...',
        'Preparing electronic signature requirements...',
        'Checking documentation completeness for regulatory submission...',
        'Calculating compliance score across all applicable standards...'
      ],
      reasoning: [
        ['FDA 21 CFR Part 11: 23/24 requirements met', 'Missing: Electronic signature on final authorization', 'ISO 27001: 18/18 requirements met'],
        ['Audit trail: 47 entries generated with SHA-256 hashes', 'Chain of custody maintained for all evidence', 'Documentation package 94% complete'],
        ['Compliance score: 97.2%', 'Regulatory submission ready pending e-signature', 'Recommending human authorization before execution']
      ]
    },
    'EXECUTION_CONTROLLER': {
      thinking: [
        'Preparing execution environment with rollback capabilities...',
        'Creating pre-execution checkpoint for recovery...',
        'Executing recovery step 1: Backup current state...',
        'Monitoring step execution with real-time validation...',
        'Verifying checkpoint conditions before proceeding...'
      ],
      reasoning: [
        ['Execution environment verified - all dependencies available', 'Rollback plan staged and tested', 'Checkpoint 1 created: pre-execution state saved'],
        ['Step 1/5 executing: PLC configuration restore', 'Progress: 67% - uploading configuration', 'No errors detected - proceeding'],
        ['Step 1/5 complete - validation passed', 'Device communication confirmed', 'Proceeding to step 2/5']
      ]
    },
    'VALIDATION_AUDITOR': {
      thinking: [
        'Preparing comprehensive validation test suite...',
        'Executing communication tests across all affected devices...',
        'Validating configuration state against expected values...',
        'Running safety verification checks...',
        'Generating validation report with confidence metrics...'
      ],
      reasoning: [
        ['Test suite prepared: 15 tests across 3 categories', 'Communication tests: 5, Configuration tests: 5, Safety tests: 5', 'Executing in parallel where possible'],
        ['Communication tests: 5/5 PASSED', 'Configuration tests: 5/5 PASSED', 'Safety tests: 5/5 PASSED'],
        ['All 15 validation tests PASSED', 'System validated for production restart', 'Confidence: 99.2%']
      ]
    }
  };

  // ============================================================================
  // TOOL DEFINITIONS
  // ============================================================================

  private readonly TOOL_DEFINITIONS: Record<string, { name: string; category: ToolCall['toolCategory']; description: string }> = {
    'query_telemetry': { name: 'Query Telemetry Database', category: 'DATA_RETRIEVAL', description: 'Retrieve real-time and historical telemetry data' },
    'analyze_logs': { name: 'Log Analysis Engine', category: 'ANALYSIS', description: 'Parse and analyze system logs for patterns' },
    'compare_configs': { name: 'Configuration Comparator', category: 'ANALYSIS', description: 'Compare device configurations' },
    'run_anomaly_detection': { name: 'Anomaly Detection Engine', category: 'ANALYSIS', description: 'Execute ML-based anomaly detection' },
    'build_dependency_graph': { name: 'Dependency Graph Builder', category: 'ANALYSIS', description: 'Construct system dependency graph' },
    'run_monte_carlo': { name: 'Monte Carlo Simulator', category: 'ANALYSIS', description: 'Run probabilistic simulations' },
    'send_notification': { name: 'Notification Service', category: 'COMMUNICATION', description: 'Send alerts and notifications' },
    'request_approval': { name: 'Approval Workflow', category: 'COMMUNICATION', description: 'Initiate human approval request' },
    'execute_restore': { name: 'Configuration Restore', category: 'EXECUTION', description: 'Restore device configuration from backup' },
    'create_checkpoint': { name: 'Checkpoint Manager', category: 'EXECUTION', description: 'Create recovery checkpoint' },
    'run_validation_test': { name: 'Validation Test Runner', category: 'VALIDATION', description: 'Execute validation tests' },
    'generate_audit_entry': { name: 'Audit Trail Generator', category: 'VALIDATION', description: 'Create tamper-evident audit entry' }
  };

  constructor() {}

  // ============================================================================
  // PUBLIC API - SCENARIO GENERATION
  // ============================================================================

  generateScenarioInput(crisisIndex: number = 0): ScenarioInput {
    const scenario = this.CRISIS_SCENARIOS[crisisIndex % this.CRISIS_SCENARIOS.length];
    return {
      id: `SCENARIO-${Date.now()}`,
      name: scenario.name!,
      description: scenario.description!,
      crisisType: scenario.crisisType!,
      severity: scenario.severity!,
      affectedSystem: scenario.affectedSystem!,
      parameters: {
        maxDowntimeMinutes: 15,
        maxBudget: 50000,
        riskTolerance: 'MODERATE',
        prioritizeSpeed: true,
        requireManualApproval: true,
        notifyStakeholders: ['plant-manager@company.com', 'shift-supervisor@company.com']
      },
      constraints: {
        excludedDevices: [],
        requiredCompliance: ['FDA_21_CFR_PART_11', 'ISO_27001', 'IEC_62443'],
        minimumSuccessRate: 90
      },
      objectives: [
        { id: 'OBJ-1', description: 'Minimize production downtime', priority: 1, measurable: 'Downtime duration', targetValue: 10, unit: 'minutes' },
        { id: 'OBJ-2', description: 'Ensure regulatory compliance', priority: 2, measurable: 'Compliance score', targetValue: 95, unit: '%' },
        { id: 'OBJ-3', description: 'Prevent data loss', priority: 3, measurable: 'Data integrity', targetValue: 100, unit: '%' }
      ],
      createdAt: new Date(),
      createdBy: 'System Administrator'
    };
  }

  // ============================================================================
  // AGENT GENERATION
  // ============================================================================

  generateAgents(): Agent[] {
    return this.AGENT_DEFINITIONS.map(def => ({
      ...def,
      state: 'DORMANT',
      currentThought: null,
      toolCalls: [],
      messages: [],
      memory: {
        shortTerm: [],
        longTerm: this.generateLongTermMemory(def.role),
        workingMemory: [],
        retrievals: []
      },
      metrics: {
        tasksCompleted: 0,
        avgResponseTime: 0,
        accuracyScore: 0,
        toolCallsCount: 0,
        messagesExchanged: 0,
        decisionsInfluenced: 0
      }
    }));
  }

  generateAgentThought(role: AgentRole, index: number = 0): AgentThought {
    const templates = this.THOUGHT_TEMPLATES[role];
    const thinkingIndex = index % templates.thinking.length;
    const reasoningIndex = index % templates.reasoning.length;

    return {
      id: `THOUGHT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: this.getThinkingType(role, index),
      content: templates.thinking[thinkingIndex],
      reasoning: templates.reasoning[reasoningIndex],
      confidence: 85 + Math.random() * 15,
      alternatives: this.generateAlternatives(role),
      timestamp: new Date(),
      durationMs: 500 + Math.random() * 2000
    };
  }

  generateToolCall(toolKey: string, status: ToolCall['status'] = 'SUCCESS'): ToolCall {
    const tool = this.TOOL_DEFINITIONS[toolKey];
    return {
      id: `TOOL-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      toolName: tool.name,
      toolCategory: tool.category,
      input: this.generateToolInput(toolKey),
      output: status === 'SUCCESS' ? this.generateToolOutput(toolKey) : null,
      status,
      startTime: new Date(Date.now() - 1000),
      endTime: status !== 'PENDING' && status !== 'EXECUTING' ? new Date() : undefined,
      durationMs: status !== 'PENDING' && status !== 'EXECUTING' ? 500 + Math.random() * 1500 : undefined
    };
  }

  generateAgentMessage(fromRole: AgentRole, toRole: AgentRole, type: AgentMessage['type']): AgentMessage {
    return {
      id: `MSG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      fromAgent: fromRole,
      toAgent: toRole,
      type,
      priority: type === 'ALERT' ? 'CRITICAL' : 'NORMAL',
      subject: this.getMessageSubject(fromRole, toRole, type),
      content: this.getMessageContent(fromRole, toRole, type),
      timestamp: new Date(),
      acknowledged: false
    };
  }

  // ============================================================================
  // WORKFLOW GENERATION
  // ============================================================================

  generateWorkflowPhases(): WorkflowPhaseDetail[] {
    return [
      {
        phase: 'INPUT_CONFIGURATION',
        name: 'Scenario Configuration',
        description: 'Define crisis parameters and constraints',
        status: 'PENDING',
        progress: 0,
        activeAgents: [],
        outputs: []
      },
      {
        phase: 'AGENT_INITIALIZATION',
        name: 'Agent Activation',
        description: 'Initialize and activate AI agent ensemble',
        status: 'PENDING',
        progress: 0,
        activeAgents: ['MASTER_ORCHESTRATOR'],
        outputs: []
      },
      {
        phase: 'CRISIS_ANALYSIS',
        name: 'Crisis Analysis',
        description: 'Multi-agent analysis of crisis and root cause',
        status: 'PENDING',
        progress: 0,
        activeAgents: ['ANOMALY_SENTINEL', 'FORENSIC_INVESTIGATOR', 'DEPENDENCY_MAPPER'],
        outputs: []
      },
      {
        phase: 'STRATEGY_GENERATION',
        name: 'Strategy Generation',
        description: 'Generate and evaluate recovery strategies',
        status: 'PENDING',
        progress: 0,
        activeAgents: ['RECOVERY_STRATEGIST', 'COMPLIANCE_GUARDIAN'],
        outputs: []
      },
      {
        phase: 'HUMAN_APPROVAL',
        name: 'Human Approval',
        description: 'Human-in-the-loop decision point',
        status: 'PENDING',
        progress: 0,
        activeAgents: [],
        outputs: []
      },
      {
        phase: 'RECOVERY_EXECUTION',
        name: 'Recovery Execution',
        description: 'Execute approved recovery plan',
        status: 'PENDING',
        progress: 0,
        activeAgents: ['EXECUTION_CONTROLLER'],
        outputs: []
      },
      {
        phase: 'VALIDATION_TESTING',
        name: 'Validation Testing',
        description: 'Validate recovery success',
        status: 'PENDING',
        progress: 0,
        activeAgents: ['VALIDATION_AUDITOR'],
        outputs: []
      },
      {
        phase: 'OUTPUT_GENERATION',
        name: 'Results & Analytics',
        description: 'Generate comprehensive output and recommendations',
        status: 'PENDING',
        progress: 0,
        activeAgents: ['MASTER_ORCHESTRATOR', 'COMPLIANCE_GUARDIAN'],
        outputs: []
      }
    ];
  }

  // ============================================================================
  // DECISION GENERATION
  // ============================================================================

  generateDecisionOptions(): DecisionOption[] {
    return [
      {
        id: 'OPTION-A',
        name: 'Full System Restore',
        description: 'Restore PLC-LINE-03 to last known good backup from 8:45 AM (2 hours before issue)',
        pros: [
          'Highest success probability (98%)',
          'Complete state restoration with validation',
          'Proven approach - 43 similar successful recoveries',
          'Full audit trail and compliance documentation'
        ],
        cons: [
          'Longer downtime (6 minutes vs 3 minutes)',
          'Loses 2 hours of production parameter optimizations',
          'Requires full validation suite'
        ],
        riskLevel: 'LOW',
        successProbability: 98,
        estimatedImpact: { time: 6, cost: 12000, quality: 98 },
        recommendedBy: ['RECOVERY_STRATEGIST', 'COMPLIANCE_GUARDIAN'],
        confidence: 96,
        isRecommended: true
      },
      {
        id: 'OPTION-B',
        name: 'Selective Parameter Reset',
        description: 'Reset only the modified motor_speed parameter to original value (1500 RPM)',
        pros: [
          'Fastest recovery time (3 minutes)',
          'Preserves recent production optimizations',
          'Minimal system disruption',
          'Lower cost impact'
        ],
        cons: [
          'Lower success probability (85%)',
          '15% chance of incomplete resolution',
          'May require fallback to Option A',
          'Less comprehensive validation'
        ],
        riskLevel: 'MEDIUM',
        successProbability: 85,
        estimatedImpact: { time: 3, cost: 6000, quality: 85 },
        recommendedBy: ['RECOVERY_STRATEGIST'],
        confidence: 82,
        isRecommended: false
      },
      {
        id: 'OPTION-C',
        name: 'Manual Expert Intervention',
        description: 'Pause automated recovery and dispatch engineering team for manual investigation',
        pros: [
          'Maximum human control and oversight',
          'Custom solution tailored to specific situation',
          'Opportunity for deeper investigation'
        ],
        cons: [
          'Significantly longer downtime (45-90 minutes)',
          'Lower success probability (70%)',
          'Requires expert engineer availability',
          'Much higher cost ($135K vs $12K)',
          'Regulatory documentation burden'
        ],
        riskLevel: 'HIGH',
        successProbability: 70,
        estimatedImpact: { time: 67, cost: 135000, quality: 70 },
        recommendedBy: [],
        confidence: 65,
        isRecommended: false
      }
    ];
  }

  generateApprovalRequest(decisionId: string): ApprovalRequest {
    return {
      id: `APPROVAL-${Date.now()}`,
      decisionId,
      type: 'EXPEDITED',
      requiredApprovers: [
        { userId: 'USR-001', name: 'Sarah Chen', role: 'Plant Manager', required: true },
        { userId: 'USR-002', name: 'Mike Rodriguez', role: 'Shift Supervisor', required: false }
      ],
      currentApprovals: [],
      status: 'PENDING',
      requestedAt: new Date(),
      deadline: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes
      escalationPath: ['Engineering Director', 'VP Operations', 'COO']
    };
  }

  // ============================================================================
  // RECOVERY PLAN GENERATION
  // ============================================================================

  generateRecoveryPlan(): RecoveryPlan {
    return {
      id: `PLAN-${Date.now()}`,
      name: 'Full System Restore - PLC-LINE-03',
      description: 'Complete restoration of Assembly Line Controller to last known good state',
      strategy: 'FULL_RESTORE',
      steps: this.generateRecoverySteps(),
      checkpoints: this.generateCheckpoints(),
      rollbackPlan: {
        triggerConditions: [
          'Step failure with severity > HIGH',
          'Validation test failure',
          'Communication loss during execution',
          'Manual abort requested'
        ],
        steps: [],
        estimatedDuration: 2,
        dataPreservation: ['Current configuration backup', 'Telemetry data', 'Audit logs']
      },
      estimatedDuration: 6,
      successProbability: 98,
      riskAssessment: {
        overallRisk: 'LOW',
        factors: [
          { name: 'Configuration Complexity', description: 'Standard PLC configuration', likelihood: 0.1, impact: 0.3, score: 0.03 },
          { name: 'Dependency Chain', description: '4 downstream devices', likelihood: 0.2, impact: 0.4, score: 0.08 },
          { name: 'Data Currency', description: 'Backup 2 hours old', likelihood: 0.15, impact: 0.2, score: 0.03 }
        ],
        mitigations: [
          { riskId: 'R1', action: 'Pre-execution checkpoint created', effectiveness: 0.95, implemented: true },
          { riskId: 'R2', action: 'Rollback plan staged', effectiveness: 0.90, implemented: true },
          { riskId: 'R3', action: 'Communication monitoring active', effectiveness: 0.85, implemented: true }
        ],
        residualRisk: 0.08
      }
    };
  }

  generateRecoverySteps(): RecoveryStep[] {
    return [
      {
        id: 'STEP-1',
        sequenceNumber: 1,
        name: 'Backup Current State',
        description: 'Create backup of current PLC configuration before restoration',
        targetDevice: 'PLC-LINE-03',
        action: 'BACKUP_CONFIGURATION',
        parameters: { includeMemory: true, includeProgram: true },
        status: 'PENDING',
        progress: 0,
        canRollback: false
      },
      {
        id: 'STEP-2',
        sequenceNumber: 2,
        name: 'Stop PLC Operations',
        description: 'Safely stop PLC operations and notify downstream devices',
        targetDevice: 'PLC-LINE-03',
        action: 'SAFE_STOP',
        parameters: { gracefulShutdown: true, notifyDownstream: true },
        status: 'PENDING',
        progress: 0,
        canRollback: true,
        rollbackAction: 'RESUME_OPERATIONS'
      },
      {
        id: 'STEP-3',
        sequenceNumber: 3,
        name: 'Restore Configuration',
        description: 'Upload last known good configuration from 8:45 AM backup',
        targetDevice: 'PLC-LINE-03',
        action: 'RESTORE_CONFIGURATION',
        parameters: { backupId: 'BKP-20241201-0845', validateChecksum: true },
        status: 'PENDING',
        progress: 0,
        canRollback: true,
        rollbackAction: 'RESTORE_PREVIOUS'
      },
      {
        id: 'STEP-4',
        sequenceNumber: 4,
        name: 'Restart PLC',
        description: 'Restart PLC with restored configuration',
        targetDevice: 'PLC-LINE-03',
        action: 'RESTART',
        parameters: { warmStart: true, verifyBootSequence: true },
        status: 'PENDING',
        progress: 0,
        canRollback: true,
        rollbackAction: 'EMERGENCY_STOP'
      },
      {
        id: 'STEP-5',
        sequenceNumber: 5,
        name: 'Verify Communication',
        description: 'Verify communication with all downstream devices',
        targetDevice: 'ALL',
        action: 'VERIFY_COMMUNICATION',
        parameters: { devices: ['SCADA-MAIN', 'HMI-OP-03', 'ROBOT-01', 'QC-SCANNER-02'] },
        status: 'PENDING',
        progress: 0,
        canRollback: false
      }
    ];
  }

  generateCheckpoints(): Checkpoint[] {
    return [
      {
        id: 'CP-1',
        name: 'Pre-Execution Checkpoint',
        afterStep: 1,
        type: 'AUTOMATIC',
        status: 'PENDING',
        validations: [
          { name: 'Backup created successfully', condition: 'backup.status === SUCCESS', status: 'PENDING' },
          { name: 'Backup integrity verified', condition: 'backup.checksum.valid', status: 'PENDING' }
        ]
      },
      {
        id: 'CP-2',
        name: 'Configuration Restore Checkpoint',
        afterStep: 3,
        type: 'AUTOMATIC',
        status: 'PENDING',
        validations: [
          { name: 'Configuration uploaded', condition: 'config.uploadStatus === SUCCESS', status: 'PENDING' },
          { name: 'Configuration checksum valid', condition: 'config.checksum.match', status: 'PENDING' },
          { name: 'No parameter conflicts', condition: 'config.conflicts.length === 0', status: 'PENDING' }
        ]
      },
      {
        id: 'CP-3',
        name: 'Final Validation Checkpoint',
        afterStep: 5,
        type: 'MANUAL_APPROVAL',
        status: 'PENDING',
        validations: [
          { name: 'All devices communicating', condition: 'devices.all.status === ONLINE', status: 'PENDING' },
          { name: 'Safety systems operational', condition: 'safety.status === ACTIVE', status: 'PENDING' },
          { name: 'Production ready', condition: 'production.readiness === TRUE', status: 'PENDING' }
        ]
      }
    ];
  }

  // ============================================================================
  // OUTPUT GENERATION
  // ============================================================================

  generateWorkflowOutput(scenarioInput: ScenarioInput): WorkflowOutput {
    return {
      id: `OUTPUT-${Date.now()}`,
      workflowId: `WF-${Date.now()}`,
      summary: {
        title: 'Production Crisis Successfully Resolved',
        outcome: 'SUCCESS',
        keyHighlights: [
          'Crisis detected and analyzed in 45 seconds',
          'Root cause identified: Unauthorized parameter modification',
          'Recovery completed in 8.7 minutes (vs 150 min manual estimate)',
          'Zero production units lost due to proactive detection',
          'Full regulatory compliance maintained throughout'
        ],
        criticalDecisions: [
          'AI recommended Full System Restore strategy (98% success probability)',
          'Human approval obtained from Plant Manager in 23 seconds',
          'Automated execution with 3 validation checkpoints'
        ],
        valueDelivered: {
          timeSaved: 141.3,
          costAvoided: 282440,
          riskMitigated: 'Prevented catastrophic production line failure affecting 4 downstream systems'
        },
        nextSteps: [
          'Implement recommended access controls within 24 hours',
          'Schedule security review for unauthorized access pattern',
          'Update change management procedures',
          'Conduct team briefing on incident'
        ]
      },
      technicalDetails: {
        rootCauseAnalysis: {
          primaryCause: 'Unauthorized modification of motor_speed parameter from 1500 RPM to 2200 RPM',
          contributingFactors: [
            'Insufficient access controls on PLC programming interface',
            'Missing change management approval workflow',
            'Lack of real-time parameter validation',
            'No automated drift detection for critical parameters'
          ],
          evidenceChain: this.generateEvidenceChain(),
          confidence: 96
        },
        recoveryActions: {
          totalSteps: 5,
          successfulSteps: 5,
          failedSteps: 0,
          rollbacksPerformed: 0
        },
        systemState: {
          before: {
            timestamp: new Date(Date.now() - 600000),
            devices: [
              { deviceId: 'PLC-LINE-03', status: 'CRITICAL', healthScore: 23, lastBackup: new Date(Date.now() - 7200000), configVersion: '2.8.1-modified' },
              { deviceId: 'SCADA-MAIN', status: 'WARNING', healthScore: 67, lastBackup: new Date(Date.now() - 3600000), configVersion: '2021.1' },
              { deviceId: 'HMI-OP-03', status: 'WARNING', healthScore: 72, lastBackup: new Date(Date.now() - 3600000), configVersion: '7.5.2' },
              { deviceId: 'ROBOT-01', status: 'WARNING', healthScore: 78, lastBackup: new Date(Date.now() - 3600000), configVersion: '6.12.5' }
            ],
            overallHealth: 45,
            activeAlerts: 4,
            productionStatus: 'DEGRADED'
          },
          after: {
            timestamp: new Date(),
            devices: [
              { deviceId: 'PLC-LINE-03', status: 'HEALTHY', healthScore: 98, lastBackup: new Date(), configVersion: '2.8.1' },
              { deviceId: 'SCADA-MAIN', status: 'HEALTHY', healthScore: 99, lastBackup: new Date(), configVersion: '2021.1' },
              { deviceId: 'HMI-OP-03', status: 'HEALTHY', healthScore: 98, lastBackup: new Date(), configVersion: '7.5.2' },
              { deviceId: 'ROBOT-01', status: 'HEALTHY', healthScore: 99, lastBackup: new Date(), configVersion: '6.12.5' }
            ],
            overallHealth: 98,
            activeAlerts: 0,
            productionStatus: 'RUNNING'
          },
          delta: [
            'PLC-LINE-03 health: 23% → 98% (+75%)',
            'Overall system health: 45% → 98% (+53%)',
            'Active alerts: 4 → 0',
            'Production status: DEGRADED → RUNNING'
          ]
        },
        performanceMetrics: {
          totalDuration: 522000, // 8.7 minutes in ms
          agentProcessingTime: 45000, // 45 seconds
          humanWaitTime: 23000, // 23 seconds approval
          executionTime: 454000 // ~7.5 minutes
        }
      },
      businessMetrics: {
        financialImpact: {
          downtimeCostAvoided: 250000,
          productionLossAvoided: 25000,
          laborCostSaved: 7440,
          totalSavings: 282440
        },
        operationalImpact: {
          mttr: 8.7,
          availabilityImpact: 0.15,
          productionUnitsAffected: 0,
          qualityImpact: 'No impact - proactive recovery prevented defects'
        },
        comparisonToManual: {
          manualEstimatedTime: 150,
          actualTime: 8.7,
          timeSavingsPercent: 94.2,
          costSavingsPercent: 91.2
        },
        roi: {
          investmentCost: 15000,
          returnValue: 282440,
          roiPercent: 1783,
          paybackPeriod: 'Immediate - single incident ROI positive'
        }
      },
      compliance: {
        standards: [
          { standard: 'FDA_21_CFR_PART_11', status: 'COMPLIANT', requirements: [], overallScore: 100 },
          { standard: 'ISO_27001', status: 'COMPLIANT', requirements: [], overallScore: 98 },
          { standard: 'IEC_62443', status: 'COMPLIANT', requirements: [], overallScore: 97 }
        ],
        auditTrail: this.generateAuditTrail(),
        signatures: [
          {
            id: 'SIG-001',
            signerId: 'USR-001',
            signerName: 'Sarah Chen',
            signerRole: 'Plant Manager',
            purpose: 'Recovery Plan Approval',
            timestamp: new Date(Date.now() - 480000),
            method: 'MFA',
            signatureHash: 'sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
            verified: true
          }
        ],
        documentationComplete: true,
        regulatoryReady: true
      },
      recommendations: this.generateRecommendations(),
      artifacts: [
        { id: 'ART-1', type: 'REPORT', name: 'Executive Summary Report', format: 'PDF', size: 245000, generatedAt: new Date(), downloadUrl: '/api/artifacts/ART-1', retentionPeriod: '7 years' },
        { id: 'ART-2', type: 'REPORT', name: 'Technical Analysis Report', format: 'PDF', size: 1250000, generatedAt: new Date(), downloadUrl: '/api/artifacts/ART-2', retentionPeriod: '7 years' },
        { id: 'ART-3', type: 'AUDIT_TRAIL', name: 'Complete Audit Trail', format: 'XML', size: 89000, generatedAt: new Date(), downloadUrl: '/api/artifacts/ART-3', retentionPeriod: '10 years' },
        { id: 'ART-4', type: 'LOG', name: 'Agent Activity Logs', format: 'JSON', size: 456000, generatedAt: new Date(), downloadUrl: '/api/artifacts/ART-4', retentionPeriod: '5 years' },
        { id: 'ART-5', type: 'CONFIGURATION', name: 'Configuration Backup', format: 'JSON', size: 125000, generatedAt: new Date(), downloadUrl: '/api/artifacts/ART-5', retentionPeriod: '3 years' }
      ],
      generatedAt: new Date()
    };
  }

  // ============================================================================
  // TIMELINE GENERATION
  // ============================================================================

  generateTimelineEvents(): TimelineEvent[] {
    const baseTime = Date.now() - 600000; // 10 minutes ago
    return [
      { id: 'EVT-1', timestamp: new Date(baseTime), type: 'WORKFLOW_STARTED', category: 'SYSTEM', title: 'Agentic Workflow Initiated', description: 'Crisis recovery workflow started with scenario input', actor: 'System', actorType: 'SYSTEM', severity: 'INFO' },
      { id: 'EVT-2', timestamp: new Date(baseTime + 1000), type: 'AGENT_ACTIVATED', category: 'AGENT', title: 'Master Orchestrator Activated', description: 'ARIA initialized and loading context', actor: 'MASTER_ORCHESTRATOR', actorType: 'AGENT', severity: 'INFO' },
      { id: 'EVT-3', timestamp: new Date(baseTime + 3000), type: 'AGENT_ACTIVATED', category: 'AGENT', title: 'Anomaly Sentinel Activated', description: 'SENTINEL initialized for anomaly analysis', actor: 'ANOMALY_SENTINEL', actorType: 'AGENT', severity: 'INFO' },
      { id: 'EVT-4', timestamp: new Date(baseTime + 5000), type: 'TOOL_CALLED', category: 'AGENT', title: 'Telemetry Query Executed', description: 'Retrieved 127,493 telemetry data points', actor: 'ANOMALY_SENTINEL', actorType: 'AGENT', severity: 'INFO' },
      { id: 'EVT-5', timestamp: new Date(baseTime + 15000), type: 'AGENT_THINKING', category: 'AGENT', title: 'Anomaly Analysis Complete', description: 'Confirmed critical anomaly with 94% confidence', actor: 'ANOMALY_SENTINEL', actorType: 'AGENT', severity: 'WARNING' },
      { id: 'EVT-6', timestamp: new Date(baseTime + 20000), type: 'MESSAGE_SENT', category: 'AGENT', title: 'Inter-Agent Communication', description: 'Anomaly report sent to Forensic Investigator', actor: 'ANOMALY_SENTINEL', actorType: 'AGENT', severity: 'INFO' },
      { id: 'EVT-7', timestamp: new Date(baseTime + 25000), type: 'AGENT_ACTIVATED', category: 'AGENT', title: 'Forensic Investigator Activated', description: 'SHERLOCK starting root cause analysis', actor: 'FORENSIC_INVESTIGATOR', actorType: 'AGENT', severity: 'INFO' },
      { id: 'EVT-8', timestamp: new Date(baseTime + 35000), type: 'DECISION_MADE', category: 'DECISION', title: 'Root Cause Identified', description: 'Unauthorized parameter modification confirmed (96% confidence)', actor: 'FORENSIC_INVESTIGATOR', actorType: 'AGENT', severity: 'SUCCESS' },
      { id: 'EVT-9', timestamp: new Date(baseTime + 45000), type: 'APPROVAL_REQUESTED', category: 'HUMAN', title: 'Human Approval Requested', description: 'Recovery plan requires Plant Manager approval', actor: 'MASTER_ORCHESTRATOR', actorType: 'AGENT', severity: 'WARNING' },
      { id: 'EVT-10', timestamp: new Date(baseTime + 68000), type: 'APPROVAL_RECEIVED', category: 'HUMAN', title: 'Approval Granted', description: 'Sarah Chen approved recovery plan', actor: 'Sarah Chen', actorType: 'HUMAN', severity: 'SUCCESS' },
      { id: 'EVT-11', timestamp: new Date(baseTime + 70000), type: 'STEP_STARTED', category: 'EXECUTION', title: 'Recovery Execution Started', description: 'Step 1/5: Backup Current State', actor: 'EXECUTION_CONTROLLER', actorType: 'AGENT', severity: 'INFO' },
      { id: 'EVT-12', timestamp: new Date(baseTime + 520000), type: 'VALIDATION_PASSED', category: 'EXECUTION', title: 'All Validations Passed', description: '15/15 tests passed - system ready for production', actor: 'VALIDATION_AUDITOR', actorType: 'AGENT', severity: 'SUCCESS' },
      { id: 'EVT-13', timestamp: new Date(baseTime + 522000), type: 'WORKFLOW_COMPLETED', category: 'SYSTEM', title: 'Workflow Completed Successfully', description: 'Crisis resolved - all systems operational', actor: 'MASTER_ORCHESTRATOR', actorType: 'AGENT', severity: 'SUCCESS' }
    ];
  }

  // ============================================================================
  // PRIVATE HELPERS
  // ============================================================================

  private generateLongTermMemory(role: AgentRole): any[] {
    const memories: Record<AgentRole, any[]> = {
      'MASTER_ORCHESTRATOR': [
        { id: 'MEM-1', type: 'PATTERN', content: 'Memory leak incidents typically require full restore for best results', relevanceScore: 0.95, source: 'Historical Analysis', timestamp: new Date(Date.now() - 86400000) },
        { id: 'MEM-2', type: 'PROCEDURE', content: 'Always activate forensic and dependency agents in parallel for efficiency', relevanceScore: 0.88, source: 'Best Practices', timestamp: new Date(Date.now() - 172800000) }
      ],
      'ANOMALY_SENTINEL': [
        { id: 'MEM-3', type: 'PATTERN', content: 'PLC memory growth >2%/min indicates memory leak with 94% accuracy', relevanceScore: 0.96, source: 'ML Model Training', timestamp: new Date(Date.now() - 259200000) }
      ],
      'FORENSIC_INVESTIGATOR': [
        { id: 'MEM-4', type: 'PATTERN', content: 'Unauthorized changes often correlate with missing ITSM tickets', relevanceScore: 0.91, source: 'Historical Analysis', timestamp: new Date(Date.now() - 345600000) }
      ],
      'RECOVERY_STRATEGIST': [
        { id: 'MEM-5', type: 'LEARNING', content: 'Full restore has 98.2% success rate in similar scenarios', relevanceScore: 0.97, source: 'Outcome Analysis', timestamp: new Date(Date.now() - 432000000) }
      ],
      'DEPENDENCY_MAPPER': [
        { id: 'MEM-6', type: 'FACT', content: 'PLC-LINE-03 is critical node with 4 downstream dependencies', relevanceScore: 0.99, source: 'Topology Database', timestamp: new Date(Date.now() - 518400000) }
      ],
      'COMPLIANCE_GUARDIAN': [
        { id: 'MEM-7', type: 'CONSTRAINT', content: 'FDA 21 CFR Part 11 requires electronic signatures for production changes', relevanceScore: 1.0, source: 'Regulatory Database', timestamp: new Date(Date.now() - 604800000) }
      ],
      'EXECUTION_CONTROLLER': [
        { id: 'MEM-8', type: 'PROCEDURE', content: 'Always create checkpoint before configuration restore', relevanceScore: 0.99, source: 'Best Practices', timestamp: new Date(Date.now() - 691200000) }
      ],
      'VALIDATION_AUDITOR': [
        { id: 'MEM-9', type: 'PROCEDURE', content: 'Safety tests must pass before authorizing production restart', relevanceScore: 1.0, source: 'Safety Protocol', timestamp: new Date(Date.now() - 777600000) }
      ]
    };
    return memories[role] || [];
  }

  private getThinkingType(role: AgentRole, index: number): any {
    const types: any[] = ['ANALYZING', 'REASONING', 'PLANNING', 'EVALUATING', 'SYNTHESIZING', 'DECIDING'];
    return types[index % types.length];
  }

  private generateAlternatives(role: AgentRole): string[] {
    const alternatives: Record<AgentRole, string[]> = {
      'MASTER_ORCHESTRATOR': ['Sequential agent activation', 'Limited agent ensemble', 'Escalate to human immediately'],
      'ANOMALY_SENTINEL': ['Wait for more data points', 'Lower confidence threshold', 'Request manual verification'],
      'FORENSIC_INVESTIGATOR': ['Expand log search window', 'Include additional data sources', 'Request expert consultation'],
      'RECOVERY_STRATEGIST': ['Conservative approach', 'Aggressive time optimization', 'Hybrid strategy'],
      'DEPENDENCY_MAPPER': ['Static topology only', 'Include soft dependencies', 'Expand impact radius'],
      'COMPLIANCE_GUARDIAN': ['Expedited compliance path', 'Full compliance audit', 'Defer compliance check'],
      'EXECUTION_CONTROLLER': ['Parallel execution', 'Sequential with validation', 'Hybrid approach'],
      'VALIDATION_AUDITOR': ['Quick validation', 'Comprehensive suite', 'Sampling approach']
    };
    return alternatives[role] || [];
  }

  private generateToolInput(toolKey: string): Record<string, any> {
    const inputs: Record<string, Record<string, any>> = {
      'query_telemetry': { deviceId: 'PLC-LINE-03', timeRange: '24h', metrics: ['memory_usage', 'cpu_usage'] },
      'analyze_logs': { source: 'PLC-LINE-03', timeWindow: '24h', patterns: ['error', 'warning', 'config_change'] },
      'compare_configs': { deviceId: 'PLC-LINE-03', baseline: 'last_known_good', current: 'active' },
      'run_anomaly_detection': { data: 'telemetry_stream', algorithms: ['zscore', 'isolation_forest', 'ewma'] },
      'build_dependency_graph': { rootDevice: 'PLC-LINE-03', depth: 3, includeIndirect: true },
      'run_monte_carlo': { iterations: 10000, scenarios: 3, confidenceLevel: 0.95 },
      'execute_restore': { deviceId: 'PLC-LINE-03', backupId: 'BKP-20241201-0845', validateChecksum: true },
      'run_validation_test': { category: 'all', devices: ['PLC-LINE-03', 'SCADA-MAIN', 'HMI-OP-03'] }
    };
    return inputs[toolKey] || {};
  }

  private generateToolOutput(toolKey: string): Record<string, any> {
    const outputs: Record<string, Record<string, any>> = {
      'query_telemetry': { dataPoints: 127493, anomaliesDetected: 1, timeRange: '2024-12-01T00:00:00Z to 2024-12-01T10:45:00Z' },
      'analyze_logs': { entriesAnalyzed: 127493, patternsFound: 3, criticalEvents: 1 },
      'compare_configs': { differences: 1, parameter: 'motor_speed', oldValue: 1500, newValue: 2200 },
      'run_anomaly_detection': { anomalyScore: 0.94, confidence: 94, method: 'ensemble' },
      'build_dependency_graph': { nodes: 5, edges: 4, criticalPath: ['PLC-LINE-03', 'SCADA-MAIN', 'ROBOT-01'] },
      'run_monte_carlo': { optionA: { p95Cost: 14500, successProb: 0.98 }, optionB: { p95Cost: 9200, successProb: 0.85 } },
      'execute_restore': { status: 'SUCCESS', duration: 45000, checksum: 'valid' },
      'run_validation_test': { totalTests: 15, passed: 15, failed: 0, duration: 120000 }
    };
    return outputs[toolKey] || { status: 'SUCCESS' };
  }

  private getMessageSubject(from: AgentRole, to: AgentRole, type: AgentMessage['type']): string {
    if (type === 'ALERT') return 'CRITICAL: Anomaly Detection Alert';
    if (type === 'HANDOFF') return `Task Handoff: ${from} → ${to}`;
    if (type === 'REQUEST') return `Analysis Request from ${from}`;
    if (type === 'RESPONSE') return `Analysis Complete: Response from ${from}`;
    return `Broadcast: System Update`;
  }

  private getMessageContent(from: AgentRole, to: AgentRole, type: AgentMessage['type']): string {
    const contents: Record<AgentMessage['type'], string> = {
      'ALERT': 'Critical anomaly detected on PLC-LINE-03. Memory usage at 89%, trending upward. Predicted failure in 4.2 minutes. Immediate analysis required.',
      'REQUEST': 'Requesting detailed analysis of device configuration and event logs. Priority: HIGH. Deadline: 60 seconds.',
      'RESPONSE': 'Analysis complete. Root cause identified with 96% confidence. Findings attached. Recommending immediate recovery action.',
      'HANDOFF': 'Task completed successfully. Handing off to next agent in workflow. All relevant context and findings included.',
      'BROADCAST': 'Workflow status update: Analysis phase complete. Proceeding to strategy generation phase.'
    };
    return contents[type];
  }

  private generateEvidenceChain(): Evidence[] {
    return [
      { id: 'EV-1', type: 'METRIC', source: 'Telemetry Database', timestamp: new Date(Date.now() - 300000), description: 'Memory usage spiked from 42% to 89% over 2 hours', data: { metric: 'memory_usage', values: [42, 55, 67, 78, 89] }, relevanceScore: 0.98 },
      { id: 'EV-2', type: 'CONFIGURATION', source: 'Config Management', timestamp: new Date(Date.now() - 7200000), description: 'Parameter motor_speed changed from 1500 to 2200 RPM', data: { parameter: 'motor_speed', oldValue: 1500, newValue: 2200, changeTime: '10:33:14 AM' }, relevanceScore: 0.99 },
      { id: 'EV-3', type: 'LOG', source: 'System Logs', timestamp: new Date(Date.now() - 7200000), description: 'No ITSM change ticket found for parameter modification', data: { searchResult: 'NO_TICKET_FOUND', searchWindow: '24h' }, relevanceScore: 0.95 },
      { id: 'EV-4', type: 'CORRELATION', source: 'AI Analysis', timestamp: new Date(Date.now() - 100000), description: 'Memory growth rate correlates with parameter change timestamp (r=0.97)', data: { correlationCoefficient: 0.97, pValue: 0.001 }, relevanceScore: 0.97 }
    ];
  }

  private generateAuditTrail(): AuditEntry[] {
    const baseTime = Date.now() - 600000;
    return [
      { id: 'AUD-1', timestamp: new Date(baseTime), action: 'WORKFLOW_INITIATED', actor: 'System', actorType: 'SYSTEM', details: 'Agentic workflow started for crisis recovery', hash: 'sha256:a1b2c3...' },
      { id: 'AUD-2', timestamp: new Date(baseTime + 1000), action: 'AGENT_ACTIVATED', actor: 'MASTER_ORCHESTRATOR', actorType: 'AGENT', details: 'Master Orchestrator agent activated', hash: 'sha256:d4e5f6...' },
      { id: 'AUD-3', timestamp: new Date(baseTime + 45000), action: 'DECISION_RECORDED', actor: 'RECOVERY_STRATEGIST', actorType: 'AGENT', details: 'Recovery strategy recommendation generated', hash: 'sha256:g7h8i9...' },
      { id: 'AUD-4', timestamp: new Date(baseTime + 68000), action: 'APPROVAL_GRANTED', actor: 'Sarah Chen', actorType: 'HUMAN', details: 'Recovery plan approved by Plant Manager', ipAddress: '192.168.1.105', sessionId: 'SES-12345', hash: 'sha256:j0k1l2...' },
      { id: 'AUD-5', timestamp: new Date(baseTime + 70000), action: 'EXECUTION_STARTED', actor: 'EXECUTION_CONTROLLER', actorType: 'AGENT', details: 'Recovery execution initiated', hash: 'sha256:m3n4o5...' },
      { id: 'AUD-6', timestamp: new Date(baseTime + 520000), action: 'VALIDATION_COMPLETE', actor: 'VALIDATION_AUDITOR', actorType: 'AGENT', details: 'All 15 validation tests passed', hash: 'sha256:p6q7r8...' },
      { id: 'AUD-7', timestamp: new Date(baseTime + 522000), action: 'WORKFLOW_COMPLETED', actor: 'MASTER_ORCHESTRATOR', actorType: 'AGENT', details: 'Crisis recovery workflow completed successfully', hash: 'sha256:s9t0u1...' }
    ];
  }

  private generateRecommendations(): Recommendation[] {
    return [
      { id: 'REC-1', category: 'IMMEDIATE', priority: 'CRITICAL', title: 'Implement Role-Based Access Control', description: 'Restrict PLC parameter modifications to authorized personnel only', rationale: 'Root cause was unauthorized parameter change - access controls would have prevented this incident', expectedBenefit: 'Prevent 90% of unauthorized change incidents', estimatedEffort: '2-3 days', status: 'PROPOSED' },
      { id: 'REC-2', category: 'SHORT_TERM', priority: 'HIGH', title: 'Deploy Change Management Workflow', description: 'Require approval workflow for all production parameter changes', rationale: 'No change ticket existed for the modification - workflow would ensure traceability', expectedBenefit: 'Complete audit trail for all changes', estimatedEffort: '1-2 weeks', status: 'PROPOSED' },
      { id: 'REC-3', category: 'SHORT_TERM', priority: 'HIGH', title: 'Real-Time Parameter Validation', description: 'Implement AI-powered validation for PLC parameter changes with anomaly alerting', rationale: 'System should detect and alert on unusual parameter values before they cause issues', expectedBenefit: 'Early detection of 95% of parameter anomalies', estimatedEffort: '2-3 weeks', status: 'PROPOSED' },
      { id: 'REC-4', category: 'LONG_TERM', priority: 'MEDIUM', title: 'Predictive Maintenance Enhancement', description: 'Enhance ML models with this incident pattern for improved prediction accuracy', rationale: 'This incident provides valuable training data for future detection', expectedBenefit: 'Improve detection accuracy by 5-10%', estimatedEffort: '1-2 months', status: 'PROPOSED' }
    ];
  }

  // ============================================================================
  // ADDITIONAL DATA GENERATORS (Required by orchestration service)
  // ============================================================================

  generateDigitalTwins(): any[] {
    return [
      { id: 'DT-001', name: 'PLC-LINE-03 Digital Twin', status: 'SYNCED', lastSync: new Date(), healthScore: 98, metrics: { cpu: 23, memory: 45, latency: 12 } },
      { id: 'DT-002', name: 'SCADA-MAIN Digital Twin', status: 'SYNCED', lastSync: new Date(), healthScore: 99, metrics: { cpu: 18, memory: 32, latency: 8 } },
      { id: 'DT-003', name: 'Robot Assembly Line Twin', status: 'SYNCED', lastSync: new Date(), healthScore: 97, metrics: { cpu: 45, memory: 67, latency: 15 } }
    ];
  }

  generateEdgeNodes(): any[] {
    return [
      { id: 'EDGE-001', name: 'Production Floor Gateway', location: 'Zone A', status: 'ONLINE', deviceCount: 12, dataRate: '2.4 GB/hr', latency: 5 },
      { id: 'EDGE-002', name: 'Quality Control Gateway', location: 'Zone B', status: 'ONLINE', deviceCount: 8, dataRate: '1.2 GB/hr', latency: 7 },
      { id: 'EDGE-003', name: 'Packaging Line Gateway', location: 'Zone C', status: 'ONLINE', deviceCount: 15, dataRate: '3.1 GB/hr', latency: 6 }
    ];
  }

  generatePredictiveInsights(): any[] {
    return [
      { id: 'INS-001', type: 'MAINTENANCE', target: 'ROBOT-01', prediction: 'Bearing replacement needed', confidence: 92, timeframe: '14 days', impact: 'HIGH' },
      { id: 'INS-002', type: 'PERFORMANCE', target: 'PLC-LINE-03', prediction: 'Efficiency decline expected', confidence: 85, timeframe: '7 days', impact: 'MEDIUM' },
      { id: 'INS-003', type: 'CAPACITY', target: 'Production Line A', prediction: 'Capacity utilization peak', confidence: 88, timeframe: '3 days', impact: 'LOW' }
    ];
  }

  generateAnomalies(): any[] {
    return [
      { id: 'ANOM-001', deviceId: 'PLC-LINE-03', type: 'PARAMETER_DRIFT', severity: 'HIGH', detectedAt: new Date(Date.now() - 300000), description: 'Motor speed parameter outside normal range', score: 0.94 },
      { id: 'ANOM-002', deviceId: 'SCADA-MAIN', type: 'LATENCY_SPIKE', severity: 'MEDIUM', detectedAt: new Date(Date.now() - 600000), description: 'Response time increased by 200%', score: 0.78 }
    ];
  }

  generateKnowledgeEntries(): any[] {
    return [
      { id: 'KB-001', category: 'PROCEDURE', title: 'PLC Recovery Standard Operating Procedure', content: 'Step-by-step guide for PLC configuration recovery', lastUpdated: new Date(Date.now() - 86400000), relevance: 0.98, usageCount: 47 },
      { id: 'KB-002', category: 'PATTERN', title: 'Memory Leak Detection Patterns', content: 'Common patterns indicating memory leak in industrial controllers', lastUpdated: new Date(Date.now() - 172800000), relevance: 0.95, usageCount: 32 },
      { id: 'KB-003', category: 'BEST_PRACTICE', title: 'Change Management Guidelines', content: 'Best practices for parameter change management in OT environments', lastUpdated: new Date(Date.now() - 259200000), relevance: 0.92, usageCount: 156 }
    ];
  }
}
