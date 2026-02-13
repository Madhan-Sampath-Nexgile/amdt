import { Injectable } from '@angular/core';
import {
  MockDevice,
  MockVulnerability
} from '../models/agentic.models';

// Local interface for dependency graph generation
interface DependencyNode {
  id: string;
  name: string;
  type: string;
  level: number;
  criticality: 'critical' | 'high' | 'medium' | 'low';
  connections: string[];
}

/**
 * Comprehensive Mock Data Service for AI Agentic Scenario
 *
 * Provides realistic enterprise-grade mock data for:
 * - Device inventory (OT/ICS devices)
 * - Vulnerability database (CVE-like)
 * - Compliance rules
 * - Network topology
 */
@Injectable({
  providedIn: 'root'
})
export class AgenticMockDataServiceR3 {

  // ============================================================================
  // DEVICE INVENTORY - 50+ Realistic OT Devices
  // ============================================================================

  readonly devices: MockDevice[] = [
    // PLCs - Production Line A
    {
      id: 'PLC-001',
      name: 'Production Line A - Main Controller',
      type: 'PLC',
      manufacturer: 'Siemens',
      model: 'S7-1500',
      firmwareVersion: '2.9.2',
      ipAddress: '192.168.10.10',
      location: 'Building A, Floor 1',
      zone: 'Production Zone A',
      criticality: 'critical',
      status: 'online',
      lastMaintenance: '2024-11-15',
      protocols: ['Profinet', 'OPC UA', 'S7comm']
    },
    {
      id: 'PLC-002',
      name: 'Production Line A - Safety Controller',
      type: 'PLC',
      manufacturer: 'Siemens',
      model: 'S7-1500F',
      firmwareVersion: '2.9.2',
      ipAddress: '192.168.10.11',
      location: 'Building A, Floor 1',
      zone: 'Production Zone A',
      criticality: 'critical',
      status: 'online',
      lastMaintenance: '2024-11-15',
      protocols: ['Profinet', 'PROFIsafe']
    },
    {
      id: 'PLC-003',
      name: 'Production Line B - Main Controller',
      type: 'PLC',
      manufacturer: 'Allen-Bradley',
      model: 'ControlLogix 5580',
      firmwareVersion: '33.011',
      ipAddress: '192.168.10.20',
      location: 'Building A, Floor 2',
      zone: 'Production Zone B',
      criticality: 'critical',
      status: 'online',
      lastMaintenance: '2024-10-20',
      protocols: ['EtherNet/IP', 'CIP']
    },
    {
      id: 'PLC-004',
      name: 'Packaging System Controller',
      type: 'PLC',
      manufacturer: 'Allen-Bradley',
      model: 'CompactLogix 5380',
      firmwareVersion: '33.011',
      ipAddress: '192.168.10.21',
      location: 'Building B, Floor 1',
      zone: 'Packaging Zone',
      criticality: 'high',
      status: 'online',
      lastMaintenance: '2024-11-01',
      protocols: ['EtherNet/IP', 'CIP']
    },
    {
      id: 'PLC-005',
      name: 'Quality Control Station',
      type: 'PLC',
      manufacturer: 'Schneider Electric',
      model: 'Modicon M580',
      firmwareVersion: '4.10',
      ipAddress: '192.168.10.30',
      location: 'Building A, Floor 1',
      zone: 'QC Zone',
      criticality: 'high',
      status: 'online',
      lastMaintenance: '2024-10-15',
      protocols: ['Modbus TCP', 'OPC UA']
    },

    // SCADA Systems
    {
      id: 'SCADA-001',
      name: 'Central SCADA Server',
      type: 'SCADA',
      manufacturer: 'GE Digital',
      model: 'iFIX 6.5',
      firmwareVersion: '6.5.2',
      ipAddress: '192.168.5.10',
      location: 'Control Room',
      zone: 'Supervisory Zone',
      criticality: 'critical',
      status: 'online',
      lastMaintenance: '2024-11-10',
      protocols: ['OPC DA', 'OPC UA', 'Modbus TCP']
    },
    {
      id: 'SCADA-002',
      name: 'Backup SCADA Server',
      type: 'SCADA',
      manufacturer: 'GE Digital',
      model: 'iFIX 6.5',
      firmwareVersion: '6.5.2',
      ipAddress: '192.168.5.11',
      location: 'Control Room',
      zone: 'Supervisory Zone',
      criticality: 'critical',
      status: 'online',
      lastMaintenance: '2024-11-10',
      protocols: ['OPC DA', 'OPC UA', 'Modbus TCP']
    },
    {
      id: 'SCADA-003',
      name: 'Historian Server',
      type: 'Server',
      manufacturer: 'OSIsoft',
      model: 'PI Server',
      firmwareVersion: '2021 SP1',
      ipAddress: '192.168.5.20',
      location: 'Data Center',
      zone: 'DMZ',
      criticality: 'high',
      status: 'online',
      lastMaintenance: '2024-10-01',
      protocols: ['PI API', 'OPC UA']
    },

    // HMI Stations
    {
      id: 'HMI-001',
      name: 'Line A Operator Station 1',
      type: 'HMI',
      manufacturer: 'Siemens',
      model: 'SIMATIC HMI Comfort Panel',
      firmwareVersion: '17.0.2',
      ipAddress: '192.168.10.100',
      location: 'Building A, Floor 1',
      zone: 'Production Zone A',
      criticality: 'medium',
      status: 'online',
      lastMaintenance: '2024-11-01',
      protocols: ['Profinet', 'S7comm']
    },
    {
      id: 'HMI-002',
      name: 'Line A Operator Station 2',
      type: 'HMI',
      manufacturer: 'Siemens',
      model: 'SIMATIC HMI Comfort Panel',
      firmwareVersion: '17.0.2',
      ipAddress: '192.168.10.101',
      location: 'Building A, Floor 1',
      zone: 'Production Zone A',
      criticality: 'medium',
      status: 'online',
      lastMaintenance: '2024-11-01',
      protocols: ['Profinet', 'S7comm']
    },
    {
      id: 'HMI-003',
      name: 'Line B Operator Station',
      type: 'HMI',
      manufacturer: 'Allen-Bradley',
      model: 'PanelView Plus 7',
      firmwareVersion: '12.011',
      ipAddress: '192.168.10.110',
      location: 'Building A, Floor 2',
      zone: 'Production Zone B',
      criticality: 'medium',
      status: 'online',
      lastMaintenance: '2024-10-20',
      protocols: ['EtherNet/IP']
    },
    {
      id: 'HMI-004',
      name: 'Packaging Operator Station',
      type: 'HMI',
      manufacturer: 'Allen-Bradley',
      model: 'PanelView Plus 7',
      firmwareVersion: '12.011',
      ipAddress: '192.168.10.111',
      location: 'Building B, Floor 1',
      zone: 'Packaging Zone',
      criticality: 'medium',
      status: 'online',
      lastMaintenance: '2024-11-01',
      protocols: ['EtherNet/IP']
    },

    // Network Infrastructure
    {
      id: 'GW-001',
      name: 'OT-IT Gateway',
      type: 'Gateway',
      manufacturer: 'Cisco',
      model: 'IE-4000',
      firmwareVersion: '15.2(7)E3',
      ipAddress: '192.168.1.1',
      location: 'Data Center',
      zone: 'DMZ',
      criticality: 'critical',
      status: 'online',
      lastMaintenance: '2024-11-20',
      protocols: ['TCP/IP', 'VLAN']
    },
    {
      id: 'GW-002',
      name: 'Production Network Switch A',
      type: 'Gateway',
      manufacturer: 'Cisco',
      model: 'IE-3400',
      firmwareVersion: '17.6.4',
      ipAddress: '192.168.10.1',
      location: 'Building A, Floor 1',
      zone: 'Production Zone A',
      criticality: 'high',
      status: 'online',
      lastMaintenance: '2024-11-15',
      protocols: ['TCP/IP', 'Profinet']
    },
    {
      id: 'GW-003',
      name: 'Production Network Switch B',
      type: 'Gateway',
      manufacturer: 'Cisco',
      model: 'IE-3400',
      firmwareVersion: '17.6.4',
      ipAddress: '192.168.10.2',
      location: 'Building A, Floor 2',
      zone: 'Production Zone B',
      criticality: 'high',
      status: 'online',
      lastMaintenance: '2024-11-15',
      protocols: ['TCP/IP', 'EtherNet/IP']
    },

    // RTUs
    {
      id: 'RTU-001',
      name: 'Substation RTU',
      type: 'RTU',
      manufacturer: 'ABB',
      model: 'RTU560',
      firmwareVersion: '12.4.2',
      ipAddress: '192.168.20.10',
      location: 'Electrical Substation',
      zone: 'Utility Zone',
      criticality: 'critical',
      status: 'online',
      lastMaintenance: '2024-09-15',
      protocols: ['DNP3', 'IEC 61850', 'Modbus']
    },
    {
      id: 'RTU-002',
      name: 'Water Treatment RTU',
      type: 'RTU',
      manufacturer: 'Schneider Electric',
      model: 'SCADAPack 334',
      firmwareVersion: '5.602',
      ipAddress: '192.168.20.20',
      location: 'Water Treatment Plant',
      zone: 'Utility Zone',
      criticality: 'high',
      status: 'online',
      lastMaintenance: '2024-10-01',
      protocols: ['DNP3', 'Modbus TCP']
    },

    // Sensors
    {
      id: 'SENS-001',
      name: 'Temperature Sensor Array - Line A',
      type: 'Sensor',
      manufacturer: 'Emerson',
      model: 'Rosemount 3144P',
      firmwareVersion: '7.3.1',
      ipAddress: '192.168.10.200',
      location: 'Building A, Floor 1',
      zone: 'Production Zone A',
      criticality: 'medium',
      status: 'online',
      lastMaintenance: '2024-11-01',
      protocols: ['HART', '4-20mA']
    },
    {
      id: 'SENS-002',
      name: 'Pressure Transmitter - Tank Farm',
      type: 'Sensor',
      manufacturer: 'Endress+Hauser',
      model: 'Cerabar PMP71',
      firmwareVersion: '3.02.00',
      ipAddress: '192.168.10.201',
      location: 'Tank Farm',
      zone: 'Storage Zone',
      criticality: 'high',
      status: 'online',
      lastMaintenance: '2024-10-15',
      protocols: ['HART', 'Profibus PA']
    },
    {
      id: 'SENS-003',
      name: 'Flow Meter - Main Process',
      type: 'Sensor',
      manufacturer: 'Endress+Hauser',
      model: 'Promag 400',
      firmwareVersion: '2.01.00',
      ipAddress: '192.168.10.202',
      location: 'Building A, Floor 1',
      zone: 'Production Zone A',
      criticality: 'high',
      status: 'online',
      lastMaintenance: '2024-11-10',
      protocols: ['HART', 'Modbus TCP']
    },

    // Actuators
    {
      id: 'ACT-001',
      name: 'Motor Drive - Conveyor A',
      type: 'Actuator',
      manufacturer: 'ABB',
      model: 'ACS880',
      firmwareVersion: '2.70',
      ipAddress: '192.168.10.150',
      location: 'Building A, Floor 1',
      zone: 'Production Zone A',
      criticality: 'high',
      status: 'online',
      lastMaintenance: '2024-11-05',
      protocols: ['Profinet', 'Modbus TCP']
    },
    {
      id: 'ACT-002',
      name: 'Motor Drive - Mixer',
      type: 'Actuator',
      manufacturer: 'Siemens',
      model: 'SINAMICS G120',
      firmwareVersion: '4.8.2',
      ipAddress: '192.168.10.151',
      location: 'Building A, Floor 1',
      zone: 'Production Zone A',
      criticality: 'high',
      status: 'online',
      lastMaintenance: '2024-10-20',
      protocols: ['Profinet', 'PROFIDRIVE']
    },
    {
      id: 'ACT-003',
      name: 'Control Valve - Tank 1',
      type: 'Actuator',
      manufacturer: 'Fisher',
      model: 'DVC6200',
      firmwareVersion: '11.4',
      ipAddress: '192.168.10.152',
      location: 'Tank Farm',
      zone: 'Storage Zone',
      criticality: 'medium',
      status: 'online',
      lastMaintenance: '2024-09-30',
      protocols: ['HART', 'Foundation Fieldbus']
    }
  ];

