/**
 * Scenario 3: AI Agentic Change Impact Analyzer
 *
 * Enterprise-grade agentic system models that simulate real AI agent behavior
 * with tool use, reasoning chains, memory, and inter-agent communication.
 */

// ============================================================================
// CORE AGENTIC TYPES
// ============================================================================

export type AgentId =
  | 'orchestrator'
  | 'dependency-analyzer'
  | 'security-scanner'
  | 'compliance-checker'
  | 'risk-assessor'
  | 'performance-predictor'
  | 'test-generator'
  | 'deployment-planner'
  | 'digital-twin-simulator'
  | 'supply-chain-analyzer'
  | 'sustainability-assessor';

export type AgentState = 'idle' | 'thinking' | 'tool-calling' | 'communicating' | 'completed' | 'error';

export type ToolName =
  | 'query_device_inventory'
  | 'scan_network_topology'
  | 'fetch_cve_database'
  | 'analyze_protocol_traffic'
  | 'check_compliance_rules'
  | 'run_risk_simulation'
  | 'predict_performance'
  | 'generate_test_cases'
  | 'create_deployment_plan'
  | 'send_agent_message'
  // New agentic tools for Industry 4.0
  | 'simulate_digital_twin'
  | 'query_real_time_telemetry'
  | 'analyze_supply_chain'
  | 'check_supplier_risk'
  | 'calculate_carbon_footprint'
  | 'assess_esg_impact'
  | 'query_threat_intelligence'
  | 'analyze_attack_surface';

export type MessagePriority = 'low' | 'normal' | 'high' | 'critical';

// ============================================================================
// CHANGE REQUEST INPUT
// ============================================================================

export interface ChangeRequestInput {
  // Basic Info
  title: string;
  description: string;
  requestedBy: string;
  department: string;

  // Target
  targetDeviceId: string;
  targetDeviceName: string;
  targetDeviceType: string;

  // Change Details
  changeType: 'firmware_update' | 'configuration_change' | 'security_patch' | 'software_update' | 'hardware_replacement';
  currentVersion?: string;
  targetVersion?: string;
  changeDetails: string;

  // Scheduling
  preferredWindow: 'immediate' | 'next_maintenance' | 'scheduled';
  scheduledDate?: Date;

  // Priority
  priority: 'critical' | 'high' | 'medium' | 'low';
  businessJustification: string;

  // Additional Context
  affectedSystems?: string[];
  rollbackPlan?: string;
}

// ============================================================================
// AGENT DEFINITIONS
// ============================================================================

export interface AgentDefinition {
  id: AgentId;
  name: string;
  role: string;
  description: string;
  avatar: string; // Material icon
  color: string;
  capabilities: string[];
  tools: ToolName[];
}

