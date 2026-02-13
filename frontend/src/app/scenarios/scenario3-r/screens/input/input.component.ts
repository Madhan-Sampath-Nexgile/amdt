import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ChangeRequestInput, MockDevice, MockVulnerability } from '../../models/agentic.models';
import { AgenticMockDataServiceR3 } from '../../services/agentic-mock-data.service';
import { AgenticOrchestrationServiceR3 } from '../../services/agentic-orchestration.service';
import { BackendApiService } from '../../../../core/services/backend-api.service';

@Component({
  selector: 'app-scenario3-input-r3',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './input.component.html',
  styleUrls: ['./input.component.scss']
})
export class InputComponentR3 implements OnInit {
  changeForm!: FormGroup;
  devices: MockDevice[] = [];
  selectedDevice: MockDevice | null = null;
  selectedDeviceVulnerabilities: MockVulnerability[] = [];
  connectedDevices: MockDevice[] = [];
  isSubmitting = false;
  showDemoDataModal = false;
  selectedOutcomeFilter: string = 'all';

  // Analysis scope estimation
  analysisScope = {
    estimatedDevices: 0,
    estimatedDuration: '0 min',
    complianceStandards: ['IEC 62443', 'NIST CSF', 'FDA 21 CFR Part 11'],
    riskLevel: 'low' as 'low' | 'medium' | 'high' | 'critical'
  };

  // Quick select scenarios - Green Theme
  quickScenarios = [
    {
      id: 'firmware-update',
      title: 'Critical Firmware Update',
      description: 'Update PLC firmware to patch critical vulnerability CVE-2024-38876',
      icon: 'system_update',
      color: '#ef4444',
      preset: {
        title: 'PLC-001 Firmware Security Update',
        description: 'Update Siemens S7-1500 firmware from version 2.9.2 to 2.9.4 to address critical buffer overflow vulnerability (CVE-2024-38876, CVSS 9.8)',
        targetDeviceId: 'PLC-001',
        changeType: 'firmware_update',
        currentVersion: '2.9.2',
        targetVersion: '2.9.4',
        priority: 'critical',
        businessJustification: 'Critical security vulnerability with active exploits in the wild. Patching required to maintain security compliance.',
        preferredWindow: 'next_maintenance'
      }
    },
    {
      id: 'config-change',
      title: 'Configuration Update',
      description: 'Modify SCADA polling intervals for improved performance',
      icon: 'settings',
      color: '#10b981',
      preset: {
        title: 'SCADA Polling Optimization',
        description: 'Adjust SCADA-001 polling intervals from 1000ms to 500ms for improved real-time monitoring responsiveness',
        targetDeviceId: 'SCADA-001',
        changeType: 'configuration_change',
        priority: 'medium',
        businessJustification: 'Operations team requested faster data refresh for critical production monitoring dashboards.',
        preferredWindow: 'scheduled'
      }
    },
    {
      id: 'security-patch',
      title: 'Security Patch',
      description: 'Apply network switch security hardening configuration',
      icon: 'security',
      color: '#059669',
      preset: {
        title: 'Network Switch Security Hardening',
        description: 'Apply security configuration updates to GW-001 including disabling unused ports, enabling port security, and configuring VLAN isolation',
        targetDeviceId: 'GW-001',
        changeType: 'security_patch',
        priority: 'high',
        businessJustification: 'Security audit finding requires network hardening to meet IEC 62443 compliance requirements.',
        preferredWindow: 'next_maintenance'
      }
    }
  ];

  changeTypes = [
    { value: 'firmware_update', label: 'Firmware Update', icon: 'system_update' },
    { value: 'configuration_change', label: 'Configuration Change', icon: 'settings' },
    { value: 'security_patch', label: 'Security Patch', icon: 'security' },
    { value: 'software_update', label: 'Software Update', icon: 'cloud_download' },
    { value: 'hardware_replacement', label: 'Hardware Replacement', icon: 'memory' }
  ];

  priorities = [
    { value: 'critical', label: 'Critical', color: '#dc2626', description: 'Immediate action required' },
    { value: 'high', label: 'High', color: '#f59e0b', description: 'Address within 7 days' },
    { value: 'medium', label: 'Medium', color: '#10b981', description: 'Address within 30 days' },
    { value: 'low', label: 'Low', color: '#64748b', description: 'Schedule at convenience' }
  ];