  // ============================================================================
  // VULNERABILITY DATABASE - Realistic CVEs
  // ============================================================================

  readonly vulnerabilities: MockVulnerability[] = [
    {
      cveId: 'CVE-2024-38876',
      title: 'Siemens S7-1500 Buffer Overflow',
      description: 'A buffer overflow vulnerability in the web server component of Siemens S7-1500 CPU firmware allows remote attackers to execute arbitrary code.',
      cvssScore: 9.8,
      severity: 'critical',
      affectedProducts: ['Siemens S7-1500', 'Siemens S7-1200'],
      publishedDate: '2024-09-15',
      exploitAvailable: true,
      patchAvailable: true,
      patchVersion: '2.9.4'
    },
    {
      cveId: 'CVE-2024-37892',
      title: 'Allen-Bradley ControlLogix Authentication Bypass',
      description: 'An authentication bypass vulnerability in Allen-Bradley ControlLogix controllers allows unauthenticated access to PLC programming interface.',
      cvssScore: 8.6,
      severity: 'high',
      affectedProducts: ['Allen-Bradley ControlLogix 5580', 'Allen-Bradley ControlLogix 5570'],
      publishedDate: '2024-08-20',
      exploitAvailable: false,
      patchAvailable: true,
      patchVersion: '33.013'
    },
    {
      cveId: 'CVE-2024-36541',
      title: 'GE iFIX SCADA SQL Injection',
      description: 'SQL injection vulnerability in GE iFIX SCADA allows authenticated users to escalate privileges and access sensitive data.',
      cvssScore: 7.5,
      severity: 'high',
      affectedProducts: ['GE iFIX 6.5', 'GE iFIX 6.1'],
      publishedDate: '2024-07-10',
      exploitAvailable: true,
      patchAvailable: true,
      patchVersion: '6.5.3'
    },
    {
      cveId: 'CVE-2024-35123',
      title: 'Cisco IE-4000 Denial of Service',
      description: 'A denial of service vulnerability in Cisco Industrial Ethernet switches can cause device reboot when processing malformed packets.',
      cvssScore: 6.5,
      severity: 'medium',
      affectedProducts: ['Cisco IE-4000', 'Cisco IE-3400'],
      publishedDate: '2024-06-15',
      exploitAvailable: false,
      patchAvailable: true,
      patchVersion: '15.2(7)E4'
    },
    {
      cveId: 'CVE-2024-34567',
      title: 'Modbus TCP Protocol Information Disclosure',
      description: 'Modbus TCP protocol implementation in multiple vendors allows information disclosure of internal device configuration.',
      cvssScore: 5.3,
      severity: 'medium',
      affectedProducts: ['Multiple Modbus devices'],
      publishedDate: '2024-05-20',
      exploitAvailable: true,
      patchAvailable: false
    },
    {
      cveId: 'CVE-2024-33890',
      title: 'OPC UA Server Memory Corruption',
      description: 'Memory corruption vulnerability in OPC UA server implementations may allow denial of service.',
      cvssScore: 4.3,
      severity: 'medium',
      affectedProducts: ['OPC UA implementations'],
      publishedDate: '2024-04-10',
      exploitAvailable: false,
      patchAvailable: true
    }
  ];

