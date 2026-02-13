/**
 * AGENTIC AI SYSTEM - COMPREHENSIVE DATA MODELS
 * Fortune 500 Grade Manufacturing Crisis Recovery System
 *
 * This file defines the complete type system for a production-grade
 * multi-agent AI orchestration platform.
 */

// ============================================================================
// CORE AGENT TYPES
// ============================================================================

export type AgentRole =
  | 'MASTER_ORCHESTRATOR'      // Central coordinator - manages all agents
  | 'ANOMALY_SENTINEL'         // Real-time anomaly detection
  | 'FORENSIC_INVESTIGATOR'    // Root cause analysis
  | 'RECOVERY_STRATEGIST'      // Generates recovery options
  | 'DEPENDENCY_MAPPER'        // Maps system dependencies
  | 'COMPLIANCE_GUARDIAN'      // Ensures regulatory compliance
  | 'EXECUTION_CONTROLLER'     // Manages recovery execution
  | 'VALIDATION_AUDITOR';      // Post-recovery validation

export type AgentState =
  | 'DORMANT'        // Not yet activated
  | 'INITIALIZING'   // Loading context/memory
  | 'THINKING'       // Processing/reasoning
  | 'TOOL_CALLING'   // Executing a tool
  | 'COMMUNICATING'  // Sending/receiving messages
  | 'WAITING'        // Waiting for input/approval
  | 'COMPLETE'       // Task finished
  | 'ERROR';         // Error state

export type ThinkingType =
  | 'ANALYZING'
  | 'REASONING'
  | 'PLANNING'
  | 'EVALUATING'
  | 'SYNTHESIZING'
  | 'DECIDING';

// ============================================================================
// AGENT DEFINITIONS
// ============================================================================

export interface Agent {
  id: string;
  role: AgentRole;
  name: string;
  avatar: string;                    // Icon identifier
  description: string;
  capabilities: string[];
  state: AgentState;
  currentThought: AgentThought | null;
  toolCalls: ToolCall[];
  messages: AgentMessage[];
  memory: AgentMemory;
  metrics: AgentMetrics;
  activatedAt?: Date;
  completedAt?: Date;
}

export interface AgentThought {
  id: string;
  type: ThinkingType;
  content: string;
  reasoning: string[];               // Step-by-step reasoning
  confidence: number;                // 0-100
  alternatives: string[];            // Other options considered
  timestamp: Date;
  durationMs: number;
}

export interface ToolCall {
  id: string;
  toolName: string;
  toolCategory: 'DATA_RETRIEVAL' | 'ANALYSIS' | 'COMMUNICATION' | 'EXECUTION' | 'VALIDATION';
  input: Record<string, any>;
  output: Record<string, any> | null;
  status: 'PENDING' | 'EXECUTING' | 'SUCCESS' | 'FAILED';
  startTime: Date;
  endTime?: Date;
  durationMs?: number;
}

export interface AgentMessage {
  id: string;
  fromAgent: string;
  toAgent: string;
  type: 'REQUEST' | 'RESPONSE' | 'BROADCAST' | 'ALERT' | 'HANDOFF';
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL';
  subject: string;
  content: string;
  attachments?: MessageAttachment[];
  timestamp: Date;
  acknowledged: boolean;
}

export interface MessageAttachment {
  type: 'DATA' | 'ANALYSIS' | 'RECOMMENDATION' | 'EVIDENCE';
  name: string;
  data: any;
}

export interface AgentMemory {
  shortTerm: MemoryItem[];           // Current session context
  longTerm: MemoryItem[];            // Historical patterns
  workingMemory: MemoryItem[];       // Active task context
  retrievals: MemoryRetrieval[];     // RAG-style retrievals
}

export interface MemoryItem {
  id: string;
  type: 'FACT' | 'PATTERN' | 'PROCEDURE' | 'CONSTRAINT' | 'LEARNING';
  content: string;
  relevanceScore: number;
  source: string;
  timestamp: Date;
}

export interface MemoryRetrieval {
  query: string;
  results: MemoryItem[];
  timestamp: Date;
}

export interface AgentMetrics {
  tasksCompleted: number;
  avgResponseTime: number;
  accuracyScore: number;
  toolCallsCount: number;
  messagesExchanged: number;
  decisionsInfluenced: number;
}

// ============================================================================
// SCENARIO INPUT CONFIGURATION
// ============================================================================

export interface ScenarioInput {
  id: string;
  name: string;
  description: string;
  crisisType: CrisisType;
  severity: SeverityLevel;
  affectedSystem: SystemInfo;
  parameters: ScenarioParameters;
  constraints: ScenarioConstraints;
  objectives: ScenarioObjective[];
  createdAt: Date;
  createdBy: string;
}

