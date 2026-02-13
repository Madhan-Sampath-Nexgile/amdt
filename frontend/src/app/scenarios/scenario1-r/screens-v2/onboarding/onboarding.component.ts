import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ScenarioToggleDirective } from '../../../scenario-toggle.directive';

@Component({
  selector: 'app-onboarding-r1',
  standalone: true,
  imports: [CommonModule, ScenarioToggleDirective],
  templateUrl: './onboarding.component.html',
  styleUrls: ['./onboarding.component.scss']
})
export class OnboardingComponentR1 {

  // AI Agents information
  agents = [
    {
      name: 'Crisis Orchestrator (ARIA)',
      model: 'GPT-4 Turbo',
      description: 'Master coordinator managing entire recovery workflow',
      tools: ['Workflow sequencing', 'Agent task assignment', 'Human escalation decisions', 'Safety gate enforcement'],
      icon: 'hub'
    },
    {
      name: 'Anomaly Detection Sentinel',
      model: 'GPT-4 + Custom ML Models',
      description: 'Real-time monitoring and pattern recognition',
      tools: ['Continuous data stream analysis', 'Baseline deviation detection', 'Severity classification', 'Trend prediction'],
      icon: 'radar'
    },
    {
      name: 'Forensic Analyzer (SHERLOCK)',
      model: 'GPT-4 Turbo',
      description: 'Deep-dive root cause investigation',
      tools: ['Log parsing (100K+ entries)', 'Configuration diff analysis', 'Event correlation', 'Timeline reconstruction'],
      icon: 'biotech'
    },
    {
      name: 'Recovery Strategist (ATHENA)',
      model: 'GPT-4 + Simulation Models',
      description: 'Recovery scenario planning and risk assessment',
      tools: ['Backup version evaluation', 'Risk-benefit analysis', 'Success probability calculation', 'Alternative path generation'],
      icon: 'psychology'
    },
    {
      name: 'Dependency Mapper (NEXUS)',
      model: 'GPT-4 + Graph Database',
      description: 'System relationship analysis and coordination',
      tools: ['Device relationship mapping', 'Upstream/downstream impact analysis', 'Recovery sequence optimization', 'Conflict detection'],
      icon: 'device_hub'
    },
    {
      name: 'Compliance Documenter (GUARDIAN)',
      model: 'GPT-4',
      description: 'Automatic audit trail and report generation',
      tools: ['Event logging', 'Regulatory report generation', 'Timeline documentation', 'Evidence collection'],
      icon: 'verified_user'
    }
  ];

  // Workflow phases
  workflowPhases = [
    {
      phase: 'Phase 1: Continuous Surveillance',
      duration: 'Ongoing',
      description: 'AI monitors 10,000+ data points per second across all devices',
      activities: [
        'Machine learning baselines detect anomalies invisible to rule-based systems',
        'Predictive alerts warn of degrading conditions before failure',
        'Real-time pattern recognition using trained models'
      ]
    },
    {
      phase: 'Phase 2: Crisis Detection & Alert',
      duration: '0-5 seconds',
      description: 'Anomaly threshold exceeded triggers crisis workflow',
      activities: [
        'Orchestrator assembles specialist agent team',
        'Initial severity assessment determines escalation path',
        'Human stakeholders notified with context summary'
      ]
    },
    {
      phase: 'Phase 3: Parallel Forensic Analysis',
      duration: '5-120 seconds',
      description: 'Multiple specialist agents work simultaneously',
      activities: [
        'Forensic Agent analyzes 30-day historical logs',
        'Dependency Mapper identifies affected downstream systems',
        'Recovery Strategist begins scenario modeling',
        'Real-time updates stream to operator dashboard'
      ]
    },
    {
      phase: 'Phase 4: Recovery Recommendation',
      duration: '2-3 minutes',
      description: 'AI presents ranked recovery options with risk scores',
      activities: [
        'AI presents 3-5 ranked recovery options with risk scores',
        'Each option shows: estimated downtime, success probability, compliance impact',
        'Visual dependency map highlights affected systems',
        'Human decision-maker selects preferred strategy'
      ]
    },
    {
      phase: 'Phase 5: Automated Execution',
      duration: '2-10 minutes',
      description: 'Orchestrator coordinates multi-device recovery sequence',
      activities: [
        'Real-time progress updates with plain-English status',
        'Automatic rollback if recovery validation fails',
        'Continuous safety checks throughout process',
        'Dependency-aware sequencing ensures proper coordination'
      ]
    },
    {
      phase: 'Phase 6: Validation & Documentation',
      duration: '1-2 minutes',
      description: 'Automated system integrity verification',
      activities: [
        'Production readiness checklist completion',
        'Compliance documentation auto-generated',
        'Incident knowledge captured for future learning',
        'Full audit trail created automatically'
      ]
    }
  ];

