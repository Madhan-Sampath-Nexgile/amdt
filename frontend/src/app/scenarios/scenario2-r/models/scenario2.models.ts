/**
 * SCENARIO 2: ENTERPRISE AI AGENTIC SYSTEM
 * Complete Data Models for Fortune 500 Grade AI Documentation Platform
 *
 * This model structure supports:
 * - Multi-agent orchestration with tool-use patterns
 * - RAG (Retrieval Augmented Generation) visualization
 * - Streaming LLM responses (simulated)
 * - Blockchain-style audit trails
 * - 21 CFR Part 11 compliant e-signatures
 */

// ==================== CORE ENUMS ====================

export enum AgentType {
  ORCHESTRATOR = 'orchestrator',
  CHANGE_ANALYZER = 'change_analyzer',
  REGULATORY_EXPERT = 'regulatory_expert',
  RISK_ASSESSOR = 'risk_assessor',
  DOCUMENT_GENERATOR = 'document_generator',
  COMPLIANCE_VALIDATOR = 'compliance_validator',
  QUALITY_REVIEWER = 'quality_reviewer'
}

export enum AgentStatus {
  IDLE = 'idle',
  THINKING = 'thinking',
  CALLING_TOOL = 'calling_tool',
  GENERATING = 'generating',
  WAITING = 'waiting',
  COMPLETE = 'complete',
  ERROR = 'error'
}

export enum ToolType {
  REGULATORY_SEARCH = 'regulatory_search',
  DOCUMENT_RETRIEVAL = 'document_retrieval',
  RISK_CALCULATOR = 'risk_calculator',
  TEMPLATE_ENGINE = 'template_engine',
  COMPLIANCE_CHECKER = 'compliance_checker',
  SIGNATURE_VALIDATOR = 'signature_validator',
  AUDIT_LOGGER = 'audit_logger'
}

export enum MessageRole {
  SYSTEM = 'system',
  USER = 'user',
  AGENT = 'agent',
  TOOL = 'tool'
}

export enum DocumentStatus {
  QUEUED = 'queued',
  GENERATING = 'generating',
  REVIEWING = 'reviewing',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export enum ChangeType {
  CONFIGURATION = 'Configuration Change',
  SOFTWARE_UPDATE = 'Software Update',
  HARDWARE_REPLACEMENT = 'Hardware Replacement',
  PARAMETER_MODIFICATION = 'Parameter Modification',
  CALIBRATION = 'Calibration Change',
  EMERGENCY_FIX = 'Emergency Fix'
}

export enum RiskLevel {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical'
}

export enum ComplianceStatus {
  COMPLIANT = 'compliant',
  NON_COMPLIANT = 'non_compliant',
  NEEDS_REVIEW = 'needs_review',
  PENDING = 'pending'
}

// ==================== AGENT INTERFACES ====================

export interface AIAgent {
  id: string;
  type: AgentType;
  name: string;
  avatar: string; // Material icon
  description: string;
  model: string; // e.g., "gpt-4-turbo", "claude-3-opus"
  status: AgentStatus;
  currentTask: string;
  progress: number;
  tokensUsed: number;
  tokensLimit: number;
  latencyMs: number;
  confidenceScore: number;
  tools: AgentTool[];
  memory: AgentMemory;
  messages: AgentMessage[];
  metrics: AgentMetrics;
}

export interface AgentTool {
  id: string;
  type: ToolType;
  name: string;
  description: string;
  icon: string;
  isActive: boolean;
  lastUsed?: Date;
  callCount: number;
  avgLatencyMs: number;
  successRate: number;
}

export interface AgentMemory {
  shortTerm: MemoryItem[];
  longTerm: MemoryItem[];
  contextWindow: number;
  usedTokens: number;
}

export interface MemoryItem {
  id: string;
  type: 'fact' | 'decision' | 'reference' | 'user_input';
  content: string;
  relevanceScore: number;
  timestamp: Date;
  source?: string;
}

export interface AgentMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  agentId?: string;
  toolCall?: ToolCall;
  tokenCount: number;
  isStreaming?: boolean;
  streamedContent?: string;
}