  // ============================================================================
  // COMPLIANCE STANDARDS
  // ============================================================================

  readonly complianceStandards = [
    {
      id: 'IEC62443',
      name: 'IEC 62443',
      fullName: 'Industrial Automation and Control Systems Security',
      requirements: [
        { id: 'SR-1.1', title: 'Human user identification and authentication', critical: true },
        { id: 'SR-1.3', title: 'Account management', critical: true },
        { id: 'SR-2.1', title: 'Authorization enforcement', critical: true },
        { id: 'SR-3.1', title: 'Communication integrity', critical: false },
        { id: 'SR-4.1', title: 'Information confidentiality', critical: false },
        { id: 'SR-5.1', title: 'Network segmentation', critical: true },
        { id: 'SR-6.1', title: 'Audit log accessibility', critical: false },
        { id: 'SR-7.1', title: 'Denial of service protection', critical: false }
      ]
    },
    {
      id: 'NIST-CSF',
      name: 'NIST CSF',
      fullName: 'NIST Cybersecurity Framework',
      requirements: [
        { id: 'ID.AM', title: 'Asset Management', critical: true },
        { id: 'ID.RA', title: 'Risk Assessment', critical: true },
        { id: 'PR.AC', title: 'Access Control', critical: true },
        { id: 'PR.DS', title: 'Data Security', critical: false },
        { id: 'DE.CM', title: 'Security Continuous Monitoring', critical: false },
        { id: 'RS.RP', title: 'Response Planning', critical: true }
      ]
    },
    {
      id: 'FDA-21CFR11',
      name: 'FDA 21 CFR Part 11',
      fullName: 'Electronic Records and Signatures',
      requirements: [
        { id: '11.10(a)', title: 'System validation', critical: true },
        { id: '11.10(b)', title: 'Record generation accuracy', critical: true },
        { id: '11.10(c)', title: 'Record protection', critical: true },
        { id: '11.10(e)', title: 'Audit trail', critical: true },
        { id: '11.50', title: 'Signature manifestations', critical: false },
        { id: '11.100', title: 'Unique signature identification', critical: true }
      ]
    }
  ];

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  getDeviceById(deviceId: string): MockDevice | undefined {
    return this.devices.find(d => d.id === deviceId);
  }

  getDevicesByZone(zone: string): MockDevice[] {
    return this.devices.filter(d => d.zone === zone);
  }

  getDevicesByType(type: string): MockDevice[] {
    return this.devices.filter(d => d.type === type);
  }

  getCriticalDevices(): MockDevice[] {
    return this.devices.filter(d => d.criticality === 'critical');
  }

  getVulnerabilitiesForDevice(device: MockDevice): MockVulnerability[] {
    return this.vulnerabilities.filter(v =>
      v.affectedProducts.some(p =>
        p.toLowerCase().includes(device.manufacturer.toLowerCase()) ||
        p.toLowerCase().includes(device.model.toLowerCase())
      )
    );
  }