export const AGENT_DEFINITIONS: Record<AgentId, AgentDefinition> = {
  'orchestrator': {
    id: 'orchestrator',
    name: 'Orchestrator',
    role: 'Lead Coordinator',
    description: 'Coordinates all agents, manages workflow, and synthesizes final recommendations',
    avatar: 'hub',
    color: '#059669',
    capabilities: ['workflow_management', 'agent_coordination', 'decision_synthesis'],
    tools: ['send_agent_message']
  },
  'dependency-analyzer': {
    id: 'dependency-analyzer',
    name: 'Atlas',
    role: 'Dependency Analyst',
    description: 'Maps device dependencies, identifies critical paths, and detects circular dependencies',
    avatar: 'account_tree',
    color: '#10b981',
    capabilities: ['graph_analysis', 'topology_mapping', 'impact_propagation'],
    tools: ['query_device_inventory', 'scan_network_topology', 'send_agent_message']
  },
  'security-scanner': {
    id: 'security-scanner',
    name: 'Sentinel',
    role: 'Security Analyst',
    description: 'Scans for vulnerabilities, assesses threats, and validates security posture',
    avatar: 'security',
    color: '#ef4444',
    capabilities: ['vulnerability_scanning', 'threat_assessment', 'cvss_scoring'],
    tools: ['fetch_cve_database', 'analyze_protocol_traffic', 'send_agent_message']
  },
  'compliance-checker': {
    id: 'compliance-checker',
    name: 'Auditor',
    role: 'Compliance Analyst',
    description: 'Validates regulatory compliance across IEC 62443, NIST CSF, and FDA 21 CFR Part 11',
    avatar: 'verified_user',
    color: '#047857',
    capabilities: ['compliance_validation', 'audit_trail', 'regulatory_mapping'],
    tools: ['check_compliance_rules', 'send_agent_message']
  },
  'risk-assessor': {
    id: 'risk-assessor',
    name: 'Oracle',
    role: 'Risk Analyst',
    description: 'Quantifies risks using Monte Carlo simulation and multi-criteria analysis',
    avatar: 'analytics',
    color: '#f59e0b',
    capabilities: ['risk_quantification', 'monte_carlo', 'ahp_analysis'],
    tools: ['run_risk_simulation', 'send_agent_message']
  },
  'performance-predictor': {
    id: 'performance-predictor',
    name: 'Prophet',
    role: 'Performance Analyst',
    description: 'Predicts system performance impact using time-series forecasting',
    avatar: 'speed',
    color: '#10b981',
    capabilities: ['performance_forecasting', 'resource_prediction', 'bottleneck_detection'],
    tools: ['predict_performance', 'send_agent_message']
  },
  'test-generator': {
    id: 'test-generator',
    name: 'Validator',
    role: 'Test Engineer',
    description: 'Generates comprehensive test plans covering functional, security, and integration tests',
    avatar: 'science',
    color: '#059669',
    capabilities: ['test_generation', 'coverage_analysis', 'validation_planning'],
    tools: ['generate_test_cases', 'send_agent_message']
  },
  'deployment-planner': {
    id: 'deployment-planner',
    name: 'Navigator',
    role: 'Deployment Strategist',
    description: 'Creates optimized deployment sequences with rollback procedures',
    avatar: 'rocket_launch',
    color: '#D97706',
    capabilities: ['deployment_optimization', 'rollback_planning', 'scheduling'],
    tools: ['create_deployment_plan', 'send_agent_message']
  },
  'digital-twin-simulator': {
    id: 'digital-twin-simulator',
    name: 'Mirror',
    role: 'Digital Twin Specialist',
    description: 'Simulates device behavior changes using digital twin technology for pre-deployment validation',
    avatar: 'view_in_ar',
    color: '#10b981',
    capabilities: ['digital_twin_simulation', 'behavior_prediction', 'what_if_analysis', 'real_time_sync'],
    tools: ['simulate_digital_twin', 'query_real_time_telemetry', 'send_agent_message']
  },
  'supply-chain-analyzer': {
    id: 'supply-chain-analyzer',
    name: 'Nexus',
    role: 'Supply Chain Analyst',
    description: 'Analyzes supply chain impacts including spare parts, vendor dependencies, and procurement risks',
    avatar: 'local_shipping',
    color: '#84cc16',
    capabilities: ['supply_chain_analysis', 'vendor_risk_assessment', 'inventory_optimization', 'lead_time_prediction'],
    tools: ['analyze_supply_chain', 'check_supplier_risk', 'send_agent_message']
  },
  'sustainability-assessor': {
    id: 'sustainability-assessor',
    name: 'Gaia',
    role: 'Sustainability Analyst',
    description: 'Evaluates environmental impact, carbon footprint, and ESG compliance of proposed changes',
    avatar: 'eco',
    color: '#22c55e',
    capabilities: ['carbon_footprint_calculation', 'esg_compliance', 'energy_efficiency_analysis', 'circular_economy_assessment'],
    tools: ['calculate_carbon_footprint', 'assess_esg_impact', 'send_agent_message']
  }
};

// ============================================================================
// AGENT RUNTIME STATE
// ============================================================================

export interface AgentRuntimeState {
  agentId: AgentId;
  state: AgentState;
  currentThought?: ThoughtProcess;
  currentToolCall?: ToolCall;
  findings: AgentFinding[];
  messages: AgentMessage[];
  startTime?: Date;
  endTime?: Date;
  progress: number; // 0-100
}

export interface ThoughtProcess {
  id: string;
  agentId: AgentId;
  timestamp: Date;
  type: 'reasoning' | 'planning' | 'analyzing' | 'deciding' | 'summarizing';
  content: string;
  confidence?: number;
  tokens?: number;
}