export type CrisisType =
  | 'MEMORY_LEAK'
  | 'CONFIGURATION_DRIFT'
  | 'UNAUTHORIZED_CHANGE'
  | 'COMMUNICATION_FAILURE'
  | 'PERFORMANCE_DEGRADATION'
  | 'SECURITY_BREACH'
  | 'HARDWARE_FAILURE';

export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface SystemInfo {
  deviceId: string;
  deviceName: string;
  deviceType: 'PLC' | 'SCADA' | 'HMI' | 'ROBOT' | 'SENSOR' | 'ACTUATOR';
  manufacturer: string;
  location: string;
  productionLine: string;
  criticality: 'ESSENTIAL' | 'IMPORTANT' | 'STANDARD';
}

export interface ScenarioParameters {
  maxDowntimeMinutes: number;
  maxBudget: number;
  riskTolerance: 'CONSERVATIVE' | 'MODERATE' | 'AGGRESSIVE';
  prioritizeSpeed: boolean;
  requireManualApproval: boolean;
  notifyStakeholders: string[];
}

export interface ScenarioConstraints {
  maintenanceWindow?: { start: Date; end: Date };
  excludedDevices: string[];
  requiredCompliance: ComplianceStandard[];
  minimumSuccessRate: number;
}

export type ComplianceStandard =
  | 'FDA_21_CFR_PART_11'
  | 'ISO_27001'
  | 'IEC_62443'
  | 'NIST_CSF'
  | 'SOC2'
  | 'GxP';

export interface ScenarioObjective {
  id: string;
  description: string;
  priority: number;
  measurable: string;
  targetValue: number;
  unit: string;
}

// ============================================================================
// ORCHESTRATION & WORKFLOW
// ============================================================================

export interface AgenticWorkflow {
  id: string;
  scenarioInput: ScenarioInput;
  status: WorkflowStatus;
  currentPhase: WorkflowPhase;
  phases: WorkflowPhaseDetail[];
  agents: Agent[];
  decisions: Decision[];
  approvals: ApprovalRequest[];
  timeline: TimelineEvent[];
  output: WorkflowOutput | null;
  startTime: Date;
  endTime?: Date;
  totalDurationMs?: number;
}

export type WorkflowStatus =
  | 'NOT_STARTED'
  | 'INITIALIZING'
  | 'AGENTS_ACTIVATING'
  | 'ANALYSIS_IN_PROGRESS'
  | 'AWAITING_APPROVAL'
  | 'EXECUTING_RECOVERY'
  | 'VALIDATING'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export type WorkflowPhase =
  | 'INPUT_CONFIGURATION'
  | 'AGENT_INITIALIZATION'
  | 'CRISIS_ANALYSIS'
  | 'STRATEGY_GENERATION'
  | 'HUMAN_APPROVAL'
  | 'RECOVERY_EXECUTION'
  | 'VALIDATION_TESTING'
  | 'OUTPUT_GENERATION';

export interface WorkflowPhaseDetail {
  phase: WorkflowPhase;
  name: string;
  description: string;
  status: 'PENDING' | 'ACTIVE' | 'COMPLETED' | 'SKIPPED';
  progress: number;
  activeAgents: string[];
  startTime?: Date;
  endTime?: Date;
  outputs: PhaseOutput[];
}

export interface PhaseOutput {
  type: string;
  name: string;
  data: any;
  generatedBy: string;
  timestamp: Date;
}

// ============================================================================
// DECISION & APPROVAL SYSTEM
// ============================================================================

export interface Decision {
  id: string;
  type: 'AUTOMATED' | 'HUMAN_REQUIRED' | 'ESCALATED';
  category: 'STRATEGY_SELECTION' | 'RISK_ACCEPTANCE' | 'RESOURCE_ALLOCATION' | 'EXECUTION_APPROVAL';
  question: string;
  context: DecisionContext;
  options: DecisionOption[];
  selectedOption?: string;
  reasoning: string[];
  madeBy: 'AI' | 'HUMAN';
  madeByAgent?: string;
  madeByUser?: string;
  timestamp: Date;
  confidence: number;
}

export interface DecisionContext {
  relevantData: Record<string, any>;
  constraints: string[];
  risks: string[];
  opportunities: string[];
}

export interface DecisionOption {
  id: string;
  name: string;
  description: string;
  pros: string[];
  cons: string[];
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  successProbability: number;
  estimatedImpact: {
    time: number;
    cost: number;
    quality: number;
  };
  recommendedBy: string[];    // Agent IDs
  confidence: number;
  isRecommended: boolean;
}