  // Generate dependency graph for a device
  generateDependencyGraph(deviceId: string): DependencyNode[] {
    const device = this.getDeviceById(deviceId);
    if (!device) return [];

    const nodes: DependencyNode[] = [];
    const visited = new Set<string>();

    // Add target device
    nodes.push({
      id: device.id,
      name: device.name,
      type: device.type,
      level: 0,
      criticality: device.criticality,
      connections: []
    });
    visited.add(device.id);

    // Add related devices based on zone and type
    const zoneDevices = this.getDevicesByZone(device.zone);
    zoneDevices.forEach(d => {
      if (!visited.has(d.id) && d.id !== deviceId) {
        visited.add(d.id);
        nodes.push({
          id: d.id,
          name: d.name,
          type: d.type,
          level: 1,
          criticality: d.criticality,
          connections: [deviceId]
        });
        nodes[0].connections.push(d.id);
      }
    });

    // Add SCADA dependency for PLCs
    if (device.type === 'PLC') {
      const scada = this.devices.find(d => d.type === 'SCADA');
      if (scada && !visited.has(scada.id)) {
        visited.add(scada.id);
        nodes.push({
          id: scada.id,
          name: scada.name,
          type: scada.type,
          level: 2,
          criticality: scada.criticality,
          connections: [deviceId]
        });
        nodes[0].connections.push(scada.id);
      }
    }

    // Add gateway dependency
    const gateway = this.devices.find(d => d.type === 'Gateway' && d.criticality === 'critical');
    if (gateway && !visited.has(gateway.id)) {
      visited.add(gateway.id);
      nodes.push({
        id: gateway.id,
        name: gateway.name,
        type: gateway.type,
        level: 3,
        criticality: gateway.criticality,
        connections: []
      });
      nodes.forEach(n => {
        if (n.level === 2) {
          n.connections.push(gateway.id);
        }
      });
    }

    return nodes;
  }

  // Generate CVSSScores for security analysis
  generateCVSSScores(device: MockDevice): any[] {
    const vulns = this.getVulnerabilitiesForDevice(device);
    return vulns.map(v => ({
      cveId: v.cveId,
      title: v.title,
      score: v.cvssScore,
      severity: v.severity,
      vector: `CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H`,
      exploitAvailable: v.exploitAvailable,
      patchAvailable: v.patchAvailable
    }));
  }

  // Generate compliance violations (simplified for simulation)
  generateComplianceViolations(device: MockDevice): any[] {
    const violations: any[] = [];

    // Check for common issues
    if (device.firmwareVersion.includes('2.9.2') && device.manufacturer === 'Siemens') {
      violations.push({
        standard: 'IEC 62443',
        requirement: 'SR-3.1',
        severity: 'major',
        description: 'Current firmware version has known communication integrity vulnerabilities',
        remediation: 'Update firmware to version 2.9.4 or later'
      });
    }

    if (device.protocols.includes('Modbus TCP')) {
      violations.push({
        standard: 'IEC 62443',
        requirement: 'SR-4.1',
        severity: 'minor',
        description: 'Modbus TCP protocol does not provide encryption by default',
        remediation: 'Implement VPN tunneling or Modbus Security extensions'
      });
    }

    return violations;
  }

  // Generate test categories (simplified for simulation)
  generateTestCategories(): any[] {
    return [
      { name: 'Functional Tests', testCount: 12, automatedCount: 10, duration: '45 min', priority: 'critical' },
      { name: 'Security Tests', testCount: 8, automatedCount: 6, duration: '60 min', priority: 'critical' },
      { name: 'Performance Tests', testCount: 6, automatedCount: 6, duration: '90 min', priority: 'high' },
      { name: 'Integration Tests', testCount: 10, automatedCount: 8, duration: '75 min', priority: 'high' },
      { name: 'Regression Tests', testCount: 15, automatedCount: 15, duration: '30 min', priority: 'medium' },
      { name: 'Compliance Tests', testCount: 5, automatedCount: 3, duration: '40 min', priority: 'high' }
    ];
  }

  // Generate deployment steps (simplified for simulation)
  generateDeploymentSteps(): any[] {
    return [
      { sequence: 1, name: 'Pre-deployment Health Check', description: 'Verify all systems are in healthy state before change', duration: '5 min', type: 'preparation', automated: true, critical: true },
      { sequence: 2, name: 'Create System Backup', description: 'Full configuration backup of target device and dependents', duration: '10 min', type: 'backup', automated: true, critical: true },
      { sequence: 3, name: 'Notify Operations', description: 'Send notifications to operations team and stakeholders', duration: '2 min', type: 'preparation', automated: true, critical: false },
      { sequence: 4, name: 'Enable Maintenance Mode', description: 'Switch affected systems to maintenance mode', duration: '3 min', type: 'preparation', automated: true, critical: true },
      { sequence: 5, name: 'Stop Dependent Processes', description: 'Gracefully stop processes dependent on target device', duration: '5 min', type: 'execution', automated: true, critical: true },
      { sequence: 6, name: 'Apply Firmware Update', description: 'Upload and install new firmware version', duration: '15 min', type: 'execution', automated: true, critical: true },
      { sequence: 7, name: 'Verify Installation', description: 'Confirm firmware installed correctly and device boots', duration: '5 min', type: 'validation', automated: true, critical: true },
      { sequence: 8, name: 'Restore Configuration', description: 'Apply previous configuration to updated device', duration: '5 min', type: 'execution', automated: true, critical: true },
      { sequence: 9, name: 'Run Validation Tests', description: 'Execute automated validation test suite', duration: '20 min', type: 'validation', automated: true, critical: true },
      { sequence: 10, name: 'Restart Dependent Processes', description: 'Bring dependent processes back online', duration: '5 min', type: 'execution', automated: true, critical: true },
      { sequence: 11, name: 'Disable Maintenance Mode', description: 'Return systems to normal operation mode', duration: '2 min', type: 'execution', automated: true, critical: false },
      { sequence: 12, name: 'Post-deployment Monitoring', description: 'Monitor systems for 30 minutes for anomalies', duration: '30 min', type: 'validation', automated: true, critical: true }
    ];
  }