export interface ToolCall {
  id: string;
  toolType: ToolType;
  toolName: string;
  input: Record<string, any>;
  output?: Record<string, any>;
  status: 'pending' | 'running' | 'success' | 'error';
  durationMs: number;
  error?: string;
}

export interface AgentMetrics {
  totalCalls: number;
  successfulCalls: number;
  averageLatency: number;
  p95Latency: number;
  p99Latency: number;
  totalTokens: number;
  estimatedCost: number;
  errorRate: number;
}

// ==================== ORCHESTRATION INTERFACES ====================

export interface OrchestrationPlan {
  id: string;
  name: string;
  description: string;
  steps: OrchestrationStep[];
  currentStep: number;
  status: 'planning' | 'executing' | 'paused' | 'complete' | 'failed';
  startTime: Date;
  estimatedDuration: number;
  actualDuration?: number;
  dependencies: AgentDependency[];
}

export interface OrchestrationStep {
  id: string;
  order: number;
  agentId: string;
  agentName: string;
  action: string;
  status: 'pending' | 'in_progress' | 'complete' | 'skipped' | 'failed';
  startTime?: Date;
  endTime?: Date;
  output?: any;
  dependsOn: string[];
  canRunParallel: boolean;
}

export interface AgentDependency {
  fromAgentId: string;
  toAgentId: string;
  type: 'data' | 'approval' | 'sequence';
}

export interface AgentCommunication {
  id: string;
  fromAgentId: string;
  toAgentId: string;
  messageType: 'request' | 'response' | 'handoff' | 'broadcast';
  content: string;
  data?: any;
  timestamp: Date;
}

// ==================== RAG INTERFACES ====================

export interface RAGQuery {
  id: string;
  query: string;
  agentId: string;
  timestamp: Date;
  retrievedDocuments: RetrievedDocument[];
  embeddingModel: string;
  vectorStore: string;
  totalResults: number;
  processingTimeMs: number;
}

export interface RetrievedDocument {
  id: string;
  title: string;
  source: string;
  content: string;
  relevanceScore: number;
  chunkIndex: number;
  metadata: DocumentMetadata;
  highlights: string[];
}

export interface DocumentMetadata {
  regulation: string;
  section: string;
  effectiveDate: Date;
  jurisdiction: string;
  category: string;
  tags: string[];
}

export interface KnowledgeNode {
  id: string;
  label: string;
  type: 'regulation' | 'requirement' | 'document' | 'equipment' | 'process';
  connections: string[];
  relevanceScore: number;
  metadata: Record<string, any>;
}

// ==================== DOCUMENT GENERATION ====================

export interface GeneratedDocument {
  id: string;
  name: string;
  type: string;
  status: DocumentStatus;
  generatingAgentId: string;
  sections: DocumentSection[];
  version: string;
  createdAt: Date;
  updatedAt: Date;
  wordCount: number;
  pageCount: number;
  complianceScore: number;
  qualityScore: number;
  hash: string; // SHA-256 for integrity
  signatures: ESignature[];
}

export interface DocumentSection {
  id: string;
  title: string;
  order: number;
  content: string;
  streamedContent: string;
  isComplete: boolean;
  wordCount: number;
  sourceReferences: string[];
  complianceItems: string[];
}

export interface StreamingText {
  documentId: string;
  sectionId: string;
  chunk: string;
  chunkIndex: number;
  isComplete: boolean;
  totalChunks: number;
}

// ==================== COMPLIANCE & RISK ====================

export interface ComplianceCheck {
  id: string;
  regulationId: string;
  regulationName: string;
  section: string;
  requirement: string;
  status: ComplianceStatus;
  evidence: string[];
  findings: string[];
  riskLevel: RiskLevel;
  autoFixAvailable: boolean;
  fixSuggestion?: string;
  verifiedBy?: string;
  verifiedAt?: Date;
}

export interface RiskAssessment {
  id: string;
  changeId: string;
  overallRisk: RiskLevel;
  riskScore: number; // 0-100
  fmeaAnalysis: FMEAResult;
  regulatoryRisk: RegulatoryRisk;
  recommendations: string[];
  mitigations: RiskMitigation[];
}