export interface ApprovalRequest {
  id: string;
  decisionId: string;
  type: 'STANDARD' | 'EXPEDITED' | 'EMERGENCY';
  requiredApprovers: Approver[];
  currentApprovals: Approval[];
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'ESCALATED' | 'EXPIRED';
  requestedAt: Date;
  deadline: Date;
  escalationPath: string[];
}

export interface Approver {
  userId: string;
  name: string;
  role: string;
  required: boolean;
  notifiedAt?: Date;
}

export interface Approval {
  approverId: string;
  approverName: string;
  decision: 'APPROVE' | 'REJECT' | 'DEFER';
  comments?: string;
  conditions?: string[];
  timestamp: Date;
  signatureHash?: string;
}

// ============================================================================
// EXECUTION & RECOVERY
// ============================================================================

export interface RecoveryPlan {
  id: string;
  name: string;
  description: string;
  strategy: RecoveryStrategy;
  steps: RecoveryStep[];
  checkpoints: Checkpoint[];
  rollbackPlan: RollbackPlan;
  estimatedDuration: number;
  successProbability: number;
  riskAssessment: RiskAssessment;
}

export type RecoveryStrategy =
  | 'FULL_RESTORE'
  | 'INCREMENTAL_RESTORE'
  | 'CONFIGURATION_RESET'
  | 'FAILOVER'
  | 'MANUAL_INTERVENTION';

export interface RecoveryStep {
  id: string;
  sequenceNumber: number;
  name: string;
  description: string;
  targetDevice: string;
  action: string;
  parameters: Record<string, any>;
  status: StepStatus;
  progress: number;
  startTime?: Date;
  endTime?: Date;
  result?: StepResult;
  canRollback: boolean;
  rollbackAction?: string;
}

export type StepStatus =
  | 'PENDING'
  | 'READY'
  | 'IN_PROGRESS'
  | 'VALIDATING'
  | 'COMPLETED'
  | 'FAILED'
  | 'ROLLED_BACK'
  | 'SKIPPED';

export interface StepResult {
  success: boolean;
  message: string;
  data?: Record<string, any>;
  warnings?: string[];
  errors?: string[];
}

export interface Checkpoint {
  id: string;
  name: string;
  afterStep: number;
  type: 'AUTOMATIC' | 'MANUAL_APPROVAL';
  status: 'PENDING' | 'REACHED' | 'APPROVED' | 'FAILED';
  validations: CheckpointValidation[];
  approvedBy?: string;
  approvedAt?: Date;
}

export interface CheckpointValidation {
  name: string;
  condition: string;
  status: 'PENDING' | 'PASSED' | 'FAILED';
  actualValue?: any;
  expectedValue?: any;
}

export interface RollbackPlan {
  triggerConditions: string[];
  steps: RecoveryStep[];
  estimatedDuration: number;
  dataPreservation: string[];
}

export interface RiskAssessment {
  overallRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  factors: RiskFactor[];
  mitigations: RiskMitigation[];
  residualRisk: number;
}

export interface RiskFactor {
  name: string;
  description: string;
  likelihood: number;
  impact: number;
  score: number;
}

export interface RiskMitigation {
  riskId: string;
  action: string;
  effectiveness: number;
  implemented: boolean;
}

// ============================================================================
// WORKFLOW OUTPUT & RESULTS
// ============================================================================

export interface WorkflowOutput {
  id: string;
  workflowId: string;
  summary: ExecutiveSummary;
  technicalDetails: TechnicalDetails;
  businessMetrics: BusinessMetrics;
  compliance: ComplianceReport;
  recommendations: Recommendation[];
  artifacts: OutputArtifact[];
  generatedAt: Date;
}

export interface ExecutiveSummary {
  title: string;
  outcome: 'SUCCESS' | 'PARTIAL_SUCCESS' | 'FAILED';
  keyHighlights: string[];
  criticalDecisions: string[];
  valueDelivered: {
    timeSaved: number;
    costAvoided: number;
    riskMitigated: string;
  };
  nextSteps: string[];
}

export interface TechnicalDetails {
  rootCauseAnalysis: {
    primaryCause: string;
    contributingFactors: string[];
    evidenceChain: Evidence[];
    confidence: number;
  };
  recoveryActions: {
    totalSteps: number;
    successfulSteps: number;
    failedSteps: number;
    rollbacksPerformed: number;
  };
  systemState: {
    before: SystemStateSnapshot;
    after: SystemStateSnapshot;
    delta: string[];
  };
  performanceMetrics: {
    totalDuration: number;
    agentProcessingTime: number;
    humanWaitTime: number;
    executionTime: number;
  };
}

