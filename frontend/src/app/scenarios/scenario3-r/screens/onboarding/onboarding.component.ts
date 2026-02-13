import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ScenarioToggleDirective } from '../../../scenario-toggle.directive';

interface AIAgent {
  id: string;
  name: string;
  icon: string;
  color: string;
  purpose: string;
  capabilities: string[];
}

interface WorkflowPhase {
  id: string;
  title: string;
  description: string;
  icon: string;
  agents: string[];
  duration: string;
}

@Component({
  selector: 'app-scenario3-onboarding-r3',
  standalone: true,
  imports: [CommonModule, ScenarioToggleDirective],
  templateUrl: './onboarding.component.html',
  styleUrls: ['./onboarding.component.scss']
})
export class OnboardingComponentR3 {

  // AI Agents Configuration - Green Theme
  agents: AIAgent[] = [
    {
      id: 'orchestrator',
      name: 'Impact Orchestrator',
      icon: 'hub',
      color: '#059669',
      purpose: 'Master coordinator managing the entire prediction workflow',
      capabilities: [
        'Coordinates all specialist agents',
        'Aggregates findings from all analyses',
        'Synthesizes comprehensive impact predictions',
        'Generates final risk scores and recommendations'
      ]
    },
    {
      id: 'atlas',
      name: 'Dependency Discovery Agent (Atlas)',
      icon: 'account_tree',
      color: '#10b981',
      purpose: 'Maps complete system dependency relationships',
      capabilities: [
        'Crawls device relationship graph database',
        'Identifies upstream and downstream dependencies',
        'Calculates blast radius of proposed changes',
        'Detects hidden dependency relationships'
      ]
    },
    {
      id: 'sentinel',
      name: 'Security Analysis Agent (Sentinel)',
      icon: 'security',
      color: '#ef4444',
      purpose: 'Scans for security vulnerabilities and threats',
      capabilities: [
        'Queries CVE database for known vulnerabilities',
        'Analyzes configuration for security weaknesses',
        'Assesses authentication and authorization risks',
        'Evaluates network exposure and attack surface'
      ]
    },
    {
      id: 'auditor',
      name: 'Compliance Validator Agent (Auditor)',
      icon: 'verified_user',
      color: '#047857',
      purpose: 'Validates regulatory and compliance impacts',
      capabilities: [
        'Checks GxP validation status',
        'Assesses FDA 21 CFR Part 11 compliance',
        'Identifies re-validation requirements',
        'Evaluates audit trail impacts'
      ]
    },
    {
      id: 'prophet',
      name: 'Configuration Simulation Agent (Prophet)',
      icon: 'speed',
      color: '#10b981',
      purpose: 'Runs virtual simulations of proposed changes',
      capabilities: [
        'Creates virtual testing environments',
        'Simulates change behavior before deployment',
        'Tests multiple failure scenarios',
        'Predicts performance impacts'
      ]
    },
    {
      id: 'oracle',
      name: 'Risk Quantification Agent (Oracle)',
      icon: 'analytics',
      color: '#f59e0b',
      purpose: 'Calculates multi-dimensional risk scores',
      capabilities: [
        'Assesses safety risks',
        'Evaluates security risks',
        'Scores quality impacts',
        'Calculates overall risk metrics'
      ]
    },
    {
      id: 'validator',
      name: 'Test Plan Generation Agent (Validator)',
      icon: 'science',
      color: '#059669',
      purpose: 'Generates comprehensive automated test plans',
      capabilities: [
        'Creates impact-specific test cases',
        'Generates automated test scripts',
        'Optimizes test coverage',
        'Defines validation criteria'
      ]
    },
    {
      id: 'navigator',
      name: 'Mitigation Strategy Agent (Navigator)',
      icon: 'rocket_launch',
      color: '#D97706',
      purpose: 'Recommends risk mitigation strategies',
      capabilities: [
        'Generates pre-deployment mitigation plans',
        'Recommends rollback procedures',
        'Optimizes deployment sequence',
        'Defines monitoring requirements'
      ]
    }
  ];

  // Workflow Phases
  workflowPhases: WorkflowPhase[] = [
    {
      id: 'intake',
      title: 'Change Proposal Intake',
      description: 'User submits a change request with device details and proposed modifications',
      icon: 'input',
      agents: ['Orchestrator'],
      duration: '15 min'
    },
    {
      id: 'discovery',
      title: 'Dependency Discovery',
      description: 'AI crawls the device relationship graph to identify all affected systems',
      icon: 'account_tree',
      agents: ['Atlas'],
      duration: '1-2 min'
    },
    {
      id: 'parallel-analysis',
      title: 'Parallel Impact Analysis',
      description: 'Multiple agents analyze security, compliance, and configuration impacts simultaneously',
      icon: 'auto_awesome',
      agents: ['Sentinel', 'Auditor', 'Prophet'],
      duration: '3-5 min'
    },
    {
      id: 'risk-scoring',
      title: 'Risk Quantification',
      description: 'AI synthesizes all findings to calculate comprehensive risk scores',
      icon: 'analytics',
      agents: ['Oracle'],
      duration: '1-2 min'
    },
    {
      id: 'mitigation',
      title: 'Mitigation Planning',
      description: 'AI generates test plans and mitigation strategies for identified risks',
      icon: 'science',
      agents: ['Validator', 'Navigator'],
      duration: '2-3 min'
    },
    {
      id: 'decision',
      title: 'Human Decision Point',
      description: 'Engineer reviews predictions and decides whether to proceed with deployment',
      icon: 'psychology',
      agents: [],
      duration: 'Variable'
    }
  ];

  constructor(private router: Router) {}

  startAnalysis(): void {
    this.router.navigate(['/scenario3-r']);
  }
}