export interface FMEAResult {
  failureModes: FailureMode[];
  totalRPN: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
}

export interface FailureMode {
  id: string;
  description: string;
  effect: string;
  cause: string;
  severity: number;
  occurrence: number;
  detection: number;
  rpn: number;
  riskLevel: RiskLevel;
  mitigation: string;
  priority: number;
}

export interface RegulatoryRisk {
  fdaRisk: RiskLevel;
  euGmpRisk: RiskLevel;
  dataIntegrityRisk: RiskLevel;
  patientSafetyRisk: RiskLevel;
  validationLevel: string;
  estimatedEffort: number;
}

export interface RiskMitigation {
  id: string;
  description: string;
  priority: number;
  status: 'proposed' | 'approved' | 'implemented' | 'verified';
  owner: string;
  dueDate: Date;
}

// ==================== AUDIT & SIGNATURES ====================

export interface AuditEntry {
  id: string;
  timestamp: Date;
  entryHash: string;
  previousHash: string;
  userId: string;
  userName: string;
  action: string;
  category: 'change' | 'document' | 'approval' | 'system' | 'agent';
  details: string;
  oldValue?: any;
  newValue?: any;
  ipAddress: string;
  sessionId: string;
  agentInvolved?: string;
  verified: boolean;
}

export interface ESignature {
  id: string;
  signerId: string;
  signerName: string;
  signerRole: string;
  signerEmail: string;
  timestamp: Date;
  signatureMeaning: string;
  documentHash: string;
  signatureHash: string;
  certificateId: string;
  ipAddress: string;
  mfaMethod: 'password' | 'biometric' | 'hardware_token' | 'sms_otp';
  isValid: boolean;
}

export interface ApprovalWorkflow {
  id: string;
  documentId: string;
  steps: ApprovalStep[];
  currentStepIndex: number;
  status: 'pending' | 'in_progress' | 'approved' | 'rejected';
  startedAt: Date;
  completedAt?: Date;
  escalationLevel: number;
}

export interface ApprovalStep {
  id: string;
  order: number;
  approverName: string;
  approverRole: string;
  approverEmail: string;
  status: 'pending' | 'approved' | 'rejected' | 'delegated';
  signature?: ESignature;
  comments?: string;
  dueDate: Date;
  completedAt?: Date;
}

// ==================== INPUT/CHANGE REQUEST ====================

export interface ChangeRequest {
  id: string;
  title: string;
  equipmentId: string;
  equipmentName: string;
  changeType: ChangeType;
  description: string;
  technicalDetails: string;
  initiator: string;
  department: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  submittedAt: Date;
  gxpImpact: boolean;
  productImpact: 'direct' | 'indirect' | 'none';
  riskInputs: RiskInputs;
  attachments: Attachment[];
  status: 'draft' | 'submitted' | 'processing' | 'complete';
}

export interface RiskInputs {
  patientSafetyRisk: RiskLevel;
  productQualityRisk: RiskLevel;
  dataIntegrityRisk: RiskLevel;
  regulatoryRisk: RiskLevel;
  justification: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: Date;
  hash: string;
}

// ==================== METRICS & ANALYTICS ====================

export interface SystemMetrics {
  totalChangesProcessed: number;
  documentsGenerated: number;
  averageProcessingTime: number;
  complianceRate: number;
  firstPassApprovalRate: number;
  auditFindingsReduction: number;
  costSavings: number;
  timeSavingsHours: number;
  activeAgents: number;
  totalTokensUsed: number;
  estimatedLLMCost: number;
}

export interface AgentPerformance {
  agentId: string;
  agentName: string;
  tasksCompleted: number;
  averageLatency: number;
  successRate: number;
  tokensUsed: number;
  costEstimate: number;
  lastActive: Date;
}

export interface ProcessingTimeline {
  timestamp: Date;
  event: string;
  agentId?: string;
  duration?: number;
  status: 'start' | 'progress' | 'complete' | 'error';
  details?: string;
}

// ==================== UI STATE ====================