export interface Evidence {
  id: string;
  type: 'LOG' | 'METRIC' | 'CONFIGURATION' | 'EVENT' | 'CORRELATION';
  source: string;
  timestamp: Date;
  description: string;
  data: any;
  relevanceScore: number;
}

export interface SystemStateSnapshot {
  timestamp: Date;
  devices: DeviceState[];
  overallHealth: number;
  activeAlerts: number;
  productionStatus: 'RUNNING' | 'DEGRADED' | 'STOPPED';
}

export interface DeviceState {
  deviceId: string;
  status: 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'OFFLINE';
  healthScore: number;
  lastBackup: Date;
  configVersion: string;
}

export interface BusinessMetrics {
  financialImpact: {
    downtimeCostAvoided: number;
    productionLossAvoided: number;
    laborCostSaved: number;
    totalSavings: number;
  };
  operationalImpact: {
    mttr: number;                    // Mean Time To Recovery
    availabilityImpact: number;      // Percentage
    productionUnitsAffected: number;
    qualityImpact: string;
  };
  comparisonToManual: {
    manualEstimatedTime: number;
    actualTime: number;
    timeSavingsPercent: number;
    costSavingsPercent: number;
  };
  roi: {
    investmentCost: number;
    returnValue: number;
    roiPercent: number;
    paybackPeriod: string;
  };
}

export interface ComplianceReport {
  standards: ComplianceStandardReport[];
  auditTrail: AuditEntry[];
  signatures: ElectronicSignature[];
  documentationComplete: boolean;
  regulatoryReady: boolean;
}

export interface ComplianceStandardReport {
  standard: ComplianceStandard;
  status: 'COMPLIANT' | 'NON_COMPLIANT' | 'PARTIAL' | 'NOT_APPLICABLE';
  requirements: ComplianceRequirement[];
  overallScore: number;
}

export interface ComplianceRequirement {
  id: string;
  description: string;
  status: 'MET' | 'NOT_MET' | 'PARTIAL' | 'EXEMPTED';
  evidence?: string;
  notes?: string;
}

export interface AuditEntry {
  id: string;
  timestamp: Date;
  action: string;
  actor: string;
  actorType: 'AGENT' | 'HUMAN' | 'SYSTEM';
  details: string;
  dataChanged?: {
    field: string;
    oldValue: any;
    newValue: any;
  };
  ipAddress?: string;
  sessionId?: string;
  hash: string;                      // Tamper-evident hash
}

export interface ElectronicSignature {
  id: string;
  signerId: string;
  signerName: string;
  signerRole: string;
  purpose: string;
  timestamp: Date;
  method: 'PASSWORD' | 'BIOMETRIC' | 'PKI' | 'MFA';
  signatureHash: string;
  verified: boolean;
}

export interface Recommendation {
  id: string;
  category: 'IMMEDIATE' | 'SHORT_TERM' | 'LONG_TERM';
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  description: string;
  rationale: string;
  expectedBenefit: string;
  estimatedEffort: string;
  assignedTo?: string;
  dueDate?: Date;
  status: 'PROPOSED' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'DEFERRED';
}

export interface OutputArtifact {
  id: string;
  type: 'REPORT' | 'LOG' | 'CONFIGURATION' | 'CERTIFICATE' | 'AUDIT_TRAIL';
  name: string;
  format: 'PDF' | 'EXCEL' | 'JSON' | 'XML' | 'CSV';
  size: number;
  generatedAt: Date;
  downloadUrl: string;
  retentionPeriod: string;
}

// ============================================================================
// TIMELINE & EVENTS
// ============================================================================

export interface TimelineEvent {
  id: string;
  timestamp: Date;
  type: TimelineEventType;
  category: 'AGENT' | 'DECISION' | 'EXECUTION' | 'HUMAN' | 'SYSTEM';
  title: string;
  description: string;
  actor: string;
  actorType: 'AGENT' | 'HUMAN' | 'SYSTEM';
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';
  data?: any;
  relatedEvents?: string[];
}

export type TimelineEventType =
  | 'WORKFLOW_STARTED'
  | 'AGENT_ACTIVATED'
  | 'AGENT_THINKING'
  | 'TOOL_CALLED'
  | 'MESSAGE_SENT'
  | 'MEMORY_ACCESSED'
  | 'DECISION_MADE'
  | 'APPROVAL_REQUESTED'
  | 'APPROVAL_RECEIVED'
  | 'STEP_STARTED'
  | 'STEP_COMPLETED'
  | 'CHECKPOINT_REACHED'
  | 'VALIDATION_PASSED'
  | 'VALIDATION_FAILED'
  | 'ROLLBACK_INITIATED'
  | 'WORKFLOW_COMPLETED'
  | 'ERROR_OCCURRED';