  // RAG (Retrieval Augmented Generation) details
  ragDetails = {
    title: 'How RAG Powers Intelligent Recovery',
    description: 'RAG combines real-time data retrieval with AI reasoning for context-aware decision making',
    components: [
      {
        name: 'Data Retrieval',
        description: 'AI agents retrieve relevant historical data, logs, and configuration states from vector databases',
        examples: ['Previous similar incidents', 'Device configuration history', 'Successful recovery patterns']
      },
      {
        name: 'Context Augmentation',
        description: 'Retrieved data augments AI prompts with facility-specific context',
        examples: ['Facility-specific device dependencies', 'Historical success rates', 'Compliance requirements']
      },
      {
        name: 'Intelligent Generation',
        description: 'AI generates recovery strategies based on augmented context',
        examples: ['Risk-assessed recovery plans', 'Compliance-aware documentation', 'Plain-English explanations']
      }
    ]
  };

  // DAG (Directed Acyclic Graph) orchestration
  dagDetails = {
    title: 'DAG-Based Orchestration',
    description: 'Agent coordination follows a directed acyclic graph ensuring proper execution order',
    features: [
      {
        name: 'Dependency Management',
        description: 'DAG ensures agents execute in correct order based on dependencies',
        benefit: 'Prevents race conditions and ensures data consistency'
      },
      {
        name: 'Parallel Execution',
        description: 'Independent agents run concurrently for maximum speed',
        benefit: 'Reduces total recovery time by 90%'
      },
      {
        name: 'Failure Handling',
        description: 'DAG automatically triggers retry logic or alternative paths on failure',
        benefit: 'Increases reliability and success rate to 98%'
      },
      {
        name: 'Progress Tracking',
        description: 'Real-time visibility into workflow progress at each node',
        benefit: 'Human operators always know current status'
      }
    ]
  };

  // API Integration
  apiDetails = {
    title: 'API Integration Architecture',
    description: 'RESTful and WebSocket APIs enable real-time communication between agents and systems',
    apis: [
      {
        name: 'Device Management API',
        method: 'REST',
        purpose: 'Query device status, configurations, and backups',
        endpoints: ['GET /devices/{id}/status', 'GET /devices/{id}/config', 'POST /devices/{id}/restore']
      },
      {
        name: 'Log Retrieval API',
        method: 'REST',
        purpose: 'Access historical logs and events for forensic analysis',
        endpoints: ['GET /logs/device/{id}', 'GET /logs/search', 'GET /logs/timeline']
      },
      {
        name: 'Real-Time Event Stream',
        method: 'WebSocket',
        purpose: 'Subscribe to live updates from agents and devices',
        endpoints: ['ws://api/events/agent-updates', 'ws://api/events/device-telemetry']
      },
      {
        name: 'Recovery Execution API',
        method: 'REST',
        purpose: 'Execute recovery actions and monitor progress',
        endpoints: ['POST /recovery/execute', 'GET /recovery/{id}/status', 'POST /recovery/{id}/rollback']
      },
      {
        name: 'Compliance Documentation API',
        method: 'REST',
        purpose: 'Generate and export regulatory compliance documents',
        endpoints: ['POST /compliance/generate', 'GET /compliance/audit-trail/{id}', 'GET /compliance/export']
      }
    ]
  };

  // Business impact metrics
  businessImpact = {
    timeReduction: '90%',
    costSavings: '$1.8M - $2.7M per incident',
    successRate: '98%',
    documentationTime: '100% automated',
    recoveryTime: '5-15 minutes (vs 2-3 hours manual)'
  };

  constructor(private router: Router) {}

  startAnalysis(): void {
    this.router.navigate(['/scenario1-r/trigger']);
  }
}