export interface ToolCall {
  id: string;
  agentId: AgentId;
  toolName: ToolName;
  timestamp: Date;
  status: 'pending' | 'executing' | 'completed' | 'failed';
  parameters: Record<string, any>;
  result?: ToolResult;
  duration?: number;
}

export interface ToolResult {
  success: boolean;
  data: any;
  error?: string;
  tokensUsed?: number;
}

export interface AgentFinding {
  id: string;
  agentId: AgentId;
  timestamp: Date;
  category: 'dependency' | 'security' | 'compliance' | 'risk' | 'performance' | 'test' | 'deployment';
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  title: string;
  description: string;
  details: Record<string, any>;
  recommendation?: string;
}

export interface AgentMessage {
  id: string;
  fromAgent: AgentId;
  toAgent: AgentId | 'all';
  timestamp: Date;
  priority: MessagePriority;
  type: 'request' | 'response' | 'alert' | 'update' | 'query';
  subject: string;
  content: string;
  metadata?: Record<string, any>;
}

// ============================================================================
// ORCHESTRATION
// ============================================================================

export interface OrchestrationState {
  sessionId: string;
  changeRequest: ChangeRequestInput;
  status: 'initializing' | 'analyzing' | 'synthesizing' | 'completed' | 'failed';
  startTime: Date;
  endTime?: Date;
  currentPhase: OrchestrationPhase;
  phases: OrchestrationPhase[];
  agents: Map<AgentId, AgentRuntimeState>;
  globalFindings: AgentFinding[];
  messageLog: AgentMessage[];
  finalReport?: AnalysisReport;
}

export interface OrchestrationPhase {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'active' | 'completed' | 'skipped';
  activeAgents: AgentId[];
  startTime?: Date;
  endTime?: Date;
  progress: number;
}

// ============================================================================
// FINAL ANALYSIS REPORT
// ============================================================================

export interface AnalysisReport {
  reportId: string;
  generatedAt: Date;
  changeRequest: ChangeRequestInput;

  // Executive Summary (for CXOs)
  executiveSummary: ExecutiveSummary;

  // Technical Analysis (for Engineers)
  technicalAnalysis: TechnicalAnalysis;

  // Business Impact (for BAs)
  businessImpact: BusinessImpact;

  // Approval Decision
  decision: ApprovalDecision;

  // Agent Contributions
  agentContributions: AgentContribution[];

  // NEW: Enhanced Analysis Data for Industry 4.0
  digitalTwinResults?: any;
  supplyChainAnalysis?: any;
  sustainabilityAssessment?: any;
  agentCollaboration?: any;
  confidenceBreakdown?: any;
}

export interface ExecutiveSummary {
  overallRiskScore: number; // 0-100
  summary: string;
  keyFindings: string[];
  recommendations: Recommendation[];
}

export interface Recommendation {
  id: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  text: string;
  estimatedEffort?: string;
}

export interface TechnicalAnalysis {
  // Dependencies
  dependencies: DependencyInfo[];

  // Vulnerabilities
  vulnerabilities: VulnerabilityInfo[];

  // Compliance Violations
  complianceViolations: ComplianceViolationInfo[];

  // Test Plan
  testPlan: TestPlan;

  // Deployment Plan
  deploymentPlan: DeploymentPlan;
}

export interface DependencyInfo {
  deviceId: string;
  deviceName: string;
  type: string;
  connectionType: string;
  protocol: string;
  impactLevel: 'high' | 'medium' | 'low';
}

export interface VulnerabilityInfo {
  cveId: string;
  description: string;
  cvssScore: number;
  cvssVector: string;
  affectedComponent: string;
  mitigation?: string;
}

export interface ComplianceViolationInfo {
  id: string;
  standard: string;
  requirement: string;
  gap: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  remediation: string;
}

export interface TestPlan {
  totalTests: number;
  estimatedDuration: string;
  coverage: number;
  categories: TestCategory[];
}

export interface TestCategory {
  name: string;
  tests: TestCase[];
}

export interface TestCase {
  id: string;
  name: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  estimatedDuration: string;
  automated: boolean;
}

export interface DeploymentPlan {
  steps: DeploymentStep[];
  estimatedTotalDuration: string;
  rollbackTime: string;
  recommendedWindow: string;
}