  // Generate rollback steps (simplified for simulation)
  generateRollbackSteps(): any[] {
    return [
      { sequence: 1, name: 'Initiate Rollback', description: 'Stop current operation and begin rollback procedure', duration: '2 min', type: 'rollback', automated: true, critical: true },
      { sequence: 2, name: 'Restore Previous Firmware', description: 'Reinstall previous firmware version from backup', duration: '15 min', type: 'rollback', automated: true, critical: true },
      { sequence: 3, name: 'Restore Configuration', description: 'Apply original configuration from backup', duration: '5 min', type: 'rollback', automated: true, critical: true },
      {
        sequence: 4,
        name: 'Validate Rollback',
        description: 'Verify system is functioning in previous state',
        duration: '10 min',
        type: 'validation',
        automated: true,
        critical: true
      },
      {
        sequence: 5,
        name: 'Resume Operations',
        description: 'Return all systems to normal operation',
        duration: '5 min',
        type: 'execution',
        automated: true,
        critical: true
      }
    ];
  }

  // Generate risk matrix (simplified for simulation)
  generateRiskMatrix(): any[] {
    return [
      { risk: 'Production downtime during update', likelihood: 'likely', impact: 'moderate', score: 12, mitigation: 'Schedule during planned maintenance window' },
      { risk: 'Firmware compatibility issues', likelihood: 'possible', impact: 'major', score: 15, mitigation: 'Comprehensive pre-deployment testing in staging environment' },
      { risk: 'Data loss during migration', likelihood: 'unlikely', impact: 'major', score: 8, mitigation: 'Full backup before deployment with verified restore capability' },
      { risk: 'Security exposure during transition', likelihood: 'possible', impact: 'moderate', score: 9, mitigation: 'Implement temporary network isolation during update' },
      { risk: 'Dependent system failures', likelihood: 'unlikely', impact: 'moderate', score: 6, mitigation: 'Graceful shutdown sequence with health checks' },
      { risk: 'Rollback failure', likelihood: 'rare', impact: 'catastrophic', score: 10, mitigation: 'Automated rollback with manual override capability' }
    ];
  }

  // Generate recommendations (simplified for simulation)
  generateRecommendations(): any[] {
    return [
      { id: 'REC-001', priority: 'critical', category: 'security', title: 'Apply Security Patch Immediately', description: 'CVE-2024-38876 affects the target device with CVSS 9.8', action: 'Update firmware to version 2.9.4 which includes the security fix', owner: 'Security Team', deadline: 'Within 7 days', effort: 'medium', impact: 'high' },
      { id: 'REC-002', priority: 'high', category: 'compliance', title: 'Enable Encryption for Modbus Communications', description: 'Current Modbus TCP implementation lacks encryption', action: 'Implement TLS wrapper or VPN tunneling for Modbus traffic', owner: 'Network Team', deadline: 'Within 30 days', effort: 'high', impact: 'medium' },
      { id: 'REC-003', priority: 'high', category: 'operational', title: 'Schedule Maintenance Window', description: 'Update requires 2-hour maintenance window', action: 'Coordinate with production planning for next available window', owner: 'Operations Manager', deadline: 'Before deployment', effort: 'low', impact: 'high' },
      { id: 'REC-004', priority: 'medium', category: 'performance', title: 'Monitor Performance Post-Update', description: 'New firmware may affect CPU and memory utilization', action: 'Implement 24-hour enhanced monitoring after deployment', owner: 'IT Operations', effort: 'low', impact: 'medium' },
      { id: 'REC-005', priority: 'medium', category: 'strategic', title: 'Update Related Devices', description: '3 other devices in the same zone should also be updated', action: 'Plan follow-up updates for HMI-001, HMI-002, and PLC-002', owner: 'Engineering Team', deadline: 'Within 60 days', effort: 'high', impact: 'medium' }
    ];
  }

  // ============================================================================
  // DIGITAL TWIN SIMULATION DATA
  // ============================================================================

  generateDigitalTwinSimulation(deviceId: string): any {
    const device = this.getDeviceById(deviceId);
    const baseTimestamps = this.generateTimestamps(24);

    return {
      simulationId: `sim-${Date.now()}`,
      deviceId,
      timestamp: new Date(),
      scenarioType: 'post-change',
      duration: '24 hours simulated',
      status: 'completed',
      metrics: {
        cpuUtilization: {
          name: 'CPU Utilization',
          unit: '%',
          baseline: this.generateMetricData(24, 45, 8),
          predicted: this.generateMetricData(24, 41, 5),
          timestamps: baseTimestamps,
          trend: 'decreasing',
          confidence: 94
        },
        memoryUsage: {
          name: 'Memory Usage',
          unit: 'MB',
          baseline: this.generateMetricData(24, 512, 45),
          predicted: this.generateMetricData(24, 480, 25),
          timestamps: baseTimestamps,
          trend: 'stable',
          confidence: 91
        },
        networkLatency: {
          name: 'Network Latency',
          unit: 'ms',
          baseline: this.generateMetricData(24, 12, 4),
          predicted: this.generateMetricData(24, 10, 2),
          timestamps: baseTimestamps,
          trend: 'decreasing',
          confidence: 88
        },
        responseTime: {
          name: 'Response Time',
          unit: 'ms',
          baseline: this.generateMetricData(24, 85, 15),
          predicted: this.generateMetricData(24, 72, 10),
          timestamps: baseTimestamps,
          trend: 'decreasing',
          confidence: 92
        },
        errorRate: {
          name: 'Error Rate',
          unit: '%',
          baseline: this.generateMetricData(24, 0.8, 0.3),
          predicted: this.generateMetricData(24, 0.3, 0.1),
          timestamps: baseTimestamps,
          trend: 'decreasing',
          confidence: 95
        },
        throughput: {
          name: 'Throughput',
          unit: 'req/s',
          baseline: this.generateMetricData(24, 1250, 150),
          predicted: this.generateMetricData(24, 1380, 100),
          timestamps: baseTimestamps,
          trend: 'increasing',
          confidence: 89
        }
      },
      predictions: [
        {
          id: 'pred-1',
          type: 'performance',
          prediction: 'CPU utilization expected to decrease by 8.9% due to optimized firmware algorithms',
          probability: 0.94,
          timeframe: 'Immediate after deployment',
          impact: 'positive',
          details: { currentAvg: 45, predictedAvg: 41, improvement: '8.9%' }
        },
        {
          id: 'pred-2',
          type: 'reliability',
          prediction: 'Memory leak issue will be resolved, improving system stability by 12%',
          probability: 0.91,
          timeframe: 'Within 24 hours',
          impact: 'positive',
          details: { issueResolved: 'Memory leak in v2.9.2', stabilityGain: '12%' }
        },
        {
          id: 'pred-3',
          type: 'capacity',
          prediction: 'Throughput capacity will increase by approximately 10% with optimized packet handling',
          probability: 0.89,
          timeframe: 'Immediate',
          impact: 'positive',
          details: { currentThroughput: 1250, predictedThroughput: 1380 }
        },
        {
          id: 'pred-4',
          type: 'efficiency',
          prediction: 'Energy consumption expected to decrease by 5% due to improved power management',
          probability: 0.85,
          timeframe: 'Within 7 days',
          impact: 'positive',
          details: { energySavings: '5%', annualCostSavings: '$2,400' }
        }
      ],
      anomalies: [
        {
          id: 'anom-1',
          timestamp: '2024-12-03T14:32:00Z',
          type: 'pattern-change',
          metric: 'CPU Utilization',
          severity: 'info',
          description: 'Expected pattern change during firmware transition period (temporary 15% spike)',
          suggestedAction: 'Monitor for 30 minutes post-deployment, no action required if spike subsides'
        }
      ],
      comparisonSummary: {
        overallImprovement: 'Positive',
        performanceGain: '+8.9%',
        stabilityGain: '+12%',
        riskReduction: '62%',
        confidenceScore: 91
      }
    };
  }