  maintenanceWindows = [
    { value: 'immediate', label: 'Immediate', description: 'Deploy as soon as approved' },
    { value: 'next_maintenance', label: 'Next Maintenance Window', description: 'Deploy during next scheduled window' },
    { value: 'scheduled', label: 'Schedule Specific Date', description: 'Choose a specific deployment date' }
  ];

  // Demo Data Scenarios
  demoScenarios = [
    // APPROVED scenarios (5 scenarios)
    {
      id: 'approved-critical-1',
      name: 'Critical Security Patch - Approved',
      description: 'Emergency security update with immediate approval and successful deployment',
      outcome: 'approved',
      deviceType: 'PLC',
      changeTypeLabel: 'Security Patch',
      priorityLabel: 'Critical',
      data: {
        title: 'Critical Security Patch for PLC-LINE-03',
        description: 'Emergency security patch to address critical vulnerability CVE-2024-39877 discovered in production PLC firmware. This patch prevents potential remote code execution exploit.',
        requestedBy: 'Sarah Chen',
        department: 'Security Operations',
        targetDeviceId: 'PLC-001',
        changeType: 'security_patch',
        currentVersion: '3.2.1',
        targetVersion: '3.2.5',
        changeDetails: 'Apply security patches including authentication hardening, buffer overflow fixes, and secure communication updates',
        preferredWindow: 'immediate',
        priority: 'critical',
        businessJustification: 'Critical security vulnerability with active exploits detected. Immediate patching required to prevent potential production disruption and data breach.'
      }
    },
    {
      id: 'approved-low-risk-2',
      name: 'Parameter Tuning - Approved',
      description: 'Low-risk parameter adjustment approved with minimal impact',
      outcome: 'approved',
      deviceType: 'PLC',
      changeTypeLabel: 'Configuration Change',
      priorityLabel: 'Low',
      data: {
        title: 'PLC Motor Speed Parameter Optimization',
        description: 'Adjust motor speed control parameters on PLC-LINE-05 to optimize production throughput',
        requestedBy: 'David Kim',
        department: 'Process Engineering',
        targetDeviceId: 'PLC-005',
        changeType: 'configuration_change',
        currentVersion: '',
        targetVersion: '',
        changeDetails: 'Increase maximum motor speed from 1800 RPM to 2000 RPM, adjust acceleration curve for smoother ramp-up',
        preferredWindow: 'next_maintenance',
        priority: 'low',
        businessJustification: 'Process optimization study shows 8% throughput improvement with adjusted parameters. Equipment vendor confirmed safe operating range.'
      }
    },
    {
      id: 'approved-firmware-3',
      name: 'Routine Firmware Update - Approved',
      description: 'Scheduled firmware update for improved stability and performance',
      outcome: 'approved',
      deviceType: 'Gateway',
      changeTypeLabel: 'Firmware Update',
      priorityLabel: 'Medium',
      data: {
        title: 'Gateway GW-002 Firmware Update',
        description: 'Update gateway firmware to latest stable version with bug fixes and performance improvements',
        requestedBy: 'Marcus Williams',
        department: 'Network Operations',
        targetDeviceId: 'GW-001',
        changeType: 'firmware_update',
        currentVersion: '2.5.1',
        targetVersion: '2.6.0',
        changeDetails: 'Firmware update includes memory leak fixes, improved routing table performance, and enhanced logging capabilities',
        preferredWindow: 'next_maintenance',
        priority: 'medium',
        businessJustification: 'Vendor-recommended update to address known stability issues. No breaking changes expected.'
      }
    },
    {
      id: 'approved-config-4',
      name: 'HMI Display Settings - Approved',
      description: 'User interface improvements approved for better operator experience',
      outcome: 'approved',
      deviceType: 'HMI',
      changeTypeLabel: 'Configuration Change',
      priorityLabel: 'Low',
      data: {
        title: 'HMI Display Configuration Update',
        description: 'Adjust HMI display settings to improve visibility and reduce eye strain for operators',
        requestedBy: 'Lisa Anderson',
        department: 'Manufacturing Operations',
        targetDeviceId: 'HMI-OP-07',
        changeType: 'configuration_change',
        currentVersion: '',
        targetVersion: '',
        changeDetails: 'Increase font sizes, adjust contrast ratios, enable dark mode for night shifts, update color schemes for better accessibility',
        preferredWindow: 'scheduled',
        priority: 'low',
        businessJustification: 'Ergonomic assessment recommended these changes to reduce operator fatigue and improve safety.'
      }
    },
    {
      id: 'approved-software-5',
      name: 'SCADA Reporting Module - Approved',
      description: 'New reporting features approved to enhance data analytics capabilities',
      outcome: 'approved',
      deviceType: 'SCADA',
      changeTypeLabel: 'Software Update',
      priorityLabel: 'High',
      data: {
        title: 'SCADA Advanced Reporting Module Installation',
        description: 'Install new reporting module to enable advanced analytics and custom report generation',
        requestedBy: 'Tom Harris',
        department: 'Process Engineering',
        targetDeviceId: 'SCADA-001',
        changeType: 'software_update',
        currentVersion: '5.3.2',
        targetVersion: '5.4.0',
        changeDetails: 'Add reporting module with custom dashboards, trend analysis, predictive maintenance alerts, and automated report scheduling',
        preferredWindow: 'next_maintenance',
        priority: 'high',
        businessJustification: 'Management requested enhanced reporting capabilities for better decision-making and compliance documentation.'
      }
    },

    // REJECTED scenarios (5 scenarios)
    {
      id: 'rejected-high-risk-1',
      name: 'Firmware Upgrade - Rejected',
      description: 'Major firmware upgrade rejected due to high risk and insufficient testing',
      outcome: 'rejected',
      deviceType: 'SCADA',
      changeTypeLabel: 'Firmware Update',
      priorityLabel: 'High',
      data: {
        title: 'SCADA System Major Firmware Upgrade',
        description: 'Upgrade SCADA-001 firmware from version 5.3 to 6.0 with new features and performance improvements',
        requestedBy: 'Michael Rodriguez',
        department: 'IT Infrastructure',
        targetDeviceId: 'SCADA-001',
        changeType: 'firmware_update',
        currentVersion: '5.3.2',
        targetVersion: '6.0.1',
        changeDetails: 'Major version upgrade including new dashboard features, enhanced reporting, and improved data visualization',
        preferredWindow: 'next_maintenance',
        priority: 'high',
        businessJustification: 'Vendor recommends upgrade for enhanced features and long-term support. Current version approaching end-of-life.'
      }
    },
    {
      id: 'rejected-compliance-2',
      name: 'Database Schema Change - Rejected',
      description: 'Database modification rejected due to GxP validation requirements',
      outcome: 'rejected',
      deviceType: 'Server',
      changeTypeLabel: 'Configuration Change',
      priorityLabel: 'High',
      data: {
        title: 'Production Database Schema Modification',
        description: 'Add new data fields to production database for enhanced quality tracking',
        requestedBy: 'Rachel Johnson',
        department: 'Quality Assurance',
        targetDeviceId: 'DB-PROD-01',
        changeType: 'configuration_change',
        currentVersion: 'Schema v3.2',
        targetVersion: 'Schema v3.3',
        changeDetails: 'Add fields: batch_temperature_variance, quality_check_duration, operator_verification_timestamp',
        preferredWindow: 'scheduled',
        priority: 'high',
        businessJustification: 'Enhanced quality tracking requested by FDA auditors. Will improve batch record completeness and audit trail.'
      }
    },
    {
      id: 'rejected-untested-3',
      name: 'Beta Software Deployment - Rejected',
      description: 'Beta software rejected due to lack of production readiness and testing',
      outcome: 'rejected',
      deviceType: 'PLC',
      changeTypeLabel: 'Software Update',
      priorityLabel: 'Medium',
      data: {
        title: 'PLC Control Software Beta Version',
        description: 'Deploy beta version of PLC control software with experimental features',
        requestedBy: 'Kevin Zhang',
        department: 'R&D',
        targetDeviceId: 'PLC-001',
        changeType: 'software_update',
        currentVersion: '3.2.5',
        targetVersion: '4.0.0-beta',
        changeDetails: 'Install beta software with new AI-based optimization algorithms, predictive control features, and experimental interfaces',
        preferredWindow: 'scheduled',
        priority: 'medium',
        businessJustification: 'R&D wants to test new AI features in production environment to gather real-world performance data.'
      }
    },
    {
      id: 'rejected-incompatible-4',
      name: 'Protocol Migration - Rejected',
      description: 'Network protocol change rejected due to compatibility concerns',
      outcome: 'rejected',
      deviceType: 'Gateway',
      changeTypeLabel: 'Configuration Change',
      priorityLabel: 'Critical',
      data: {
        title: 'Modbus to OPC UA Protocol Migration',
        description: 'Migrate communication protocol from Modbus TCP to OPC UA for enhanced capabilities',
        requestedBy: 'Patricia Lee',
        department: 'Automation Engineering',
        targetDeviceId: 'GW-001',
        changeType: 'configuration_change',
        currentVersion: 'Modbus TCP',
        targetVersion: 'OPC UA',
        changeDetails: 'Switch primary communication protocol to OPC UA, configure security policies, update device mappings',
        preferredWindow: 'immediate',
        priority: 'critical',
        businessJustification: 'OPC UA provides better security and interoperability for future Industry 4.0 initiatives.'
      }
    },
    {
      id: 'rejected-downtime-5',
      name: 'Hardware Replacement - Rejected',
      description: 'Hardware upgrade rejected due to excessive downtime requirements',
      outcome: 'rejected',
      deviceType: 'HMI',
      changeTypeLabel: 'Hardware Replacement',
      priorityLabel: 'Medium',
      data: {
        title: 'HMI Panel Hardware Upgrade',
        description: 'Replace existing HMI panels with newer models featuring larger displays and faster processors',
        requestedBy: 'James Martinez',
        department: 'Facilities',
        targetDeviceId: 'HMI-OP-07',
        changeType: 'hardware_replacement',
        currentVersion: 'Model HMI-2019',
        targetVersion: 'Model HMI-2024',
        changeDetails: 'Replace 5 HMI panels with latest generation hardware, migrate configurations, train operators on new interface',
        preferredWindow: 'scheduled',
        priority: 'medium',
        businessJustification: 'Current HMI panels are aging and replacement parts are becoming scarce. Upgrade would improve reliability.'
      }
    },

    // MIXED scenarios (5 scenarios)
    {
      id: 'mixed-medium-risk-1',
      name: 'Configuration Change - Mixed Outcome',
      description: 'Network configuration update with mixed results requiring additional validation',
      outcome: 'mixed',
      deviceType: 'Gateway',
      changeTypeLabel: 'Configuration Change',
      priorityLabel: 'Medium',
      data: {
        title: 'Network Gateway VLAN Configuration Update',
        description: 'Reconfigure VLAN settings on GW-001 to improve network segmentation and reduce broadcast traffic',
        requestedBy: 'Alex Thompson',
        department: 'Network Engineering',
        targetDeviceId: 'GW-001',
        changeType: 'configuration_change',
        currentVersion: '',
        targetVersion: '',
        changeDetails: 'Update VLAN configuration: Add VLAN 100 for production, VLAN 200 for quality control, enable inter-VLAN routing with ACLs',
        preferredWindow: 'scheduled',
        priority: 'medium',
        businessJustification: 'Improve network security through better segmentation. Reduce broadcast storms affecting production monitoring systems.'
      }
    },
    {
      id: 'mixed-partial-success-2',
      name: 'Multi-Device Update - Mixed Results',
      description: 'Batch firmware update with partial success requiring case-by-case review',
      outcome: 'mixed',
      deviceType: 'PLC',
      changeTypeLabel: 'Firmware Update',
      priorityLabel: 'High',
      data: {
        title: 'Batch PLC Firmware Update - Production Line',
        description: 'Update firmware across all PLCs on production line to address security vulnerabilities',
        requestedBy: 'Sandra Cooper',
        department: 'Security Operations',
        targetDeviceId: 'PLC-001',
        changeType: 'firmware_update',
        currentVersion: '2.9.2',
        targetVersion: '2.9.4',
        changeDetails: 'Apply security patch across 12 PLCs, update communication certificates, verify operational status',
        preferredWindow: 'next_maintenance',
        priority: 'high',
        businessJustification: 'Security audit identified vulnerabilities requiring immediate remediation across all production PLCs.'
      }
    },
    {
      id: 'mixed-dependencies-3',
      name: 'System Integration Update - Mixed',
      description: 'Integration changes with dependency issues needing resolution',
      outcome: 'mixed',
      deviceType: 'SCADA',
      changeTypeLabel: 'Configuration Change',
      priorityLabel: 'Medium',
      data: {
        title: 'SCADA ERP Integration Configuration',
        description: 'Update SCADA integration points with new ERP system interfaces',
        requestedBy: 'Chris Taylor',
        department: 'IT Systems',
        targetDeviceId: 'SCADA-001',
        changeType: 'configuration_change',
        currentVersion: 'ERP v2.1 Interface',
        targetVersion: 'ERP v3.0 Interface',
        changeDetails: 'Configure new API endpoints, update data mapping, implement new authentication mechanism, test data synchronization',
        preferredWindow: 'scheduled',
        priority: 'medium',
        businessJustification: 'ERP system upgrade requires SCADA integration updates for continued data exchange and business intelligence.'
      }
    },
    {
      id: 'mixed-performance-4',
      name: 'Performance Optimization - Mixed',
      description: 'Performance tuning with inconsistent results across devices',
      outcome: 'mixed',
      deviceType: 'HMI',
      changeTypeLabel: 'Configuration Change',
      priorityLabel: 'Low',
      data: {
        title: 'HMI Response Time Optimization',
        description: 'Optimize HMI settings to improve response times and reduce latency',
        requestedBy: 'Daniel Kim',
        department: 'Operations',
        targetDeviceId: 'HMI-OP-07',
        changeType: 'configuration_change',
        currentVersion: '',
        targetVersion: '',
        changeDetails: 'Adjust polling intervals, optimize graphics rendering, reduce logging verbosity, tune network buffer sizes',
        preferredWindow: 'next_maintenance',
        priority: 'low',
        businessJustification: 'Operators reported occasional lag during high-activity periods. Optimization would improve user experience.'
      }
    },
    {
      id: 'mixed-compatibility-5',
      name: 'Driver Update - Mixed Compatibility',
      description: 'Device driver update with compatibility concerns on some systems',
      outcome: 'mixed',
      deviceType: 'Gateway',
      changeTypeLabel: 'Software Update',
      priorityLabel: 'Medium',
      data: {
        title: 'Gateway Communication Driver Update',
        description: 'Update communication drivers for improved protocol support and bug fixes',
        requestedBy: 'Nina Patel',
        department: 'Network Engineering',
        targetDeviceId: 'GW-001',
        changeType: 'software_update',
        currentVersion: 'Driver v1.8.3',
        targetVersion: 'Driver v2.0.1',
        changeDetails: 'Install new driver package with enhanced Modbus support, updated Ethernet/IP stack, improved error handling',
        preferredWindow: 'next_maintenance',
        priority: 'medium',
        businessJustification: 'Current drivers have known bugs affecting reliability. Update recommended by vendor for better stability.'
      }
    },

    // PENDING scenarios (5 scenarios)
    {
      id: 'pending-human-review-1',
      name: 'HMI Software Update - Human Review Required',
      description: 'HMI update requiring human intervention due to compliance validation concerns',
      outcome: 'pending',
      deviceType: 'HMI',
      changeTypeLabel: 'Software Update',
      priorityLabel: 'Medium',
      data: {
        title: 'HMI Interface Software Update',
        description: 'Update HMI-OP-07 software to version 4.5 with improved operator interface and enhanced alarm management',
        requestedBy: 'Jennifer Park',
        department: 'Operations',
        targetDeviceId: 'HMI-OP-07',
        changeType: 'software_update',
        currentVersion: '4.2.1',
        targetVersion: '4.5.0',
        changeDetails: 'Update includes new alarm prioritization system, improved touch interface responsiveness, and batch recipe visualization enhancements',
        preferredWindow: 'next_maintenance',
        priority: 'medium',
        businessJustification: 'Operators requested improved interface for faster response to production issues. New alarm system will reduce alarm fatigue.'
      }
    },
    {
      id: 'pending-validation-2',
      name: 'GxP System Change - Pending Validation',
      description: 'Change to validated system requiring quality review and revalidation',
      outcome: 'pending',
      deviceType: 'PLC',
      changeTypeLabel: 'Configuration Change',
      priorityLabel: 'High',
      data: {
        title: 'PLC Recipe Parameter Update - GxP System',
        description: 'Update production recipe parameters in GxP-validated PLC control system',
        requestedBy: 'Dr. Amy Foster',
        department: 'Quality Assurance',
        targetDeviceId: 'PLC-001',
        changeType: 'configuration_change',
        currentVersion: 'Recipe v2.3',
        targetVersion: 'Recipe v2.4',
        changeDetails: 'Update temperature setpoints, mixing durations, and quality check parameters according to new product specifications',
        preferredWindow: 'scheduled',
        priority: 'high',
        businessJustification: 'Product formulation changes require updated control parameters. Must maintain GxP validation status.'
      }
    },
    {
      id: 'pending-approval-3',
      name: 'Network Expansion - Pending Management Approval',
      description: 'Infrastructure expansion awaiting budget and management approval',
      outcome: 'pending',
      deviceType: 'Gateway',
      changeTypeLabel: 'Hardware Replacement',
      priorityLabel: 'Medium',
      data: {
        title: 'Production Network Expansion - New Gateway',
        description: 'Add new gateway to support expanded production capacity and new equipment',
        requestedBy: 'Robert Chen',
        department: 'Infrastructure Planning',
        targetDeviceId: 'GW-001',
        changeType: 'hardware_replacement',
        currentVersion: 'Single Gateway',
        targetVersion: 'Redundant Gateway Pair',
        changeDetails: 'Install second gateway for redundancy, configure failover, extend network coverage to new production area',
        preferredWindow: 'scheduled',
        priority: 'medium',
        businessJustification: 'Expansion project requires additional network capacity. Redundant gateway improves reliability and supports growth.'
      }
    },
    {
      id: 'pending-testing-4',
      name: 'Security Hardening - Pending Testing',
      description: 'Security configuration changes pending comprehensive testing',
      outcome: 'pending',
      deviceType: 'SCADA',
      changeTypeLabel: 'Security Patch',
      priorityLabel: 'Critical',
      data: {
        title: 'SCADA Security Hardening Implementation',
        description: 'Implement comprehensive security hardening measures across SCADA infrastructure',
        requestedBy: 'Maria Gonzalez',
        department: 'Cybersecurity',
        targetDeviceId: 'SCADA-001',
        changeType: 'security_patch',
        currentVersion: 'Security Profile v1.0',
        targetVersion: 'Security Profile v2.0',
        changeDetails: 'Enable encryption, implement role-based access control, deploy intrusion detection, configure security logging',
        preferredWindow: 'next_maintenance',
        priority: 'critical',
        businessJustification: 'Security assessment identified gaps in current configuration. Hardening required to meet IEC 62443 Level 2 compliance.'
      }
    },
    {
      id: 'pending-coordination-5',
      name: 'Multi-System Update - Pending Coordination',
      description: 'Complex change requiring coordination across multiple departments',
      outcome: 'pending',
      deviceType: 'PLC',
      changeTypeLabel: 'Firmware Update',
      priorityLabel: 'High',
      data: {
        title: 'Coordinated PLC and SCADA Firmware Update',
        description: 'Synchronized firmware updates across PLC and SCADA systems to maintain compatibility',
        requestedBy: 'Steven Brooks',
        department: 'Engineering',
        targetDeviceId: 'PLC-001',
        changeType: 'firmware_update',
        currentVersion: 'PLC v3.2.5 / SCADA v5.3.2',
        targetVersion: 'PLC v3.3.0 / SCADA v5.4.0',
        changeDetails: 'Update PLC firmware and SCADA server in coordinated manner, verify communication compatibility, test all control sequences',
        preferredWindow: 'scheduled',
        priority: 'high',
        businessJustification: 'Vendor-recommended coordinated update to maintain system compatibility and enable new features.'
      }
    }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private mockData: AgenticMockDataServiceR3,
    private orchestration: AgenticOrchestrationServiceR3,
    private backendApi: BackendApiService
  ) {}

