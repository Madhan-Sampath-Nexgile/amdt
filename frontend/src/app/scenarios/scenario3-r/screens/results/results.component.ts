import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  AnalysisReport,
  AgentId,
  AGENT_DEFINITIONS,
  ChangeRequestInput
} from '../../models/agentic.models';
import { AgenticOrchestrationServiceR3 } from '../../services/agentic-orchestration.service';

type ViewMode = 'process' | 'executive' | 'technical' | 'business' | 'sustainability';

@Component({
  selector: 'app-scenario3-results-r3',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './results.component.html',
  styleUrls: ['./results.component.scss']
})
export class ResultsComponentR3 implements OnInit, AfterViewInit {
  report: AnalysisReport | null = null;
  changeRequest: ChangeRequestInput | null = null;

  activeView: ViewMode = 'executive';
  agentDefinitions = AGENT_DEFINITIONS;
  Math = Math; // Expose Math to template

  // For the risk gauge animation
  riskScoreAnimated = 0;

  // Analysis metrics
  analysisMetrics = {
    totalAgents: 11,
    totalFindings: 0,
    totalToolCalls: 0,
    processingTime: '00:00',
    tokensProcessed: 0
  };

  constructor(
    private router: Router,
    private orchestration: AgenticOrchestrationServiceR3,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.report = this.orchestration.getReport();

    if (!this.report) {
      // No report available, redirect to input
      this.router.navigate(['/scenario3-r']);
      return;
    }

    // Get change request from state
    const state = this.orchestration.getState();
    if (state) {
      this.changeRequest = state.changeRequest;
    }

    // Calculate analysis metrics
    this.calculateMetrics();
  }

  ngAfterViewInit(): void {
    // Animate risk score after view is fully initialized
    if (this.report) {
      // Use requestAnimationFrame to ensure DOM is ready
      requestAnimationFrame(() => {
        setTimeout(() => {
          this.animateRiskScore();
          this.cdr.detectChanges();
        }, 50);
      });
    }
  }