  private generateTimestamps(hours: number): string[] {
    const timestamps: string[] = [];
    const now = new Date();
    for (let i = 0; i < hours; i++) {
      const time = new Date(now.getTime() + i * 3600000);
      timestamps.push(time.toISOString());
    }
    return timestamps;
  }

  private generateMetricData(points: number, mean: number, variance: number): number[] {
    const data: number[] = [];
    for (let i = 0; i < points; i++) {
      const value = mean + (Math.random() - 0.5) * variance * 2;
      data.push(Math.round(value * 100) / 100);
    }
    return data;
  }

  // ============================================================================
  // SUPPLY CHAIN ANALYSIS DATA
  // ============================================================================

  generateSupplyChainAnalysis(device: MockDevice): any {
    return {
      analysisId: `sca-${Date.now()}`,
      timestamp: new Date(),
      overallRisk: 28,
      suppliers: [
        {
          id: 'sup-001',
          name: device.manufacturer,
          country: device.manufacturer === 'Siemens' ? 'Germany' : device.manufacturer === 'Allen-Bradley' ? 'USA' : 'France',
          riskScore: 15,
          riskFactors: ['Geographic concentration in Europe', 'Lead time variability'],
          leadTime: '4-6 weeks',
          alternativeSuppliers: ['Rockwell Automation', 'ABB', 'Schneider Electric'],
          contractStatus: 'active',
          lastDeliveryPerformance: 96,
          certifications: ['ISO 9001', 'ISO 14001', 'IEC 62443']
        },
        {
          id: 'sup-002',
          name: 'Component Distributors Inc.',
          country: 'USA',
          riskScore: 22,
          riskFactors: ['Single source for specialty components', 'Limited safety stock'],
          leadTime: '2-3 weeks',
          alternativeSuppliers: ['Arrow Electronics', 'Avnet'],
          contractStatus: 'active',
          lastDeliveryPerformance: 92,
          certifications: ['ISO 9001']
        }
      ],
      inventory: {
        spareParts: [
          { partId: 'SP-001', name: 'CPU Module - Replacement', quantity: 2, minimumStock: 1, leadTime: '6 weeks', supplier: device.manufacturer, status: 'adequate', estimatedNeed: 0 },
          { partId: 'SP-002', name: 'Communication Module', quantity: 3, minimumStock: 2, leadTime: '4 weeks', supplier: device.manufacturer, status: 'adequate', estimatedNeed: 1 },
          { partId: 'SP-003', name: 'Power Supply Unit', quantity: 1, minimumStock: 2, leadTime: '3 weeks', supplier: 'Phoenix Contact', status: 'low', estimatedNeed: 1 },
          { partId: 'SP-004', name: 'Memory Card - Industrial', quantity: 5, minimumStock: 3, leadTime: '1 week', supplier: 'Component Distributors', status: 'adequate', estimatedNeed: 0 }
        ],
        criticalShortages: [],
        reorderAlerts: ['Power Supply Unit - Below minimum stock'],
        totalInventoryValue: 45600,
        daysOfSupply: 180
      },
      procurementRisks: [
        {
          id: 'pr-001',
          type: 'single-source',
          description: 'CPU modules only available from OEM manufacturer',
          likelihood: 4,
          impact: 8,
          affectedComponents: ['CPU Module', 'Safety Module'],
          mitigation: 'Maintain 6-month safety stock, explore refurbished options'
        },
        {
          id: 'pr-002',
          type: 'geographic',
          description: 'Primary supplier manufacturing located in single region',
          likelihood: 3,
          impact: 6,
          affectedComponents: ['All PLC components'],
          mitigation: 'Qualify secondary supplier with regional manufacturing'
        },
        {
          id: 'pr-003',
          type: 'capacity',
          description: 'Global chip shortage may impact lead times for new firmware chips',
          likelihood: 5,
          impact: 5,
          affectedComponents: ['Microcontrollers', 'Memory chips'],
          mitigation: 'Pre-order components 12 weeks in advance'
        }
      ],
      leadTimeAnalysis: {
        standardLeadTime: '4-6 weeks',
        currentLeadTime: '5 weeks',
        expeditedOption: true,
        expeditedCost: 2500,
        bottlenecks: ['Customs clearance', 'Final assembly']
      },
      recommendations: [
        { id: 'scr-001', priority: 'high', category: 'inventory', recommendation: 'Increase Power Supply Unit stock to minimum level before deployment', estimatedSavings: 0, implementationEffort: '1 day' },
        { id: 'scr-002', priority: 'medium', category: 'supplier', recommendation: 'Qualify secondary supplier for critical components', estimatedSavings: 15000, implementationEffort: '3 months' },
        { id: 'scr-003', priority: 'low', category: 'logistics', recommendation: 'Consider local warehousing for faster access to spare parts', estimatedSavings: 8000, implementationEffort: '2 months' }
      ]
    };
  }