export interface ScenarioState {
  currentScreen: number;
  totalScreens: number;
  isProcessing: boolean;
  changeRequest?: ChangeRequest;
  orchestrationPlan?: OrchestrationPlan;
  agents: AIAgent[];
  documents: GeneratedDocument[];
  complianceChecks: ComplianceCheck[];
  riskAssessment?: RiskAssessment;
  approvalWorkflow?: ApprovalWorkflow;
  auditTrail: AuditEntry[];
  timeline: ProcessingTimeline[];
  metrics: SystemMetrics;
}

export interface ScreenConfig {
  id: number;
  name: string;
  icon: string;
  description: string;
  forAudience: ('cxo' | 'technical' | 'business')[];
}

// ==================== CONSTANTS ====================

export const SCREEN_CONFIG: ScreenConfig[] = [
  { id: 1, name: 'Change Input', icon: 'input', description: 'Submit Change Request & Trigger AI Processing', forAudience: ['business', 'technical'] },
  { id: 2, name: 'Agent Orchestration', icon: 'account_tree', description: 'Watch AI Agents Collaborate in Real-Time', forAudience: ['cxo', 'technical'] },
  { id: 3, name: 'Knowledge Retrieval', icon: 'manage_search', description: 'RAG: How AI Retrieves Regulatory Knowledge', forAudience: ['technical'] },
  { id: 4, name: 'Document Generation', icon: 'auto_awesome', description: 'AI Writing Compliance Documents', forAudience: ['cxo', 'business'] },
  { id: 5, name: 'Compliance Check', icon: 'verified', description: 'Automated Compliance Verification', forAudience: ['business', 'technical'] },
  { id: 6, name: 'Human Review', icon: 'rate_review', description: '21 CFR Part 11 Compliant Approval', forAudience: ['business'] },
  { id: 7, name: 'Results & Metrics', icon: 'assessment', description: 'Final Output & ROI Analytics', forAudience: ['cxo', 'business'] }
];