// ============================================================================
// UI STATE MANAGEMENT
// ============================================================================

export interface ScenarioUIState {
  currentScreen: ScenarioScreen;
  selectedAgent: string | null;
  selectedDecision: string | null;
  expandedPanels: string[];
  viewMode: 'EXECUTIVE' | 'TECHNICAL' | 'BUSINESS';
  autoAdvance: boolean;
  showAgentThoughts: boolean;
  showToolCalls: boolean;
  showMessages: boolean;
  playbackSpeed: number;
}

export type ScenarioScreen =
  | 'TRIGGER'
  | 'ORCHESTRA'
  | 'AGENT_DETAIL'
  | 'APPROVAL'
  | 'EXECUTION'
  | 'RESULTS';

// ============================================================================
// AI COPILOT SYSTEM - Interactive Guidance
// ============================================================================

export interface AICopilot {
  id: string;
  name: string;
  avatar: string;
  status: 'IDLE' | 'LISTENING' | 'THINKING' | 'RESPONDING' | 'SUGGESTING';
  currentContext: CopilotContext;
  conversationHistory: CopilotMessage[];
  suggestions: CopilotSuggestion[];
  learningEnabled: boolean;
  proactiveMode: boolean;
  expertiseAreas: string[];
}

export interface CopilotContext {
  currentScreen: ScenarioScreen;
  activeAgents: string[];
  workflowPhase: WorkflowPhase;
  userIntent?: string;
  relevantData: Record<string, any>;
  urgencyLevel: 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL';
}

export interface CopilotMessage {
  id: string;
  role: 'USER' | 'COPILOT' | 'SYSTEM';
  content: string;
  timestamp: Date;
  messageType: 'QUERY' | 'RESPONSE' | 'SUGGESTION' | 'ALERT' | 'INSIGHT';
  confidence?: number;
  sources?: string[];
  actions?: CopilotAction[];
}

export interface CopilotSuggestion {
  id: string;
  type: 'ACTION' | 'INSIGHT' | 'WARNING' | 'OPTIMIZATION' | 'LEARNING';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  description: string;
  rationale: string;
  suggestedAction?: CopilotAction;
  confidence: number;
  dismissed: boolean;
  implementedAt?: Date;
}

export interface CopilotAction {
  type: 'NAVIGATE' | 'CONFIGURE' | 'EXECUTE' | 'APPROVE' | 'ESCALATE' | 'LEARN';
  label: string;
  target: string;
  parameters?: Record<string, any>;
  requiresConfirmation: boolean;
}

// ============================================================================
// AGENT COMMUNICATION SYSTEM - Real-time Message Visualization
// ============================================================================

export interface AgentCommunication {
  id: string;
  sessionId: string;
  participants: string[];
  messages: InterAgentMessage[];
  topic: string;
  status: 'ACTIVE' | 'CONCLUDED' | 'ARCHIVED';
  startedAt: Date;
  endedAt?: Date;
  outcome?: string;
}

export interface InterAgentMessage {
  id: string;
  fromAgentId: string;
  fromAgentName: string;
  fromAgentRole: AgentRole;
  toAgentId: string | 'BROADCAST';
  toAgentName: string | 'ALL_AGENTS';
  messageType: AgentMessageType;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  subject: string;
  content: string;
  structuredData?: AgentMessagePayload;
  timestamp: Date;
  acknowledged: boolean;
  acknowledgedAt?: Date;
  responseToId?: string;
  threadId?: string;
}

export type AgentMessageType =
  | 'TASK_ASSIGNMENT'
  | 'DATA_REQUEST'
  | 'DATA_RESPONSE'
  | 'STATUS_UPDATE'
  | 'FINDING_REPORT'
  | 'COORDINATION'
  | 'HANDOFF'
  | 'ALERT'
  | 'CONSENSUS_REQUEST'
  | 'CONSENSUS_VOTE';

export interface AgentMessagePayload {
  dataType: string;
  data: any;
  schema?: string;
  validation?: {
    checksum: string;
    verified: boolean;
  };
}

// ============================================================================
// SELF-HEALING INFRASTRUCTURE - Autonomous Recovery
// ============================================================================

export interface SelfHealingSystem {
  id: string;
  name: string;
  status: 'ACTIVE' | 'STANDBY' | 'LEARNING' | 'EXECUTING' | 'DISABLED';
  capabilities: SelfHealingCapability[];
  autoRecoveryEnabled: boolean;
  confidenceThreshold: number;
  maxAutoActions: number;
  learningHistory: LearningEntry[];
  activeRemediations: AutoRemediation[];
  metrics: SelfHealingMetrics;
}