export interface DeploymentStep {
  id: string;
  name: string;
  description: string;
  estimatedDuration: string;
  requiresDowntime: boolean;
  rollbackProcedure?: string;
}

export interface BusinessImpact {
  estimatedCost: number;
  costBreakdown: CostBreakdown;
  roi: number;
  paybackPeriod: string;

  operationalImpact: OperationalImpact;

  riskMatrix: RiskMatrixItem[];

  stakeholderImpact: StakeholderImpact[];
}

export interface CostBreakdown {
  implementation: number;
  testing: number;
  training: number;
  downtime: number;
  contingency: number;
}

export interface OperationalImpact {
  estimatedDowntime: string;
  downtimeWindow: string;
  productionImpact: number; // percentage
  performanceChange: number; // percentage improvement
  staffingRequirements: string;
  affectedProcesses: string[];
}

export interface RiskMatrixItem {
  id: string;
  category: 'security' | 'operational' | 'compliance' | 'financial' | 'technical';
  description: string;
  likelihood: number; // 1-10
  impact: number; // 1-10
  mitigation: string;
}

export interface StakeholderImpact {
  role: string;
  impactLevel: 'high' | 'medium' | 'low';
  description: string;
  requiredActions: string[];
}

export interface ApprovalDecision {
  approval: 'approved' | 'approved-with-conditions' | 'rejected' | 'pending-review';
  conditions?: string[];
  rationale: string;
  confidence: number;
}

export interface AgentContribution {
  agentId: AgentId;
  findingsCount: number;
  toolCallsCount: number;
  processingTime: string;
}

// ============================================================================
// MOCK DATA DEVICE TYPES
// ============================================================================

export interface MockDevice {
  id: string;
  name: string;
  type: 'PLC' | 'SCADA' | 'HMI' | 'RTU' | 'Gateway' | 'Server' | 'Sensor' | 'Actuator';
  manufacturer: string;
  model: string;
  firmwareVersion: string;
  ipAddress: string;
  location: string;
  zone: string;
  criticality: 'critical' | 'high' | 'medium' | 'low';
  status: 'online' | 'offline' | 'maintenance';
  lastMaintenance: string;
  protocols: string[];
}

export interface MockVulnerability {
  cveId: string;
  title: string;
  description: string;
  cvssScore: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
  affectedProducts: string[];
  publishedDate: string;
  exploitAvailable: boolean;
  patchAvailable: boolean;
  patchVersion?: string;
}

// ============================================================================
// DIGITAL TWIN SIMULATION MODELS
// ============================================================================

export interface DigitalTwinSimulation {
  simulationId: string;
  deviceId: string;
  timestamp: Date;
  scenarioType: 'baseline' | 'post-change' | 'stress-test' | 'failure-scenario';
  duration: string;
  status: 'running' | 'completed' | 'failed';
  metrics: DigitalTwinMetrics;
  predictions: BehaviorPrediction[];
  anomalies: SimulatedAnomaly[];
}

export interface DigitalTwinMetrics {
  cpuUtilization: MetricTimeSeries;
  memoryUsage: MetricTimeSeries;
  networkLatency: MetricTimeSeries;
  responseTime: MetricTimeSeries;
  errorRate: MetricTimeSeries;
  throughput: MetricTimeSeries;
}

export interface MetricTimeSeries {
  name: string;
  unit: string;
  baseline: number[];
  predicted: number[];
  timestamps: string[];
  trend: 'increasing' | 'decreasing' | 'stable' | 'volatile';
  confidence: number;
}

export interface BehaviorPrediction {
  id: string;
  type: 'performance' | 'reliability' | 'capacity' | 'efficiency';
  prediction: string;
  probability: number;
  timeframe: string;
  impact: 'positive' | 'negative' | 'neutral';
  details: Record<string, any>;
}

export interface SimulatedAnomaly {
  id: string;
  timestamp: string;
  type: 'spike' | 'drop' | 'pattern-change' | 'threshold-breach';
  metric: string;
  severity: 'critical' | 'warning' | 'info';
  description: string;
  suggestedAction: string;
}

// ============================================================================
// SUPPLY CHAIN ANALYSIS MODELS
// ============================================================================