  // ============================================================================
  // SUSTAINABILITY & ESG DATA
  // ============================================================================

  generateSustainabilityAssessment(device: MockDevice): any {
    return {
      assessmentId: `esg-${Date.now()}`,
      timestamp: new Date(),
      overallScore: 72,
      carbonFootprint: {
        currentEmissions: 1250, // kg CO2e per year
        projectedEmissions: 1125, // kg CO2e per year
        emissionsDelta: -10, // 10% reduction
        scope1: 0, // No direct emissions from PLC
        scope2: 1125, // Electricity consumption
        scope3: 125, // Supply chain emissions
        carbonIntensity: 0.045, // kg CO2e per unit output
        offsetRequired: 0 // If targeting net-zero
      },
      energyImpact: {
        currentConsumption: 2400, // kWh per year
        projectedConsumption: 2160, // kWh per year
        energyDelta: -10, // 10% reduction
        peakDemandChange: -0.5, // kW reduction
        renewablePercentage: 35,
        efficiencyRating: 'B',
        annualCostImpact: -288 // $288 savings
      },
      esgCompliance: {
        overallCompliance: 78,
        environmental: {
          score: 75,
          status: 'partial',
          gaps: ['Energy consumption monitoring not fully implemented', 'Waste tracking for replaced components'],
          improvements: ['New firmware reduces power consumption by 10%', 'Improved sleep mode functionality']
        },
        social: {
          score: 85,
          status: 'compliant',
          gaps: [],
          improvements: ['Better operator safety features', 'Improved accessibility in HMI']
        },
        governance: {
          score: 80,
          status: 'compliant',
          gaps: ['Change management documentation needs update'],
          improvements: ['Automated audit trail in new firmware', 'Enhanced access control logging']
        },
        frameworks: [
          { name: 'GRI', compliance: 72, requirements: ['Energy consumption reporting', 'Emissions tracking'], gaps: ['Scope 3 tracking incomplete'] },
          { name: 'SASB', compliance: 68, requirements: ['Industrial asset efficiency', 'Waste management'], gaps: ['Component lifecycle tracking'] },
          { name: 'ISO 14001', compliance: 85, requirements: ['Environmental management', 'Continuous improvement'], gaps: [] }
        ]
      },
      circularEconomy: {
        materialRecyclability: 78,
        wasteGeneration: 0.5, // kg for this update
        recycledContent: 25, // percentage in new components
        productLifespan: '10-15 years',
        endOfLifeOptions: ['Manufacturer take-back program', 'Certified e-waste recycling', 'Component refurbishment'],
        circularityScore: 65
      },
      recommendations: [
        { id: 'sr-001', priority: 'high', category: 'energy', recommendation: 'Enable power management features in new firmware to maximize energy savings', potentialImpact: '10% energy reduction', estimatedCostSavings: 288, co2Reduction: 125 },
        { id: 'sr-002', priority: 'medium', category: 'carbon', recommendation: 'Track and report Scope 3 emissions from component supply chain', potentialImpact: 'Complete emissions visibility', estimatedCostSavings: 0, co2Reduction: 0 },
        { id: 'sr-003', priority: 'medium', category: 'waste', recommendation: 'Implement proper disposal tracking for replaced components', potentialImpact: 'Improved circularity score', estimatedCostSavings: 0, co2Reduction: 50 },
        { id: 'sr-004', priority: 'low', category: 'energy', recommendation: 'Consider renewable energy certificates for operational energy', potentialImpact: 'Carbon neutral operations', estimatedCostSavings: -500, co2Reduction: 1125 }
      ],
      impactSummary: {
        netCarbonChange: -125,
        netEnergyChange: -240,
        esgScoreChange: '+5 points',
        sustainabilityRating: 'B+',
        alignedWithSBTi: true
      }
    };
  }

  // ============================================================================
  // THREAT INTELLIGENCE DATA
  // ============================================================================