export const MODEL_OPTIONS = [
  { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', provider: 'OpenAI', costPer1kTokens: 0.01 },
  { id: 'claude-3-opus', name: 'Claude 3 Opus', provider: 'Anthropic', costPer1kTokens: 0.015 },
  { id: 'claude-3-sonnet', name: 'Claude 3 Sonnet', provider: 'Anthropic', costPer1kTokens: 0.003 },
  { id: 'llama-3-70b', name: 'Llama 3 70B', provider: 'Meta', costPer1kTokens: 0.001 }
];

// ==================== INDUSTRY 4.0 AGENTIC ENHANCEMENTS ====================

/**
 * Extended Agent Types for Industry 4.0 Manufacturing Intelligence
 */
export enum AgentTypeExtended {
  DIGITAL_TWIN_SYNC = 'digital_twin_sync',
  ANOMALY_DETECTOR = 'anomaly_detector',
  PREDICTIVE_ANALYST = 'predictive_analyst',
  SUPPLY_CHAIN_ANALYZER = 'supply_chain_analyzer',
  ENVIRONMENTAL_MONITOR = 'environmental_monitor',
  REMEDIATION_ENGINE = 'remediation_engine'
}

/**
 * Agent Collaboration - Real-time communication between agents
 */
export interface AgentCollaboration {
  id: string;
  timestamp: Date;
  initiatorAgentId: string;
  targetAgentIds: string[];
  collaborationType: CollaborationType;
  topic: string;
  message: string;
  sharedContext: SharedContext;
  consensusRequired: boolean;
  consensusReached?: boolean;
  votes?: AgentVote[];
  outcome?: string;
  duration: number;
}

export enum CollaborationType {
  KNOWLEDGE_SHARE = 'knowledge_share',
  DECISION_CONSENSUS = 'decision_consensus',
  TASK_DELEGATION = 'task_delegation',
  CONFLICT_RESOLUTION = 'conflict_resolution',
  VALIDATION_REQUEST = 'validation_request',
  ESCALATION = 'escalation'
}

export interface SharedContext {
  documents: string[];
  regulations: string[];
  riskFactors: string[];
  decisions: string[];
  confidence: number;
}

export interface AgentVote {
  agentId: string;
  agentName: string;
  vote: 'approve' | 'reject' | 'abstain';
  confidence: number;
  reasoning: string;
  timestamp: Date;
}

/**
 * Autonomous Decision Making
 */
export interface AutonomousDecision {
  id: string;
  timestamp: Date;
  agentId: string;
  agentName: string;
  decisionType: DecisionType;
  description: string;
  options: DecisionOption[];
  selectedOption: string;
  confidence: number;
  reasoning: string;
  impactAssessment: ImpactAssessment;
  humanOverrideRequired: boolean;
  autoExecuted: boolean;
  executionResult?: string;
}

export enum DecisionType {
  RISK_CLASSIFICATION = 'risk_classification',
  DOCUMENT_TEMPLATE = 'document_template',
  COMPLIANCE_ROUTE = 'compliance_route',
  ESCALATION_PATH = 'escalation_path',
  REMEDIATION_ACTION = 'remediation_action',
  RESOURCE_ALLOCATION = 'resource_allocation'
}

export interface DecisionOption {
  id: string;
  label: string;
  description: string;
  confidence: number;
  riskScore: number;
  estimatedImpact: string;
  pros: string[];
  cons: string[];
}

export interface ImpactAssessment {
  productionImpact: 'none' | 'low' | 'medium' | 'high' | 'critical';
  regulatoryImpact: 'none' | 'low' | 'medium' | 'high' | 'critical';
  costImpact: number;
  timeImpact: number;
  affectedSystems: string[];
  cascadeEffects: CascadeEffect[];
}

export interface CascadeEffect {
  systemId: string;
  systemName: string;
  effectType: string;
  severity: RiskLevel;
  likelihood: number;
  mitigationAvailable: boolean;
}

/**
 * Self-Healing Capabilities
 */
export interface SelfHealingAction {
  id: string;
  timestamp: Date;
  triggerType: SelfHealingTrigger;
  description: string;
  detectedIssue: DetectedIssue;
  proposedFix: ProposedFix;
  status: 'detected' | 'analyzing' | 'fixing' | 'verifying' | 'resolved' | 'escalated';
  autoApplied: boolean;
  verificationResult?: VerificationResult;
}

export enum SelfHealingTrigger {
  COMPLIANCE_GAP = 'compliance_gap',
  DATA_INCONSISTENCY = 'data_inconsistency',
  PROCESS_DEVIATION = 'process_deviation',
  DOCUMENTATION_ERROR = 'documentation_error',
  SIGNATURE_ISSUE = 'signature_issue',
  AUDIT_FINDING = 'audit_finding'
}

export interface DetectedIssue {
  category: string;
  severity: RiskLevel;
  location: string;
  details: string;
  detectionMethod: string;
  confidence: number;
}

export interface ProposedFix {
  type: 'auto' | 'semi-auto' | 'manual';
  description: string;
  steps: string[];
  estimatedTime: number;
  successProbability: number;
  rollbackPlan: string;
}

export interface VerificationResult {
  success: boolean;
  verificationMethod: string;
  details: string;
  timestamp: Date;
}

/**
 * Digital Twin Integration
 */
export interface DigitalTwinState {
  id: string;
  equipmentId: string;
  equipmentName: string;
  twinStatus: 'synced' | 'syncing' | 'out_of_sync' | 'offline';
  lastSyncTime: Date;
  syncLatency: number;
  realTimeMetrics: RealTimeMetric[];
  predictedState: PredictedState;
  deviations: TwinDeviation[];
  historicalAccuracy: number;
}

export interface RealTimeMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  timestamp: Date;
  normalRange: { min: number; max: number };
  status: 'normal' | 'warning' | 'critical';
  trend: 'increasing' | 'stable' | 'decreasing';
  changeRate: number;
}

export interface PredictedState {
  timeHorizon: string;
  predictions: Prediction[];
  confidence: number;
  modelVersion: string;
}

export interface Prediction {
  metric: string;
  currentValue: number;
  predictedValue: number;
  predictionTime: Date;
  confidence: number;
  riskLevel: RiskLevel;
  recommendation: string;
}

export interface TwinDeviation {
  id: string;
  metric: string;
  physicalValue: number;
  twinValue: number;
  deviationPercent: number;
  detectedAt: Date;
  severity: RiskLevel;
  possibleCauses: string[];
  recommendedActions: string[];
}