export interface SupplyChainAnalysis {
  analysisId: string;
  timestamp: Date;
  overallRisk: number; // 0-100
  suppliers: SupplierInfo[];
  inventory: InventoryStatus;
  procurementRisks: ProcurementRisk[];
  leadTimeAnalysis: LeadTimeAnalysis;
  recommendations: SupplyChainRecommendation[];
}

export interface SupplierInfo {
  id: string;
  name: string;
  country: string;
  riskScore: number; // 0-100
  riskFactors: string[];
  leadTime: string;
  alternativeSuppliers: string[];
  contractStatus: 'active' | 'expiring' | 'expired';
  lastDeliveryPerformance: number; // percentage on-time
  certifications: string[];
}

export interface InventoryStatus {
  spareParts: SparePartStatus[];
  criticalShortages: string[];
  reorderAlerts: string[];
  totalInventoryValue: number;
  daysOfSupply: number;
}

export interface SparePartStatus {
  partId: string;
  name: string;
  quantity: number;
  minimumStock: number;
  leadTime: string;
  supplier: string;
  status: 'adequate' | 'low' | 'critical' | 'out-of-stock';
  estimatedNeed: number;
}

export interface ProcurementRisk {
  id: string;
  type: 'single-source' | 'geographic' | 'geopolitical' | 'quality' | 'capacity' | 'financial';
  description: string;
  likelihood: number; // 1-10
  impact: number; // 1-10
  affectedComponents: string[];
  mitigation: string;
}

export interface LeadTimeAnalysis {
  standardLeadTime: string;
  currentLeadTime: string;
  expeditedOption: boolean;
  expeditedCost: number;
  bottlenecks: string[];
}

export interface SupplyChainRecommendation {
  id: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: 'inventory' | 'supplier' | 'logistics' | 'risk-mitigation';
  recommendation: string;
  estimatedSavings: number;
  implementationEffort: string;
}

// ============================================================================
// SUSTAINABILITY & ESG MODELS
// ============================================================================

export interface SustainabilityAssessment {
  assessmentId: string;
  timestamp: Date;
  overallScore: number; // 0-100
  carbonFootprint: CarbonFootprintAnalysis;
  energyImpact: EnergyImpactAnalysis;
  esgCompliance: ESGComplianceStatus;
  circularEconomy: CircularEconomyMetrics;
  recommendations: SustainabilityRecommendation[];
}

export interface CarbonFootprintAnalysis {
  currentEmissions: number; // kg CO2e
  projectedEmissions: number; // kg CO2e post-change
  emissionsDelta: number; // percentage change
  scope1: number; // Direct emissions
  scope2: number; // Indirect from energy
  scope3: number; // Value chain emissions
  carbonIntensity: number; // kg CO2e per unit output
  offsetRequired: number; // kg CO2e to offset
}

export interface EnergyImpactAnalysis {
  currentConsumption: number; // kWh
  projectedConsumption: number; // kWh post-change
  energyDelta: number; // percentage change
  peakDemandChange: number; // kW
  renewablePercentage: number;
  efficiencyRating: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  annualCostImpact: number;
}

export interface ESGComplianceStatus {
  overallCompliance: number; // percentage
  environmental: ESGCategory;
  social: ESGCategory;
  governance: ESGCategory;
  frameworks: ESGFramework[];
}

export interface ESGCategory {
  score: number;
  status: 'compliant' | 'partial' | 'non-compliant';
  gaps: string[];
  improvements: string[];
}

export interface ESGFramework {
  name: string; // e.g., 'GRI', 'SASB', 'TCFD', 'CDP'
  compliance: number;
  requirements: string[];
  gaps: string[];
}

export interface CircularEconomyMetrics {
  materialRecyclability: number; // percentage
  wasteGeneration: number; // kg
  recycledContent: number; // percentage
  productLifespan: string;
  endOfLifeOptions: string[];
  circularityScore: number; // 0-100
}

export interface SustainabilityRecommendation {
  id: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: 'carbon' | 'energy' | 'waste' | 'water' | 'biodiversity';
  recommendation: string;
  potentialImpact: string;
  estimatedCostSavings: number;
  co2Reduction: number; // kg CO2e
}

// ============================================================================
// THREAT INTELLIGENCE MODELS
// ============================================================================