  private calculateMetrics(): void {
    if (!this.report) return;

    // Sum up contributions from all agents
    let totalFindings = 0;
    let totalToolCalls = 0;
    let totalTimeSeconds = 0;

    for (const contrib of this.report.agentContributions) {
      totalFindings += contrib.findingsCount;
      totalToolCalls += contrib.toolCallsCount;

      // Parse processing time (e.g., "12.3s")
      const timeMatch = contrib.processingTime.match(/(\d+\.?\d*)/);
      if (timeMatch) {
        totalTimeSeconds += parseFloat(timeMatch[1]);
      }
    }

    // Format processing time
    const minutes = Math.floor(totalTimeSeconds / 60);
    const seconds = Math.floor(totalTimeSeconds % 60);

    this.analysisMetrics = {
      totalAgents: this.report.agentContributions.length,
      totalFindings,
      totalToolCalls,
      processingTime: `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
      tokensProcessed: Math.floor(totalFindings * 850 + totalToolCalls * 320)
    };
  }

  private animateRiskScore(): void {
    if (!this.report) return;

    const target = this.report.executiveSummary.overallRiskScore;
    const duration = 1500;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function
      const eased = 1 - Math.pow(1 - progress, 3);
      this.riskScoreAnimated = Math.round(target * eased);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }

  setActiveView(view: ViewMode): void {
    this.activeView = view;
  }

  getRiskLevel(): string {
    if (!this.report) return 'unknown';
    const score = this.report.executiveSummary.overallRiskScore;
    if (score >= 80) return 'critical';
    if (score >= 60) return 'high';
    if (score >= 40) return 'medium';
    return 'low';
  }

  getRiskColor(): string {
    const level = this.getRiskLevel();
    const colors: Record<string, string> = {
      critical: '#ef4444',
      high: '#f97316',
      medium: '#eab308',
      low: '#22c55e',
      unknown: '#64748b'
    };
    return colors[level];
  }

  getApprovalIcon(): string {
    if (!this.report) return 'help';
    switch (this.report.decision.approval) {
      case 'approved': return 'check_circle';
      case 'approved-with-conditions': return 'verified';
      case 'rejected': return 'cancel';
      case 'pending-review': return 'pending';
      default: return 'help';
    }
  }

  getApprovalClass(): string {
    if (!this.report) return '';
    return `approval-${this.report.decision.approval}`;
  }

  getApprovalText(): string {
    if (!this.report) return 'Unknown';
    switch (this.report.decision.approval) {
      case 'approved': return 'Approved';
      case 'approved-with-conditions': return 'Approved with Conditions';
      case 'rejected': return 'Rejected';
      case 'pending-review': return 'Pending Review';
      default: return 'Unknown';
    }
  }

  getSeverityClass(severity: string): string {
    return `severity-${severity}`;
  }

  getSeverityIcon(severity: string): string {
    const icons: Record<string, string> = {
      critical: 'dangerous',
      high: 'error',
      medium: 'warning',
      low: 'info'
    };
    return icons[severity] || 'info';
  }

  getAgentDefinition(agentId: AgentId) {
    return AGENT_DEFINITIONS[agentId];
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  }

  formatPercentage(value: number): string {
    return `${value.toFixed(1)}%`;
  }

  getCVSSClass(score: number): string {
    if (score >= 9) return 'cvss-critical';
    if (score >= 7) return 'cvss-high';
    if (score >= 4) return 'cvss-medium';
    return 'cvss-low';
  }

  getImpactClass(impact: string): string {
    return `impact-${impact.toLowerCase()}`;
  }

  getPriorityClass(priority: string): string {
    return `priority-${priority.toLowerCase()}`;
  }

  startNewAnalysis(): void {
    this.router.navigate(['/scenario3-r']);
  }

  exportReport(format: 'pdf' | 'json' | 'excel'): void {
    const reportTitle = this.changeRequest?.title || 'AI-Analysis-Report';
    const sanitizedTitle = reportTitle.replace(/[^a-zA-Z0-9]/g, '-');
    const timestamp = new Date().toISOString().split('T')[0];

    let fileName: string;
    let content: string;
    let mimeType: string;

    switch (format) {
      case 'pdf':
        fileName = `${sanitizedTitle}_${timestamp}.pdf`;
        // Create a simple fake PDF content (text-based representation)
        content = this.generateFakePdfContent();
        mimeType = 'application/pdf';
        break;
      case 'excel':
        fileName = `${sanitizedTitle}_${timestamp}.xlsx`;
        // Create a simple CSV content that can be opened in Excel
        content = this.generateExcelContent();
        mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        break;
      case 'json':
        fileName = `${sanitizedTitle}_${timestamp}.json`;
        content = JSON.stringify(this.report, null, 2);
        mimeType = 'application/json';
        break;
      default:
        return;
    }

    this.downloadFile(content, fileName, mimeType);
  }

  private generateFakePdfContent(): string {
    const report = this.report;
    if (!report) return '';

    return `
AI CHANGE IMPACT ANALYSIS REPORT
================================

Generated: ${new Date().toLocaleString()}
Change Request: ${this.changeRequest?.title || 'N/A'}
Target Device: ${this.changeRequest?.targetDeviceName || 'N/A'}

EXECUTIVE SUMMARY
-----------------
Overall Risk Score: ${report.executiveSummary.overallRiskScore}/100
Decision: ${this.getApprovalText()}
Confidence: ${report.decision.confidence}%

Key Findings:
${report.executiveSummary.keyFindings.map(f => `  - ${f}`).join('\n')}

TECHNICAL ANALYSIS
------------------
Dependencies Affected: ${report.technicalAnalysis.dependencies.length}
Vulnerabilities Found: ${report.technicalAnalysis.vulnerabilities.length}
Compliance Issues: ${report.technicalAnalysis.complianceViolations.length}

BUSINESS IMPACT
---------------
Estimated Cost: ${this.formatCurrency(report.businessImpact.estimatedCost)}
ROI: ${report.businessImpact.roi}%
Payback Period: ${report.businessImpact.paybackPeriod}

RECOMMENDATIONS
---------------
${report.executiveSummary.recommendations.map(r => `  [${r.priority.toUpperCase()}] ${r.text}`).join('\n')}

---
Report generated by AI Change Impact Analyzer
Powered by 11 specialized AI agents
    `;
  }

  private generateExcelContent(): string {
    const report = this.report;
    if (!report) return '';

    // Generate CSV format which Excel can open
    let csv = 'AI Change Impact Analysis Report\n\n';

    csv += 'SUMMARY\n';
    csv += 'Field,Value\n';
    csv += `Change Request,${this.changeRequest?.title || 'N/A'}\n`;
    csv += `Target Device,${this.changeRequest?.targetDeviceName || 'N/A'}\n`;
    csv += `Risk Score,${report.executiveSummary.overallRiskScore}\n`;
    csv += `Decision,${this.getApprovalText()}\n`;
    csv += `Confidence,${report.decision.confidence}%\n`;
    csv += `Estimated Cost,${this.formatCurrency(report.businessImpact.estimatedCost)}\n`;
    csv += `ROI,${report.businessImpact.roi}%\n`;
    csv += '\n';

    csv += 'DEPENDENCIES\n';
    csv += 'Device Name,Type,Connection,Protocol,Impact Level\n';
    report.technicalAnalysis.dependencies.forEach(dep => {
      csv += `${dep.deviceName},${dep.type},${dep.connectionType},${dep.protocol},${dep.impactLevel}\n`;
    });
    csv += '\n';

    csv += 'VULNERABILITIES\n';
    csv += 'CVE ID,Description,CVSS Score,Affected Component\n';
    report.technicalAnalysis.vulnerabilities.forEach(vuln => {
      csv += `${vuln.cveId},"${vuln.description}",${vuln.cvssScore},${vuln.affectedComponent}\n`;
    });
    csv += '\n';

    csv += 'RECOMMENDATIONS\n';
    csv += 'Priority,Category,Recommendation\n';
    report.executiveSummary.recommendations.forEach(rec => {
      csv += `${rec.priority},${rec.category},"${rec.text}"\n`;
    });

    return csv;
  }

  private downloadFile(content: string, fileName: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  printReport(): void {
    window.print();
  }

  formatTokens(tokens: number): string {
    if (tokens >= 1000000) {
      return (tokens / 1000000).toFixed(1) + 'M';
    }
    if (tokens >= 1000) {
      return (tokens / 1000).toFixed(1) + 'K';
    }
    return tokens.toString();
  }

  // Operational Results Helper Methods
  getCPUChange(): number {
    if (!this.report) return 0;
    const riskScore = this.report.executiveSummary.overallRiskScore;
    return Math.round(riskScore / 10);
  }

  getMemoryChange(): number {
    if (!this.report) return 0;
    const riskScore = this.report.executiveSummary.overallRiskScore;
    return Math.round(riskScore * 2);
  }

  getResponseTimeImpact(): string {
    if (!this.report) return 'No impact';
    const riskScore = this.report.executiveSummary.overallRiskScore;
    if (riskScore > 70) return '-5% to -10%';
    if (riskScore > 40) return '-2% to -5%';
    return '+2% to +5% improvement';
  }

  getSystemAvailability(): string {
    if (!this.report) return '99.9%';
    const riskScore = this.report.executiveSummary.overallRiskScore;
    if (riskScore > 70) return '99.5%';
    if (riskScore > 40) return '99.8%';
    return '99.95%';
  }

  getQualityImpact(): string {
    if (!this.report) return 'Neutral';
    const riskScore = this.report.executiveSummary.overallRiskScore;
    if (riskScore > 70) return 'Potential degradation';
    if (riskScore > 40) return 'Minimal impact';
    return 'Improvement expected';
  }

  getDefectRateChange(): string {
    if (!this.report) return 'No change';
    const riskScore = this.report.executiveSummary.overallRiskScore;
    if (riskScore > 70) return '+5% to +8%';
    if (riskScore > 40) return '+1% to +3%';
    return '-2% to -5%';
  }

  getAuditTrailImpact(): string {
    if (!this.report) return 'Maintained';
    if (this.report.technicalAnalysis.complianceViolations.length > 0) {
      return 'Requires review';
    }
    return 'Fully maintained';
  }

  getEnergyImpact(): string {
    if (!this.report) return 'No change';
    const riskScore = this.report.executiveSummary.overallRiskScore;
    if (riskScore > 70) return '+3% to +5%';
    if (riskScore > 40) return '+1% to +2%';
    return '-2% to -4% reduction';
  }

  getMaterialWasteImpact(): string {
    if (!this.report) return 'No change';
    const riskScore = this.report.executiveSummary.overallRiskScore;
    if (riskScore > 70) return '+4% to +6%';
    if (riskScore > 40) return '+1% to +3%';
    return '-3% to -5% reduction';
  }

  getLaborEfficiency(): string {
    if (!this.report) return 'No change';
    const riskScore = this.report.executiveSummary.overallRiskScore;
    if (riskScore > 70) return '-5% to -8%';
    if (riskScore > 40) return '-2% to -4%';
    return '+3% to +6%';
  }

  getMaintenanceImpact(): string {
    if (!this.report) return 'No change';
    const riskScore = this.report.executiveSummary.overallRiskScore;
    if (riskScore > 70) return 'More frequent';
    if (riskScore > 40) return 'Slight increase';
    return 'Less frequent';
  }

  getSecurityLevel(): string {
    if (!this.report) return 'Low';
    const vulnCount = this.report.technicalAnalysis.vulnerabilities.length;
    const criticalVulns = this.report.technicalAnalysis.vulnerabilities.filter(v => {
      const vuln = v as any;
      return vuln.severity === 'critical' || vuln.impact === 'critical';
    }).length;

    if (criticalVulns > 0) return 'Critical';
    if (vulnCount > 3) return 'High';
    if (vulnCount > 0) return 'Medium';
    return 'Low';
  }

  getSafetySystemImpact(): string {
    if (!this.report) return 'No impact';
    const riskScore = this.report.executiveSummary.overallRiskScore;
    if (riskScore > 70) return 'Requires validation';
    if (riskScore > 40) return 'Minor changes';
    return 'No impact';
  }

  getIncidentProbability(): string {
    if (!this.report) return 'Low';
    const riskScore = this.report.executiveSummary.overallRiskScore;
    if (riskScore > 70) return '15-25%';
    if (riskScore > 40) return '5-15%';
    return '<5%';
  }

  getRiskReduction(): string {
    if (!this.report) return 'N/A';
    const riskScore = this.report.executiveSummary.overallRiskScore;
    if (riskScore < 40) return '35-45%';
    if (riskScore < 60) return '20-30%';
    return '10-20%';
  }

  getPerformanceVerdict(): string {
    if (!this.report) return 'neutral';
    const throughput = this.getThroughputImpact();
    if (throughput.includes('+')) return 'positive';
    if (throughput.includes('-')) return 'negative';
    return 'neutral';
  }

  getAffectedProductionLines(): string {
    if (!this.report) return '2-3';
    const opImpact = this.report.businessImpact.operationalImpact as any;
    return opImpact.affectedProductionLines || '2-3';
  }

  getThroughputImpact(): string {
    if (!this.report) return 'No change';
    const opImpact = this.report.businessImpact.operationalImpact as any;
    if (opImpact.throughputImpact) return opImpact.throughputImpact;

    const riskScore = this.report.executiveSummary.overallRiskScore;
    if (riskScore > 70) return '-5% to -8%';
    if (riskScore > 40) return '-2% to -5%';
    return '+3% to +5%';
  }

  getRecoveryTime(): string {
    if (!this.report) return '2-4 hours';
    const opImpact = this.report.businessImpact.operationalImpact as any;
    return opImpact.recoveryTime || '2-4 hours';
  }

  getAnnualSavings(): string {
    if (!this.report) return '$0';
    const businessImpact = this.report.businessImpact as any;
    if (businessImpact.annualSavings) {
      return this.formatCurrency(businessImpact.annualSavings);
    }

    // Calculate based on ROI and estimated cost
    const estimatedCost = this.report.businessImpact.estimatedCost;
    const roi = this.report.businessImpact.roi;
    const annualSavings = (estimatedCost * roi) / 100;
    return this.formatCurrency(annualSavings);
  }

  getChangeTypeIcon(changeType: string): string {
    const icons: Record<string, string> = {
      firmware_update: 'system_update',
      configuration_change: 'settings',
      security_patch: 'security',
      software_update: 'cloud_download',
      hardware_replacement: 'memory'
    };
    return icons[changeType] || 'settings';
  }

  getVulnerabilitySeverityCount(severity: string): number {
    if (!this.report) return 0;
    return this.report.technicalAnalysis.vulnerabilities.filter(v => {
      if (severity === 'critical') return v.cvssScore >= 9;
      if (severity === 'high') return v.cvssScore >= 7 && v.cvssScore < 9;
      if (severity === 'medium') return v.cvssScore >= 4 && v.cvssScore < 7;
      return v.cvssScore < 4;
    }).length;
  }

  getMaxCVSS(): number {
    if (!this.report || this.report.technicalAnalysis.vulnerabilities.length === 0) return 0;
    return Math.max(...this.report.technicalAnalysis.vulnerabilities.map(v => v.cvssScore));
  }
}
