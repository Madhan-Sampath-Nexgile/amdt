import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ScenarioToggleDirective } from '../scenario-toggle.directive';

interface AgentInfo {
  name: string;
  icon: string;
  purpose: string;
  keyActions: string[];
  color: string;
}

interface WorkflowPhase {
  phase: string;
  duration: string;
  description: string;
  icon: string;
}

@Component({
  selector: 'app-scenario2-onboarding-r2',
  standalone: true,
  imports: [CommonModule, ScenarioToggleDirective],
  templateUrl: './scenario2-onboarding.component.html',
  styleUrls: ['./scenario2-onboarding.component.scss']
})
export class Scenario2OnboardingComponentR2 {
  // AI Agents Information
  agents: AgentInfo[] = [
    {
      name: 'Documentation Orchestrator',
      icon: 'account_tree',
      purpose: 'Master coordinator managing document generation workflow',
      keyActions: [
        'Workflow sequencing',
        'Agent task assignment',
        'Document package assembly',
        'Completeness verification'
      ],
      color: '#4CAF50'
    },
    {
      name: 'Change Analysis Agent',
      icon: 'analytics',
      purpose: 'Technical analysis of system modifications',
      keyActions: [
        'Configuration diff analysis',
        'Device change interpretation',
        'Impact scope determination',
        'Change classification'
      ],
      color: '#2196F3'
    },
    {
      name: 'Regulatory Intelligence Agent',
      icon: 'gavel',
      purpose: 'Deep regulatory expertise and requirement mapping',
      keyActions: [
        'Regulatory framework selection',
        'Required document identification',
        'Compliance element mapping',
        'Regulation interpretation'
      ],
      color: '#FF9800'
    },
    {
      name: 'Risk Assessment Agent',
      icon: 'warning',
      purpose: 'FMEA, hazard analysis, and risk scoring',
      keyActions: [
        'Failure mode identification',
        'Severity/occurrence/detection scoring',
        'Risk prioritization calculation',
        'Mitigation recommendation'
      ],
      color: '#F44336'
    },
    {
      name: 'Validation Protocol Writer',
      icon: 'fact_check',
      purpose: 'IQ/OQ/PQ and test plan generation',
      keyActions: [
        'Test case generation',
        'Acceptance criteria definition',
        'Test procedure writing',
        'Traceability matrix creation'
      ],
      color: '#9C27B0'
    },
    {
      name: 'Technical Writer Agent',
      icon: 'edit_note',
      purpose: 'Clear, precise documentation with regulatory language',
      keyActions: [
        'Narrative section writing',
        'Terminology consistency',
        'Formatting standardization',
        'Cross-reference generation'
      ],
      color: '#00BCD4'
    },
    {
      name: 'Compliance Reviewer Agent',
      icon: 'verified',
      purpose: 'Automated quality assurance and gap detection',
      keyActions: [
        'Completeness checking',
        'Regulatory element verification',
        'Inconsistency detection',
        'Quality scoring'
      ],
      color: '#4CAF50'
    }
  ];

  // Workflow Phases
  workflowPhases: WorkflowPhase[] = [
    {
      phase: 'Change Detection & Ingestion',
      duration: 'Automatic',
      description: 'System detects configuration change, new installation, or user-initiated documentation request. Change metadata collected and workflow triggered.',
      icon: 'sensor_occupied'
    },
    {
      phase: 'Change Analysis & Scoping',
      duration: '1-3 minutes',
      description: 'Change Analysis Agent examines technical details. Regulatory Intelligence Agent determines regulatory impact. Risk Assessment Agent performs preliminary screening.',
      icon: 'search'
    },
    {
      phase: 'Parallel Document Generation',
      duration: '5-20 minutes',
      description: 'Multiple specialist agents work simultaneously. Validation Protocol Writer creates test plans. Risk Assessment Agent generates FMEA. Technical Writer creates narratives.',
      icon: 'auto_awesome'
    },
    {
      phase: 'Document Assembly & Quality Check',
      duration: '2-5 minutes',
      description: 'Orchestrator assembles complete documentation package. Compliance Reviewer performs automated checks. Cross-references verified for consistency.',
      icon: 'inventory'
    },
    {
      phase: 'Human Expert Review',
      duration: '30-90 minutes',
      description: 'Subject matter experts review AI-generated documents. Inline commenting and suggested changes. AI incorporates feedback and regenerates sections.',
      icon: 'rate_review'
    },
    {
      phase: 'Approval & Finalization',
      duration: '10-30 minutes',
      description: 'Electronic signature workflow. Final PDF generation with embedded metadata. Version control and document management system integration.',
      icon: 'check_circle'
    }
  ];

  // Value Metrics
  valueMetrics = {
    timeSavings: '96%',
    hourReduction: '60-80 hours → 2-3 hours',
    costSavings: '$9,000-12,000 per change',
    annualSavings: '$450K-1.2M',
    qualityImprovement: '94.7% avg quality score',
    approvalRate: '87% first-pass approval'
  };

  constructor(private router: Router) {}

  startAnalysis() {
    this.router.navigate(['/scenario2-r']);
  }
}