export interface ThreatIntelligence {
  feedId: string;
  timestamp: Date;
  activeThreatCampaigns: ThreatCampaign[];
  relevantIOCs: IndicatorOfCompromise[];
  attackSurfaceAnalysis: AttackSurfaceAnalysis;
  threatActors: ThreatActor[];
  emergingThreats: EmergingThreat[];
}

export interface ThreatCampaign {
  id: string;
  name: string;
  type: 'ransomware' | 'apt' | 'supply-chain' | 'insider' | 'nation-state';
  targetedSectors: string[];
  ttps: string[]; // MITRE ATT&CK TTPs
  severity: 'critical' | 'high' | 'medium' | 'low';
  lastSeen: string;
  affectsYourEnvironment: boolean;
  mitigationStatus: 'mitigated' | 'partial' | 'vulnerable';
}

export interface IndicatorOfCompromise {
  id: string;
  type: 'ip' | 'domain' | 'hash' | 'cve' | 'behavior';
  value: string;
  confidence: number;
  firstSeen: string;
  lastSeen: string;
  associatedCampaigns: string[];
  detectionStatus: 'detected' | 'monitoring' | 'not-monitored';
}

export interface AttackSurfaceAnalysis {
  exposedAssets: number;
  criticalExposures: number;
  attackVectors: AttackVector[];
  overallRisk: number; // 0-100
  recommendations: string[];
}

export interface AttackVector {
  id: string;
  type: string;
  likelihood: number;
  impact: number;
  affectedAssets: string[];
  mitigation: string;
  exploitability: 'active' | 'poc' | 'theoretical';
}

export interface ThreatActor {
  id: string;
  name: string;
  type: 'nation-state' | 'criminal' | 'hacktivist' | 'insider';
  motivation: string;
  targetedIndustries: string[];
  capabilities: string[];
  recentActivity: string;
}

export interface EmergingThreat {
  id: string;
  name: string;
  type: string;
  discoveryDate: string;
  description: string;
  affectedTechnologies: string[];
  urgency: 'immediate' | 'soon' | 'monitor';
  actionRequired: string;
}

// ============================================================================
// AGENT MEMORY & CONTEXT MODELS
// ============================================================================

export interface AgentMemory {
  agentId: AgentId;
  sessionHistory: SessionMemory[];
  learnings: AgentLearning[];
  preferences: Record<string, any>;
  context: AgentContext;
}

export interface SessionMemory {
  sessionId: string;
  timestamp: Date;
  changeRequestId: string;
  keyFindings: string[];
  decisionsInfluenced: string[];
  feedbackReceived: string[];
  successMetrics: Record<string, number>;
}

export interface AgentLearning {
  id: string;
  type: 'pattern' | 'correlation' | 'exception' | 'best-practice';
  description: string;
  confidence: number;
  sourceCount: number;
  appliedCount: number;
  lastApplied: Date;
}

export interface AgentContext {
  currentDeviceType: string;
  currentManufacturer: string;
  currentZone: string;
  recentPatterns: string[];
  knownIssues: string[];
  environmentalFactors: Record<string, any>;
}

// ============================================================================
// ENHANCED ANALYSIS REPORT MODELS
// ============================================================================

export interface EnhancedAnalysisReport extends AnalysisReport {
  digitalTwinResults?: DigitalTwinSimulation;
  supplyChainAnalysis?: SupplyChainAnalysis;
  sustainabilityAssessment?: SustainabilityAssessment;
  threatIntelligence?: ThreatIntelligence;
  agentCollaboration: AgentCollaborationMetrics;
  confidenceBreakdown: ConfidenceBreakdown;
}

export interface AgentCollaborationMetrics {
  totalMessages: number;
  collaborationScore: number;
  consensusAchieved: boolean;
  disagreements: AgentDisagreement[];
  resolvedConflicts: number;
  agentNetworkGraph: AgentNetworkNode[];
}

export interface AgentDisagreement {
  topic: string;
  agents: AgentId[];
  resolution: string;
  finalDecision: string;
}

export interface AgentNetworkNode {
  agentId: AgentId;
  connections: { toAgent: AgentId; messageCount: number; strength: number }[];
  centrality: number;
  influence: number;
}

export interface ConfidenceBreakdown {
  overall: number;
  byAgent: Record<AgentId, number>;
  byCategory: Record<string, number>;
  uncertaintyFactors: string[];
  dataQuality: number;
}