export interface SelfHealingCapability {
  id: string;
  name: string;
  description: string;
  triggerConditions: TriggerCondition[];
  remediationActions: RemediationAction[];
  successRate: number;
  avgExecutionTime: number;
  requiresApproval: boolean;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface TriggerCondition {
  metricName: string;
  operator: 'GT' | 'LT' | 'EQ' | 'NE' | 'GTE' | 'LTE' | 'PATTERN';
  threshold: number | string;
  duration: number;
  windowSize: number;
}

export interface RemediationAction {
  id: string;
  name: string;
  type: 'RESTART' | 'SCALE' | 'ROLLBACK' | 'CONFIG_RESET' | 'FAILOVER' | 'CUSTOM';
  parameters: Record<string, any>;
  timeout: number;
  retryPolicy: {
    maxRetries: number;
    backoffMs: number;
  };
  validationChecks: string[];
}

export interface AutoRemediation {
  id: string;
  triggeredAt: Date;
  capability: string;
  status: 'PENDING' | 'EXECUTING' | 'VALIDATING' | 'SUCCESS' | 'FAILED' | 'ROLLED_BACK';
  affectedResources: string[];
  actionsExecuted: ExecutedAction[];
  startTime: Date;
  endTime?: Date;
  outcome?: RemediationOutcome;
}

export interface ExecutedAction {
  actionId: string;
  actionName: string;
  startTime: Date;
  endTime?: Date;
  status: 'EXECUTING' | 'SUCCESS' | 'FAILED';
  result?: any;
  error?: string;
}

export interface RemediationOutcome {
  success: boolean;
  message: string;
  metricsImproved: Record<string, { before: number; after: number }>;
  sideEffects?: string[];
  lessonsLearned?: string;
}

export interface LearningEntry {
  id: string;
  timestamp: Date;
  eventType: string;
  pattern: string;
  action: string;
  outcome: 'SUCCESS' | 'FAILURE';
  confidenceGain: number;
  appliedCount: number;
  lastApplied?: Date;
}

export interface SelfHealingMetrics {
  totalRemediations: number;
  successfulRemediations: number;
  failedRemediations: number;
  avgRecoveryTime: number;
  costSaved: number;
  incidentsAutoResolved: number;
  mttr: number;
  falsePositives: number;
  learningAccuracy: number;
}

// ============================================================================
// PREDICTIVE ANALYTICS - ML-Based Predictions
// ============================================================================

export interface PredictiveInsight {
  id: string;
  type: PredictionType;
  targetEntity: string;
  prediction: string;
  confidence: number;
  probability: number;
  timeframe: string;
  generatedAt: Date;
  expiresAt: Date;
  modelUsed: string;
  modelVersion: string;
  features: PredictionFeature[];
  explanation: string;
  recommendedActions: string[];
  status: 'ACTIVE' | 'EXPIRED' | 'VALIDATED' | 'INVALIDATED';
}

export type PredictionType =
  | 'FAILURE_PREDICTION'
  | 'PERFORMANCE_DEGRADATION'
  | 'CAPACITY_EXHAUSTION'
  | 'SECURITY_ANOMALY'
  | 'COMPLIANCE_RISK'
  | 'MAINTENANCE_NEEDED'
  | 'COST_OVERRUN'
  | 'QUALITY_DRIFT';

export interface PredictionFeature {
  name: string;
  value: number;
  importance: number;
  trend: 'INCREASING' | 'DECREASING' | 'STABLE' | 'VOLATILE';
  normalRange: { min: number; max: number };
}

export interface PredictiveModel {
  id: string;
  name: string;
  type: string;
  version: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  lastTrainedAt: Date;
  dataPointsUsed: number;
  featureImportance: Record<string, number>;
  status: 'ACTIVE' | 'TRAINING' | 'DEPRECATED';
}

export interface AnomalyDetection {
  id: string;
  detectedAt: Date;
  metric: string;
  value: number;
  expectedRange: { min: number; max: number };
  deviationScore: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  possibleCauses: string[];
  correlatedMetrics: string[];
  autoAction?: string;
}

// ============================================================================
// DIGITAL TWIN INTEGRATION - Virtual Representation
// ============================================================================

export interface DigitalTwin {
  id: string;
  physicalAssetId: string;
  name: string;
  type: DigitalTwinType;
  status: 'SYNCED' | 'UPDATING' | 'STALE' | 'DISCONNECTED';
  lastSyncedAt: Date;
  syncInterval: number;
  currentState: TwinState;
  historicalStates: TwinStateHistory[];
  simulationCapabilities: SimulationCapability[];
  virtualSensors: VirtualSensor[];
}

export type DigitalTwinType =
  | 'DEVICE'
  | 'PRODUCTION_LINE'
  | 'FACTORY_FLOOR'
  | 'PROCESS'
  | 'NETWORK_SEGMENT';

export interface TwinState {
  timestamp: Date;
  properties: Record<string, any>;
  metrics: Record<string, number>;
  relationships: TwinRelationship[];
  alerts: TwinAlert[];
  healthScore: number;
}

export interface TwinStateHistory {
  timestamp: Date;
  state: TwinState;
  changeReason?: string;
}

export interface TwinRelationship {
  targetTwinId: string;
  relationshipType: 'DEPENDS_ON' | 'CONTROLS' | 'FEEDS_INTO' | 'MONITORS' | 'BACKS_UP';
  strength: number;
  metadata?: Record<string, any>;
}

export interface TwinAlert {
  id: string;
  type: 'WARNING' | 'ERROR' | 'INFO';
  message: string;
  source: string;
  timestamp: Date;
  acknowledged: boolean;
}

export interface SimulationCapability {
  id: string;
  name: string;
  description: string;
  inputParameters: SimulationParameter[];
  outputMetrics: string[];
  avgExecutionTime: number;
  accuracyScore: number;
}

export interface SimulationParameter {
  name: string;
  type: 'NUMBER' | 'STRING' | 'BOOLEAN' | 'RANGE';
  defaultValue: any;
  constraints?: { min?: number; max?: number; options?: any[] };
}

export interface VirtualSensor {
  id: string;
  name: string;
  type: string;
  calculatedFrom: string[];
  formula?: string;
  mlModelId?: string;
  currentValue: number;
  unit: string;
  accuracy: number;
}

// ============================================================================
// REAL-TIME MONITORING - Live System Health
// ============================================================================

export interface RealTimeMonitor {
  id: string;
  name: string;
  type: MonitorType;
  status: 'ACTIVE' | 'PAUSED' | 'ERROR';
  targets: MonitorTarget[];
  metrics: LiveMetric[];
  alerts: MonitorAlert[];
  dashboardConfig: DashboardConfig;
}

export type MonitorType =
  | 'INFRASTRUCTURE'
  | 'APPLICATION'
  | 'SECURITY'
  | 'COMPLIANCE'
  | 'BUSINESS_KPI';

export interface MonitorTarget {
  id: string;
  name: string;
  type: string;
  endpoint?: string;
  credentials?: string;
  pollInterval: number;
  timeout: number;
}

export interface LiveMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  timestamp: Date;
  trend: 'UP' | 'DOWN' | 'STABLE';
  trendPercentage: number;
  sparkline: number[];
  thresholds: MetricThreshold[];
  status: 'NORMAL' | 'WARNING' | 'CRITICAL';
}