/**
 * Anomaly Detection
 */
export interface AnomalyDetection {
  id: string;
  timestamp: Date;
  source: string;
  anomalyType: AnomalyType;
  description: string;
  severity: RiskLevel;
  confidence: number;
  detectionModel: string;
  affectedParameters: AffectedParameter[];
  baseline: BaselineData;
  deviation: DeviationData;
  correlatedAnomalies: string[];
  rootCauseAnalysis?: RootCauseAnalysis;
  recommendedActions: RecommendedAction[];
}

export enum AnomalyType {
  POINT_ANOMALY = 'point_anomaly',
  CONTEXTUAL_ANOMALY = 'contextual_anomaly',
  COLLECTIVE_ANOMALY = 'collective_anomaly',
  TREND_CHANGE = 'trend_change',
  SEASONAL_DEVIATION = 'seasonal_deviation',
  PATTERN_BREAK = 'pattern_break'
}

export interface AffectedParameter {
  name: string;
  expectedValue: number;
  actualValue: number;
  deviationPercent: number;
  unit: string;
}

export interface BaselineData {
  mean: number;
  stdDev: number;
  min: number;
  max: number;
  sampleSize: number;
  period: string;
}

export interface DeviationData {
  zScore: number;
  percentile: number;
  isOutlier: boolean;
  outlierMethod: string;
}

export interface RootCauseAnalysis {
  primaryCause: string;
  contributingFactors: string[];
  confidence: number;
  evidenceChain: string[];
  similarIncidents: number;
}

export interface RecommendedAction {
  id: string;
  priority: number;
  action: string;
  category: 'immediate' | 'short_term' | 'long_term';
  estimatedEffort: string;
  expectedOutcome: string;
  assignedTo?: string;
}

/**
 * Predictive Analytics
 */
export interface PredictiveInsight {
  id: string;
  timestamp: Date;
  insightType: InsightType;
  title: string;
  description: string;
  confidence: number;
  timeframe: string;
  impact: PredictiveImpact;
  dataPoints: DataPoint[];
  trendAnalysis: TrendAnalysis;
  recommendations: string[];
  relatedRegulations: string[];
}

export enum InsightType {
  COMPLIANCE_RISK = 'compliance_risk',
  EQUIPMENT_FAILURE = 'equipment_failure',
  PROCESS_DRIFT = 'process_drift',
  QUALITY_DEVIATION = 'quality_deviation',
  DOCUMENTATION_GAP = 'documentation_gap',
  AUDIT_FINDING_RISK = 'audit_finding_risk'
}

export interface PredictiveImpact {
  category: string;
  likelihood: number;
  severity: RiskLevel;
  costEstimate: number;
  timeToImpact: string;
  affectedAreas: string[];
}

export interface DataPoint {
  timestamp: Date;
  value: number;
  label: string;
  isPredicted: boolean;
}

export interface TrendAnalysis {
  direction: 'improving' | 'stable' | 'declining';
  changeRate: number;
  projectedValue: number;
  projectionConfidence: number;
  seasonality: boolean;
  cyclePeriod?: string;
}

/**
 * Supply Chain Impact Analysis
 */
export interface SupplyChainImpact {
  id: string;
  changeId: string;
  timestamp: Date;
  affectedSuppliers: SupplierImpact[];
  affectedCustomers: CustomerImpact[];
  materialImpacts: MaterialImpact[];
  logisticsImpacts: LogisticsImpact[];
  overallRisk: RiskLevel;
  estimatedDelay: number;
  costImpact: number;
  mitigationStrategies: MitigationStrategy[];
}

export interface SupplierImpact {
  supplierId: string;
  supplierName: string;
  impactType: string;
  severity: RiskLevel;
  leadTimeChange: number;
  qualificationStatus: string;
  alternativeAvailable: boolean;
}

export interface CustomerImpact {
  customerId: string;
  customerName: string;
  affectedOrders: number;
  delayEstimate: number;
  communicationRequired: boolean;
  riskToRelationship: RiskLevel;
}