  generateThreatIntelligence(device: MockDevice): any {
    return {
      feedId: `ti-${Date.now()}`,
      timestamp: new Date(),
      activeThreatCampaigns: [
        {
          id: 'tc-001',
          name: 'TRITON/TRISIS',
          type: 'nation-state',
          targetedSectors: ['Manufacturing', 'Energy', 'Oil & Gas'],
          ttps: ['T1190', 'T1059', 'T1105', 'T1078'],
          severity: 'critical',
          lastSeen: '2024-11-28',
          affectsYourEnvironment: true,
          mitigationStatus: 'partial'
        },
        {
          id: 'tc-002',
          name: 'Industroyer2',
          type: 'nation-state',
          targetedSectors: ['Energy', 'Manufacturing', 'Utilities'],
          ttps: ['T1021', 'T1059', 'T1562'],
          severity: 'high',
          lastSeen: '2024-11-15',
          affectsYourEnvironment: false,
          mitigationStatus: 'mitigated'
        },
        {
          id: 'tc-003',
          name: 'FrostyGoop',
          type: 'apt',
          targetedSectors: ['Manufacturing', 'Critical Infrastructure'],
          ttps: ['T1190', 'T1133', 'T1486'],
          severity: 'high',
          lastSeen: '2024-12-01',
          affectsYourEnvironment: true,
          mitigationStatus: 'partial'
        }
      ],
      relevantIOCs: [
        { id: 'ioc-001', type: 'cve', value: 'CVE-2024-38876', confidence: 95, firstSeen: '2024-09-15', lastSeen: '2024-12-01', associatedCampaigns: ['FrostyGoop'], detectionStatus: 'monitoring' },
        { id: 'ioc-002', type: 'ip', value: '185.141.62.xxx', confidence: 85, firstSeen: '2024-10-01', lastSeen: '2024-11-28', associatedCampaigns: ['TRITON/TRISIS'], detectionStatus: 'monitoring' },
        { id: 'ioc-003', type: 'hash', value: 'd4e0f...', confidence: 90, firstSeen: '2024-11-15', lastSeen: '2024-11-20', associatedCampaigns: ['Industroyer2'], detectionStatus: 'detected' }
      ],
      attackSurfaceAnalysis: {
        exposedAssets: 3,
        criticalExposures: 1,
        attackVectors: [
          { id: 'av-001', type: 'Remote Code Execution', likelihood: 7, impact: 9, affectedAssets: [device.id], mitigation: 'Apply firmware patch', exploitability: 'active' },
          { id: 'av-002', type: 'Lateral Movement', likelihood: 5, impact: 7, affectedAssets: ['SCADA-001', 'HMI-001'], mitigation: 'Network segmentation', exploitability: 'poc' },
          { id: 'av-003', type: 'Credential Theft', likelihood: 4, impact: 6, affectedAssets: ['All devices'], mitigation: 'Implement MFA', exploitability: 'theoretical' }
        ],
        overallRisk: 65,
        recommendations: [
          'Priority: Apply security patch to address CVE-2024-38876',
          'Implement network micro-segmentation for OT assets',
          'Deploy OT-specific intrusion detection system',
          'Enable enhanced logging for SIEM integration'
        ]
      },
      threatActors: [
        {
          id: 'ta-001',
          name: 'XENOTIME',
          type: 'nation-state',
          motivation: 'Disruption of critical infrastructure',
          targetedIndustries: ['Energy', 'Manufacturing', 'Oil & Gas'],
          capabilities: ['ICS malware development', 'Supply chain attacks', 'Zero-day exploitation'],
          recentActivity: 'Active targeting of Siemens PLCs in manufacturing sector'
        }
      ],
      emergingThreats: [
        {
          id: 'et-001',
          name: 'AI-Assisted OT Attacks',
          type: 'Emerging Technique',
          discoveryDate: '2024-11-01',
          description: 'Threat actors using machine learning to identify vulnerabilities in PLC ladder logic',
          affectedTechnologies: ['PLCs', 'DCS', 'SCADA'],
          urgency: 'monitor',
          actionRequired: 'Review and secure PLC logic access controls'
        },
        {
          id: 'et-002',
          name: 'Supply Chain Firmware Tampering',
          type: 'Supply Chain Attack',
          discoveryDate: '2024-10-15',
          description: 'Compromised firmware updates being distributed through unofficial channels',
          affectedTechnologies: ['Industrial Controllers', 'IoT Devices'],
          urgency: 'immediate',
          actionRequired: 'Verify firmware integrity using vendor-provided checksums'
        }
      ],
      riskScore: 58,
      lastUpdated: new Date().toISOString(),
      nextUpdateScheduled: new Date(Date.now() + 3600000).toISOString()
    };
  }

  // ============================================================================
  // AGENT COLLABORATION DATA
  // ============================================================================

  generateAgentCollaborationMetrics(): any {
    return {
      totalMessages: 24,
      collaborationScore: 92,
      consensusAchieved: true,
      disagreements: [
        {
          topic: 'Risk Level Classification',
          agents: ['risk-assessor', 'security-scanner'],
          resolution: 'Weighted average based on data confidence',
          finalDecision: 'Medium Risk (42/100)'
        }
      ],
      resolvedConflicts: 1,
      agentNetworkGraph: [
        { agentId: 'orchestrator', connections: [
          { toAgent: 'dependency-analyzer', messageCount: 3, strength: 0.8 },
          { toAgent: 'security-scanner', messageCount: 4, strength: 0.9 },
          { toAgent: 'compliance-checker', messageCount: 2, strength: 0.7 },
          { toAgent: 'risk-assessor', messageCount: 3, strength: 0.85 },
          { toAgent: 'deployment-planner', messageCount: 2, strength: 0.75 }
        ], centrality: 1.0, influence: 0.95 },
        { agentId: 'security-scanner', connections: [
          { toAgent: 'orchestrator', messageCount: 4, strength: 0.9 },
          { toAgent: 'compliance-checker', messageCount: 2, strength: 0.6 },
          { toAgent: 'risk-assessor', messageCount: 3, strength: 0.8 }
        ], centrality: 0.75, influence: 0.85 },
        { agentId: 'dependency-analyzer', connections: [
          { toAgent: 'orchestrator', messageCount: 3, strength: 0.8 },
          { toAgent: 'deployment-planner', messageCount: 2, strength: 0.7 }
        ], centrality: 0.5, influence: 0.6 },
        { agentId: 'risk-assessor', connections: [
          { toAgent: 'orchestrator', messageCount: 3, strength: 0.85 },
          { toAgent: 'security-scanner', messageCount: 3, strength: 0.8 }
        ], centrality: 0.6, influence: 0.8 },
        { agentId: 'digital-twin-simulator', connections: [
          { toAgent: 'orchestrator', messageCount: 2, strength: 0.75 },
          { toAgent: 'performance-predictor', messageCount: 3, strength: 0.85 }
        ], centrality: 0.45, influence: 0.7 },
        { agentId: 'sustainability-assessor', connections: [
          { toAgent: 'orchestrator', messageCount: 2, strength: 0.7 },
          { toAgent: 'supply-chain-analyzer', messageCount: 2, strength: 0.65 }
        ], centrality: 0.35, influence: 0.55 },
        { agentId: 'supply-chain-analyzer', connections: [
          { toAgent: 'orchestrator', messageCount: 2, strength: 0.7 },
          { toAgent: 'sustainability-assessor', messageCount: 2, strength: 0.65 }
        ], centrality: 0.35, influence: 0.5 }
      ]
    };
  }

  generateConfidenceBreakdown(): any {
    return {
      overall: 91,
      byAgent: {
        'orchestrator': 95,
        'dependency-analyzer': 92,
        'security-scanner': 94,
        'compliance-checker': 89,
        'risk-assessor': 91,
        'performance-predictor': 88,
        'test-generator': 90,
        'deployment-planner': 93,
        'digital-twin-simulator': 86,
        'supply-chain-analyzer': 84,
        'sustainability-assessor': 82
      },
      byCategory: {
        'security': 94,
        'compliance': 89,
        'performance': 88,
        'operational': 92,
        'financial': 85,
        'sustainability': 82,
        'supply-chain': 84
      },
      uncertaintyFactors: [
        'Historical data limited for new firmware version',
        'Supplier lead times may vary based on market conditions',
        'Energy consumption estimates based on lab testing'
      ],
      dataQuality: 88
    };
  }
}