export interface MetricThreshold {
  level: 'WARNING' | 'CRITICAL';
  operator: 'GT' | 'LT' | 'EQ';
  value: number;
  action?: string;
}

export interface MonitorAlert {
  id: string;
  metricId: string;
  severity: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  message: string;
  triggeredAt: Date;
  acknowledgedAt?: Date;
  resolvedAt?: Date;
  escalationLevel: number;
}

export interface DashboardConfig {
  refreshInterval: number;
  layout: DashboardWidget[];
  theme: 'LIGHT' | 'DARK' | 'AUTO';
  showSparklines: boolean;
  showTrends: boolean;
}

export interface DashboardWidget {
  id: string;
  type: 'METRIC' | 'CHART' | 'TABLE' | 'STATUS' | 'MAP';
  position: { x: number; y: number; w: number; h: number };
  config: Record<string, any>;
}

// ============================================================================
// KNOWLEDGE BASE - Organizational Learning
// ============================================================================

export interface KnowledgeBase {
  id: string;
  name: string;
  entries: KnowledgeEntry[];
  categories: string[];
  tags: string[];
  lastUpdated: Date;
  totalEntries: number;
  searchIndex: boolean;
}

export interface KnowledgeEntry {
  id: string;
  title: string;
  category: 'INCIDENT' | 'PROCEDURE' | 'BEST_PRACTICE' | 'LESSON_LEARNED' | 'FAQ';
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  usageCount: number;
  rating: number;
  relatedEntries: string[];
  applicableScenarios: string[];
  metadata: Record<string, any>;
}

export interface KnowledgeSearch {
  query: string;
  results: KnowledgeSearchResult[];
  totalResults: number;
  searchTime: number;
  suggestions: string[];
}

export interface KnowledgeSearchResult {
  entry: KnowledgeEntry;
  relevanceScore: number;
  highlights: string[];
  matchedFields: string[];
}

// ============================================================================
// AUTONOMOUS RECOVERY MODE
// ============================================================================