  ngOnInit(): void {
    this.devices = this.mockData.devices;
    this.initForm();
  }

  initForm(): void {
    this.changeForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(10)]],
      description: ['', [Validators.required, Validators.minLength(20)]],
      requestedBy: ['John Smith', Validators.required],
      department: ['Engineering', Validators.required],
      targetDeviceId: ['', Validators.required],
      changeType: ['', Validators.required],
      currentVersion: [''],
      targetVersion: [''],
      changeDetails: [''],
      preferredWindow: ['next_maintenance', Validators.required],
      scheduledDate: [null],
      priority: ['medium', Validators.required],
      businessJustification: ['', [Validators.required, Validators.minLength(20)]]
    });

    // Watch for device selection changes
    this.changeForm.get('targetDeviceId')?.valueChanges.subscribe(deviceId => {
      this.selectedDevice = this.devices.find(d => d.id === deviceId) || null;
      if (this.selectedDevice) {
        this.changeForm.patchValue({
          currentVersion: this.selectedDevice.firmwareVersion
        });
        this.updateDeviceAnalysis();
      }
    });

    // Watch for priority changes to update risk level
    this.changeForm.get('priority')?.valueChanges.subscribe(() => {
      this.updateAnalysisScope();
    });
  }

  private updateDeviceAnalysis(): void {
    if (!this.selectedDevice) return;

    // Get vulnerabilities for selected device
    this.selectedDeviceVulnerabilities = this.mockData.getVulnerabilitiesForDevice(this.selectedDevice);

    // Get connected devices (simulated network topology)
    this.connectedDevices = this.getConnectedDevicesForDevice(this.selectedDevice);

    // Update analysis scope
    this.updateAnalysisScope();
  }

  private getConnectedDevicesForDevice(device: MockDevice): MockDevice[] {
    // Simulate network connections based on zone and protocols
    return this.devices.filter(d => {
      if (d.id === device.id) return false;
      // Same zone devices are considered connected
      if (d.zone === device.zone) return true;
      // SCADA is connected to all PLCs
      if (d.type === 'SCADA' && device.type === 'PLC') return true;
      if (device.type === 'SCADA' && d.type === 'PLC') return true;
      // HMIs connect to PLCs in same building
      if (d.type === 'HMI' && device.type === 'PLC' && d.location.split(',')[0] === device.location.split(',')[0]) return true;
      // Gateways connect across zones
      if (d.type === 'Gateway' || device.type === 'Gateway') return true;
      return false;
    }).slice(0, 8); // Limit to 8 for display
  }

  private updateAnalysisScope(): void {
    if (!this.selectedDevice) {
      this.analysisScope = {
        estimatedDevices: 0,
        estimatedDuration: '0 min',
        complianceStandards: ['IEC 62443', 'NIST CSF', 'FDA 21 CFR Part 11'],
        riskLevel: 'low'
      };
      return;
    }

    const priority = this.changeForm.get('priority')?.value || 'medium';
    const deviceCriticality = this.selectedDevice.criticality;
    const vulnCount = this.selectedDeviceVulnerabilities.length;
    const connectedCount = this.connectedDevices.length;

    // Calculate estimated devices affected
    const estimatedDevices = 1 + connectedCount + Math.floor(connectedCount * 0.3);

    // Calculate estimated duration
    let baseDuration = 45; // base 45 seconds
    baseDuration += connectedCount * 8; // 8 seconds per connected device
    baseDuration += vulnCount * 12; // 12 seconds per vulnerability to analyze
    if (deviceCriticality === 'critical') baseDuration += 30;
    if (priority === 'critical') baseDuration += 20;

    // Calculate risk level
    let riskScore = 0;
    if (deviceCriticality === 'critical') riskScore += 3;
    else if (deviceCriticality === 'high') riskScore += 2;
    else if (deviceCriticality === 'medium') riskScore += 1;

    if (priority === 'critical') riskScore += 2;
    else if (priority === 'high') riskScore += 1;

    riskScore += Math.min(vulnCount, 3);

    let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
    if (riskScore >= 7) riskLevel = 'critical';
    else if (riskScore >= 5) riskLevel = 'high';
    else if (riskScore >= 3) riskLevel = 'medium';

    this.analysisScope = {
      estimatedDevices,
      estimatedDuration: `${Math.floor(baseDuration / 60)}m ${baseDuration % 60}s`,
      complianceStandards: this.getApplicableStandards(),
      riskLevel
    };
  }

  private getApplicableStandards(): string[] {
    const standards = ['IEC 62443'];
    if (this.selectedDevice?.type === 'PLC' || this.selectedDevice?.type === 'SCADA') {
      standards.push('NIST CSF');
    }
    if (this.selectedDevice?.zone?.includes('Production') || this.selectedDevice?.zone?.includes('Packaging')) {
      standards.push('FDA 21 CFR Part 11');
    }
    if (this.selectedDevice?.protocols?.includes('Modbus TCP')) {
      standards.push('NERC CIP');
    }
    return standards;
  }

  getVulnerabilitySeverityCount(severity: string): number {
    return this.selectedDeviceVulnerabilities.filter(v => v.severity === severity).length;
  }

  getTotalCVSSScore(): number {
    if (this.selectedDeviceVulnerabilities.length === 0) return 0;
    const maxScore = Math.max(...this.selectedDeviceVulnerabilities.map(v => v.cvssScore));
    return maxScore;
  }

  selectQuickScenario(scenario: any): void {
    const preset = scenario.preset;
    this.changeForm.patchValue({
      title: preset.title,
      description: preset.description,
      targetDeviceId: preset.targetDeviceId,
      changeType: preset.changeType,
      currentVersion: preset.currentVersion || '',
      targetVersion: preset.targetVersion || '',
      priority: preset.priority,
      businessJustification: preset.businessJustification,
      preferredWindow: preset.preferredWindow
    });

    this.selectedDevice = this.devices.find(d => d.id === preset.targetDeviceId) || null;
  }

  async submitChangeRequest(): Promise<void> {
    if (this.changeForm.invalid) {
      // Mark all fields as touched to show validation errors
      Object.keys(this.changeForm.controls).forEach(key => {
        this.changeForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.isSubmitting = true;

    const formValue = this.changeForm.value;
    const changeRequest: ChangeRequestInput = {
      title: formValue.title,
      description: formValue.description,
      requestedBy: formValue.requestedBy,
      department: formValue.department,
      targetDeviceId: formValue.targetDeviceId,
      targetDeviceName: this.selectedDevice?.name || '',
      targetDeviceType: this.selectedDevice?.type || '',
      changeType: formValue.changeType,
      currentVersion: formValue.currentVersion,
      targetVersion: formValue.targetVersion,
      changeDetails: formValue.changeDetails || formValue.description,
      preferredWindow: formValue.preferredWindow,
      scheduledDate: formValue.scheduledDate,
      priority: formValue.priority,
      businessJustification: formValue.businessJustification
    };

    try {
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      await firstValueFrom(
        this.backendApi.saveScenarioSubmission(
          'scenario3-r',
          changeRequest,
          currentUser?.email
        )
      );

      // Start the AI analysis
      await this.orchestration.startAnalysis(changeRequest);

      // Navigate to orchestration screen
      this.router.navigate(['/scenario3-r/orchestration']);
    } catch (error) {
      console.error('Failed to start analysis:', error);
      this.isSubmitting = false;
    }
  }

  getDevicesByType(type: string): MockDevice[] {
    return this.devices.filter(d => d.type === type);
  }

  getDeviceTypes(): string[] {
    return [...new Set(this.devices.map(d => d.type))];
  }

  getCriticalityColor(criticality: string): string {
    const colors: Record<string, string> = {
      critical: '#dc2626',
      high: '#f59e0b',
      medium: '#3b82f6',
      low: '#64748b'
    };
    return colors[criticality] || '#64748b';
  }

  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      online: '#10b981',
      offline: '#dc2626',
      maintenance: '#f59e0b'
    };
    return colors[status] || '#64748b';
  }

  openDemoModal(): void {
    this.showDemoDataModal = true;
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
  }

  closeDemoModal(): void {
    this.showDemoDataModal = false;
    // Restore body scroll
    document.body.style.overflow = '';
  }

  loadDemoData(demo: any): void {
    // Populate form with demo data
    this.changeForm.patchValue({
      title: demo.data.title,
      description: demo.data.description,
      requestedBy: demo.data.requestedBy,
      department: demo.data.department,
      targetDeviceId: demo.data.targetDeviceId,
      changeType: demo.data.changeType,
      currentVersion: demo.data.currentVersion,
      targetVersion: demo.data.targetVersion,
      changeDetails: demo.data.changeDetails,
      preferredWindow: demo.data.preferredWindow,
      priority: demo.data.priority,
      businessJustification: demo.data.businessJustification
    });

    // Set selected device and trigger analysis update
    const device = this.devices.find(d => d.id === demo.data.targetDeviceId);
    if (device) {
      this.selectedDevice = device;
      this.updateDeviceAnalysis();
    }

    // Close modal and restore scroll
    this.closeDemoModal();

    // Show success message (optional)
    console.log(`Loaded demo data: ${demo.name}`);
  }

  // Filter scenarios by outcome
  get filteredDemoScenarios(): any[] {
    if (this.selectedOutcomeFilter === 'all') {
      return this.demoScenarios;
    }
    return this.demoScenarios.filter(scenario => scenario.outcome === this.selectedOutcomeFilter);
  }

  // Set outcome filter
  setOutcomeFilter(outcome: string): void {
    this.selectedOutcomeFilter = outcome;
  }

  // Get count of scenarios for each outcome
  getOutcomeCount(outcome: string): number {
    if (outcome === 'all') {
      return this.demoScenarios.length;
    }
    return this.demoScenarios.filter(scenario => scenario.outcome === outcome).length;
  }
}