export interface MaterialImpact {
  materialId: string;
  materialName: string;
  currentStock: number;
  requiredStock: number;
  reorderPoint: number;
  leadTime: number;
  status: 'adequate' | 'low' | 'critical' | 'out_of_stock';
}

export interface LogisticsImpact {
  route: string;
  mode: string;
  currentStatus: string;
  expectedDelay: number;
  alternativeRoutes: string[];
  costIncrease: number;
}

export interface MitigationStrategy {
  id: string;
  strategy: string;
  effectivenessScore: number;
  implementationTime: number;
  cost: number;
  risks: string[];
}

/**
 * Environmental Monitoring Integration
 */
export interface EnvironmentalData {
  id: string;
  timestamp: Date;
  zoneId: string;
  zoneName: string;
  zoneClassification: string;
  parameters: EnvironmentalParameter[];
  complianceStatus: ComplianceStatus;
  alerts: EnvironmentalAlert[];
  trends: EnvironmentalTrend[];
}

export interface EnvironmentalParameter {
  name: string;
  value: number;
  unit: string;
  specification: { min: number; max: number; target?: number };
  status: 'in_spec' | 'warning' | 'out_of_spec';
  lastCalibration: Date;
  sensorId: string;
}

export interface EnvironmentalAlert {
  id: string;
  timestamp: Date;
  parameter: string;
  alertType: 'warning' | 'alarm' | 'critical';
  message: string;
  acknowledged: boolean;
  resolvedAt?: Date;
}

export interface EnvironmentalTrend {
  parameter: string;
  direction: 'improving' | 'stable' | 'degrading';
  rate: number;
  projectedExcursion?: Date;
}

/**
 * Enhanced Results Output
 */
export interface EnhancedResults {
  executionSummary: ExecutionSummary;
  agentPerformanceMetrics: AgentPerformanceDetail[];
  collaborationMetrics: CollaborationMetrics;
  autonomousDecisions: AutonomousDecision[];
  selfHealingActions: SelfHealingAction[];
  predictiveInsights: PredictiveInsight[];
  digitalTwinSync: DigitalTwinState[];
  anomaliesDetected: AnomalyDetection[];
  supplyChainAnalysis?: SupplyChainImpact;
  environmentalCompliance: EnvironmentalData[];
  outputPackage: OutputPackage;
}

export interface ExecutionSummary {
  totalDuration: number;
  agentsInvolved: number;
  documentsGenerated: number;
  complianceScore: number;
  riskScore: number;
  autonomousDecisionsMade: number;
  selfHealingActionsExecuted: number;
  anomaliesDetected: number;
  humanInterventionsRequired: number;
  estimatedValueCreated: number;
}

export interface AgentPerformanceDetail {
  agentId: string;
  agentName: string;
  tasksCompleted: number;
  avgResponseTime: number;
  tokensUsed: number;
  confidenceAvg: number;
  collaborations: number;
  decisionsInfluenced: number;
  issuesResolved: number;
  costContribution: number;
}

export interface CollaborationMetrics {
  totalCollaborations: number;
  consensusDecisions: number;
  knowledgeShares: number;
  conflictsResolved: number;
  avgConsensusTime: number;
  mostActiveCollaborator: string;
  collaborationEfficiency: number;
}

export interface OutputPackage {
  documents: GeneratedDocument[];
  auditTrail: AuditEntry[];
  signatures: ESignature[];
  complianceReport: ComplianceCheck[];
  riskAssessment: RiskAssessment;
  analyticsReport: AnalyticsReport;
  exportFormats: ExportFormat[];
}

export interface AnalyticsReport {
  generatedAt: Date;
  period: string;
  metrics: Record<string, number>;
  charts: ChartData[];
  insights: string[];
  recommendations: string[];
}

export interface ChartData {
  type: 'line' | 'bar' | 'pie' | 'gauge' | 'heatmap';
  title: string;
  data: any;
  options?: any;
}

export interface ExportFormat {
  format: 'pdf' | 'docx' | 'xlsx' | 'xml' | 'json' | 'zip';
  name: string;
  size: number;
  generated: boolean;
  downloadUrl?: string;
}