export interface AutonomousMode {
  enabled: boolean;
  confidenceThreshold: number;
  maxAutonomousActions: number;
  allowedActionTypes: string[];
  excludedDevices: string[];
  requiresPostApproval: boolean;
  escalationConditions: EscalationCondition[];
  currentSession?: AutonomousSession;
  history: AutonomousSession[];
}

export interface AutonomousSession {
  id: string;
  startedAt: Date;
  endedAt?: Date;
  triggerEvent: string;
  actionsTaken: AutonomousAction[];
  decisions: AutonomousDecision[];
  outcome: 'SUCCESS' | 'PARTIAL' | 'FAILED' | 'ESCALATED';
  humanIntervention: boolean;
  summary?: string;
}

export interface AutonomousAction {
  id: string;
  type: string;
  target: string;
  parameters: Record<string, any>;
  confidence: number;
  rationale: string;
  executedAt: Date;
  result: 'SUCCESS' | 'FAILED' | 'SKIPPED';
  duration: number;
  impactAssessment?: string;
}

export interface AutonomousDecision {
  id: string;
  question: string;
  options: string[];
  selectedOption: string;
  confidence: number;
  reasoning: string[];
  madeAt: Date;
  wouldHumanAgree?: boolean;
}

export interface EscalationCondition {
  type: 'CONFIDENCE_LOW' | 'HIGH_RISK' | 'COMPLIANCE_SENSITIVE' | 'BUDGET_EXCEEDED' | 'CUSTOM';
  threshold: number;
  action: 'PAUSE' | 'NOTIFY' | 'ESCALATE' | 'ABORT';
  notifyUsers: string[];
}

// ============================================================================
// IIoT INTEGRATION - Industrial IoT
// ============================================================================

export interface IIoTIntegration {
  id: string;
  protocol: IIoTProtocol;
  status: 'CONNECTED' | 'CONNECTING' | 'DISCONNECTED' | 'ERROR';
  endpoint: string;
  devices: IIoTDevice[];
  messageRate: number;
  lastMessageAt?: Date;
  totalMessages: number;
  errorCount: number;
}

export type IIoTProtocol = 'OPC_UA' | 'MQTT' | 'MODBUS' | 'PROFINET' | 'ETHERNET_IP' | 'CUSTOM';

export interface IIoTDevice {
  id: string;
  name: string;
  type: string;
  address: string;
  status: 'ONLINE' | 'OFFLINE' | 'ERROR';
  lastSeen: Date;
  tags: IIoTTag[];
  metadata: Record<string, any>;
}

export interface IIoTTag {
  id: string;
  name: string;
  dataType: 'INT' | 'FLOAT' | 'BOOL' | 'STRING' | 'ARRAY';
  value: any;
  timestamp: Date;
  quality: 'GOOD' | 'BAD' | 'UNCERTAIN';
  unit?: string;
  engineeringUnits?: { min: number; max: number };
}

// ============================================================================
// EDGE COMPUTING STATUS
// ============================================================================

export interface EdgeNode {
  id: string;
  name: string;
  location: string;
  status: 'ACTIVE' | 'DEGRADED' | 'OFFLINE' | 'MAINTENANCE';
  capabilities: EdgeCapability[];
  resources: EdgeResources;
  workloads: EdgeWorkload[];
  latency: number;
  lastHeartbeat: Date;
  syncStatus: 'SYNCED' | 'PENDING' | 'CONFLICT';
}

export interface EdgeCapability {
  name: string;
  type: 'ML_INFERENCE' | 'DATA_PROCESSING' | 'PROTOCOL_CONVERSION' | 'CACHING' | 'ALERTING';
  status: 'ENABLED' | 'DISABLED';
  config: Record<string, any>;
}

export interface EdgeResources {
  cpuUsage: number;
  memoryUsage: number;
  storageUsage: number;
  networkIn: number;
  networkOut: number;
  temperature?: number;
}

export interface EdgeWorkload {
  id: string;
  name: string;
  type: string;
  status: 'RUNNING' | 'STOPPED' | 'ERROR';
  cpuAllocation: number;
  memoryAllocation: number;
  lastUpdated: Date;
}

// ============================================================================
// ENHANCED WORKFLOW STATE
// ============================================================================

export interface EnhancedWorkflowState extends AgenticWorkflow {
  copilot: AICopilot;
  communications: AgentCommunication[];
  selfHealing: SelfHealingSystem;
  predictions: PredictiveInsight[];
  digitalTwins: DigitalTwin[];
  realTimeMonitors: RealTimeMonitor[];
  knowledgeBase: KnowledgeBase;
  autonomousMode: AutonomousMode;
  iiotIntegrations: IIoTIntegration[];
  edgeNodes: EdgeNode[];
}
