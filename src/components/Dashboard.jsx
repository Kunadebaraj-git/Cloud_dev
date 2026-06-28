import React, { useEffect, useState, useRef } from 'react';
import * as Icons from 'lucide-react';

export default function Dashboard({
  currentScenario,
  scenarioConfig,
  deployStep,
  totalSteps,
  trafficRate,
  failures,
  selectedService,
  onSelectService,
  onPrevStep,
  onNextStep,
  isPlaying,
  onTogglePlay,
  steps
}) {
  const [cpuHistory, setCpuHistory] = useState(Array(15).fill(25));
  const [requestHistory, setRequestHistory] = useState(Array(15).fill(100));
  const [activePackets, setActivePackets] = useState([]);
  const [cfLatency, setCfLatency] = useState(200); // ms
  const [scalingActive, setScalingActive] = useState(false);
  const [ecs1State, setEcs1State] = useState('healthy'); // healthy | failed | booting
  const [az1Active, setAz1Active] = useState(true);

  // Generate unique IDs for SVG animations
  const svgRef = useRef(null);

  // Map step explanations
  const currentStepInfo = steps[deployStep] || {
    title: "System Idle",
    desc: "Application is in idle state. Click 'Deploy Application' in the top-right console to orchestrate the production deployment pipeline."
  };

  // Monitor Metric updates loop (simulates live CloudWatch telemetry)
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Calculate target CPU based on traffic, failures, and scaling
      let targetCpu = 25;
      if (failures.highCpu) {
        targetCpu = 95;
      } else if (failures.ddos) {
        targetCpu = 92;
      } else if (failures.memoryLeak) {
        targetCpu = 88;
      } else if (failures.internetFailure) {
        targetCpu = 5;
      } else {
        // Base CPU by traffic
        if (trafficRate === 100) targetCpu = 20 + Math.random() * 8;
        else if (trafficRate === 1000) targetCpu = 40 + Math.random() * 10;
        else if (trafficRate === 10000) targetCpu = 68 + Math.random() * 12;
        else if (trafficRate === 100000) targetCpu = 89 + Math.random() * 6;
      }

      // Auto scaling state modifications
      if (deployStep >= 14 || trafficRate >= 10000) {
        setScalingActive(true);
        // Scaling redistributes traffic, lowering individual CPU
        if (!failures.highCpu && !failures.ddos) {
          targetCpu = targetCpu * 0.75;
        }
      } else {
        setScalingActive(false);
      }

      // Append CPU History
      setCpuHistory((prev) => {
        const next = [...prev.slice(1), Math.round(targetCpu)];
        return next;
      });

      // 2. Calculate requests/sec telemetry metric
      let targetReq = trafficRate;
      if (failures.internetFailure) {
        targetReq = 0;
      } else if (failures.ddos) {
        targetReq = trafficRate * 3.5; // DDoS flood
      }

      // Append Request History
      setRequestHistory((prev) => {
        const next = [...prev.slice(1), Math.round(targetReq)];
        return next;
      });

      // 3. Update S3/CloudFront Latency Step
      if (deployStep >= 9) {
        setCfLatency((prev) => {
          // Drops globally to 15ms
          const target = 15;
          if (prev > target) return Math.max(target, prev - 45);
          return target;
        });
      } else {
        setCfLatency(200);
      }

      // 4. Update EC2 Failure State (Step 15)
      if (deployStep === 15) {
        setEcs1State('failed');
        // Terminate and Boot loop simulator
        setTimeout(() => {
          setEcs1State('booting');
          setTimeout(() => {
            setEcs1State('healthy');
          }, 3000);
        }, 3000);
      } else {
        setEcs1State('healthy');
      }

      // 5. Update AZ Failure State (Step 16 or fault override)
      if (deployStep === 16 || failures.azFailure) {
        setAz1Active(false);
      } else {
        setAz1Active(true);
      }

    }, 1000);

    return () => clearInterval(interval);
  }, [trafficRate, failures, deployStep]);

  // Generate packet routes dynamically
  useEffect(() => {
    if (failures.internetFailure) {
      setActivePackets([]);
      return;
    }

    // Determine what packets are flying based on the active deployStep
    let packets = [];

    // Helper to push packet config
    const addPacket = (from, to, type = 'default', speed = '2.5s') => {
      packets.push({ from, to, type, speed });
    };

    if (failures.ddos) {
      // Flood WAF and ALB with malicious red packets
      for (let i = 0; i < 4; i++) {
        addPacket('route53', 'waf', 'blocked', '1s');
        addPacket('waf', 'alb', 'blocked', '1s');
      }
    }

    if (deployStep === 0) {
      // Steady state traffic flow if already completed deployment
      if (currentScenario === 'netflix') {
        addPacket('route53', 'waf', 'default');
        addPacket('waf', 'alb', 'default');
        if (ecs1State === 'healthy' && az1Active) addPacket('alb', 'ecs_1', 'default');
        addPacket('alb', 'ecs_2', 'default');
        addPacket('alb', 'ecs_3', 'default');
        if (scalingActive) addPacket('alb', 'ecs_4', 'default');
        addPacket('ecs_2', 'redis', 'default');
        addPacket('redis', 'rds', 'query');
      } else if (currentScenario === 'banking') {
        addPacket('route53', 'waf', 'default');
        addPacket('waf', 'igw', 'default');
        addPacket('igw', 'alb', 'default');
        if (az1Active) {
          addPacket('alb', 'ec2_1', 'default');
          addPacket('ec2_1', 'rds_primary', 'query');
        }
        addPacket('alb', 'ec2_2', 'default');
        if (failures.azFailure || !az1Active) {
          // Route around dead zone
          addPacket('ec2_2', 'rds_standby', 'query'); // failed over
        } else {
          addPacket('ec2_2', 'rds_primary', 'query');
          addPacket('rds_primary', 'rds_standby', 'default');
        }
      } else {
        // Chatbot
        addPacket('client', 'api_gateway', 'default');
        addPacket('api_gateway', 'lambda_chat', 'default');
        addPacket('lambda_chat', 'dynamodb', 'query');
        addPacket('lambda_chat', 'sqs_queue', 'default');
        addPacket('sqs_queue', 'lambda_worker', 'default');
      }
    } else {
      // Step-specific packet routing
      switch (deployStep) {
        case 1:
          addPacket('dev', 'github', 'default', '1.5s');
          break;
        case 2:
          addPacket('github', 'github_actions', 'default', '1.5s');
          addPacket('github_actions', 'ecr', 'default', '1.5s');
          break;
        case 4:
          addPacket('waf', 'alb', 'default');
          if (ecs1State === 'healthy') addPacket('alb', 'ecs_1', 'default');
          addPacket('alb', 'ecs_2', 'default');
          addPacket('alb', 'ecs_3', 'default');
          break;
        case 5:
          addPacket('route53', 'waf', 'allowed');
          addPacket('waf', 'alb', 'allowed');
          break;
        case 7:
          if (currentScenario === 'netflix') {
            addPacket('ecs_1', 'redis', 'query');
            addPacket('ecs_1', 'rds', 'query');
          } else if (currentScenario === 'banking') {
            addPacket('ec2_1', 'rds_primary', 'query');
          } else {
            addPacket('lambda_chat', 'dynamodb', 'query');
          }
          break;
        case 8:
          if (currentScenario === 'netflix') {
            addPacket('ecs_2', 'redis', 'cache_hit', '1.2s');
          } else if (currentScenario === 'banking') {
            addPacket('ec2_2', 'redis_cache', 'cache_hit', '1.2s');
          }
          break;
        case 9:
          addPacket('cloudfront', 's3_media', 'upload', '1.5s');
          break;
        case 10:
          addPacket('route53', 'waf', 'default');
          break;
        case 11:
          addPacket('s3_media', 'lambda_resize', 'upload');
          addPacket('lambda_resize', 's3_media', 'cache_hit');
          break;
        case 12:
          if (currentScenario === 'netflix') {
            addPacket('ecs_1', 'sns', 'default');
            addPacket('sns', 'slack', 'notification');
            addPacket('sns', 'email', 'notification');
          } else if (currentScenario === 'chatbot') {
            addPacket('lambda_worker', 'sns', 'default');
            addPacket('sns', 'sms_admin', 'notification');
          }
          break;
        case 14:
          addPacket('alb', 'ecs_1', 'blocked', '1s');
          addPacket('alb', 'ecs_2', 'blocked', '1s');
          addPacket('alb', 'ecs_3', 'blocked', '1s');
          if (scalingActive) addPacket('alb', 'ecs_4', 'allowed');
          break;
        case 15:
          // ECS A/Instance 1 fails, packets fail, routes to B & C
          addPacket('alb', 'ecs_1', 'blocked', '1s');
          addPacket('alb', 'ecs_2', 'allowed');
          addPacket('alb', 'ecs_3', 'allowed');
          break;
        case 16:
          // AZ failover
          addPacket('alb', 'ec2_1', 'blocked', '1s');
          addPacket('alb', 'ec2_2', 'allowed');
          break;
        default:
          // Fallback to active general nodes
          break;
      }
    }

    setActivePackets(packets);
  }, [deployStep, currentScenario, failures, ecs1State, az1Active, scalingActive]);

  // Convert histories to SVG path string for mini monitoring charts
  const makeSvgPath = (historyData, maxVal) => {
    const width = 200;
    const height = 50;
    const pointsCount = historyData.length;
    const stepX = width / (pointsCount - 1);
    
    return historyData.map((val, idx) => {
      const x = idx * stepX;
      // Invert Y since SVG y=0 is top
      const percentage = Math.min(1, Math.max(0, val / maxVal));
      const y = height - (percentage * (height - 8)) - 4;
      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  // Helper to resolve node icons dynamically
  const getNodeIcon = (node) => {
    const service = scenarioConfig.nodes.find(n => n.id === node.id);
    if (!service) return Icons.HelpCircle;

    if (node.id === 'ecs_1' && ecs1State === 'failed') return Icons.ServerCrash;
    
    switch (service.serviceKey) {
      case 'github': return Icons.GitBranch;
      case 'docker': return Icons.Container;
      case 'route53': return Icons.Network;
      case 'cloudfront': return Icons.Globe;
      case 's3': return Icons.HardDrive;
      case 'lambda': return Icons.Zap;
      case 'waf': return Icons.ShieldAlert;
      case 'alb': return Icons.Split;
      case 'redis': return Icons.Cpu; // represents cache/processor
      case 'rds': return Icons.Database;
      case 'dynamodb': return Icons.DatabaseZap || Icons.Database;
      case 'sns': return Icons.Bell;
      case 'ec2': return Icons.Server;
      default: return Icons.Layers;
    }
  };

  // Determine active highlight step for nodes
  const isNodeHighlighted = (nodeId) => {
    if (deployStep === 0) return false;
    switch (deployStep) {
      case 1: return nodeId === 'dev' || nodeId === 'github';
      case 2: return nodeId === 'github' || nodeId === 'github_actions' || nodeId === 'ecr';
      case 3: return nodeId.startsWith('ecs') || nodeId.startsWith('ec2_');
      case 4: return nodeId === 'alb';
      case 5: return nodeId === 'waf';
      case 6: return false; // VPC highlighting
      case 7: return nodeId === 'rds' || nodeId === 'rds_primary';
      case 8: return nodeId === 'redis' || nodeId === 'redis_cache';
      case 9: return nodeId === 's3_media' || nodeId === 'cloudfront';
      case 10: return nodeId === 'route53';
      case 11: return nodeId === 'lambda_resize';
      case 12: return nodeId === 'sns' || nodeId === 'slack' || nodeId === 'email' || nodeId === 'sms_admin';
      case 13: return false; // Monitoring highlight
      case 14: return nodeId === 'ecs_4';
      case 15: return nodeId === 'ecs_1' || nodeId === 'ec2_1';
      case 16: return nodeId === 'az_1' || nodeId === 'rds_standby';
      default: return false;
    }
  };

  // Compute node health colors
  const getNodeHealthClass = (node) => {
    if (node.id === 'ecs_1' && ecs1State === 'failed') return 'failed';
    if (node.id === 'ecs_1' && ecs1State === 'booting') return 'warning';
    
    if (failures.dbDown && (node.id === 'rds' || node.id === 'rds_primary' || node.id === 'dynamodb')) {
      return 'failed';
    }

    if (failures.azFailure && node.az === 1) {
      return 'failed';
    }

    if (failures.highCpu && (node.serviceKey === 'ec2' || node.scaleGroup === 'ecs')) {
      return 'warning';
    }

    if (isNodeHighlighted(node.id)) {
      return 'active-deploy';
    }

    if (deployStep > 3 && (node.serviceKey === 'ec2' || node.scaleGroup === 'ecs')) {
      return 'healthy';
    }

    if (deployStep > 7 && (node.serviceKey === 'rds' || node.serviceKey === 'dynamodb' || node.serviceKey === 'redis')) {
      return 'healthy';
    }

    return '';
  };

  return (
    <main className="dashboard-main">
      {/* 1. Global Alert Banner on Active Failure */}
      {(failures.dbDown || failures.azFailure || failures.internetFailure || failures.ddos) && (
        <div className="failure-alert-banner">
          ⚠️ ALARM: {failures.dbDown && "RDS DATABASE FAILURE "}
          {failures.azFailure && "AVAILABILITY ZONE 1 POWER FAILURE "}
          {failures.internetFailure && "ISP FIBER CONNECTION CUT "}
          {failures.ddos && "L7 DDOS FLOOD IN PROGRESS "}
          DETECTED
        </div>
      )}

      {/* 2. Left Side: CloudWatch Live Monitor */}
      <div className="monitoring-widget">
        <div className="widget-title">
          <Icons.Activity size={14} />
          <span className="hud-text">CloudWatch Metrics</span>
        </div>

        <div className="chart-wrapper">
          <div className="chart-label">
            <span>CPU Utilization</span>
            <span className={failures.highCpu || failures.ddos ? 'glow-red-text' : 'glow-green-text'}>
              {cpuHistory[cpuHistory.length - 1]}%
            </span>
          </div>
          <svg className="chart-svg">
            <path
              d={makeSvgPath(cpuHistory, 100)}
              fill="none"
              stroke={failures.highCpu || failures.ddos ? '#e50914' : '#10b981'}
              strokeWidth="2"
            />
          </svg>
        </div>

        <div className="chart-wrapper">
          <div className="chart-label">
            <span>Inbound Requests</span>
            <span className={failures.ddos ? 'glow-red-text' : 'glow-green-text'}>
              {requestHistory[requestHistory.length - 1].toLocaleString()}/s
            </span>
          </div>
          <svg className="chart-svg">
            <path
              d={makeSvgPath(requestHistory, trafficRate * 4)}
              fill="none"
              stroke={failures.ddos ? '#e50914' : '#3b82f6'}
              strokeWidth="2"
            />
          </svg>
        </div>

        <div className="chart-label" style={{ marginTop: '4px' }}>
          <span>CF Edge Latency:</span>
          <span className={cfLatency > 100 ? 'glow-red-text' : 'glow-green-text'} style={{ fontFamily: 'var(--font-mono)' }}>
            {cfLatency}ms
          </span>
        </div>

        {(failures.highCpu || failures.ddos || failures.dbDown || failures.azFailure) && (
          <div className="chart-alarm-banner">
            🚨 OUTAGE DETECTED
          </div>
        )}
      </div>

      {/* 3. Center: Interactive SVG Cloud Topology Canvas */}
      <div className="canvas-container">
        <div className="canvas-viewport" id="sim-viewport">
          
          {/* Faint Dotted World Map Background (Direct Step 9 Visual support) */}
          <svg className="world-map-svg" viewBox="0 0 1000 500" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1">
            {/* Simple outlines of continents as grid nodes */}
            <circle cx="200" cy="180" r="10" />
            <circle cx="220" cy="170" r="15" />
            <circle cx="250" cy="220" r="12" /> {/* US */}
            <circle cx="550" cy="160" r="18" />
            <circle cx="590" cy="180" r="10" />
            <circle cx="510" cy="150" r="12" /> {/* Europe */}
            <circle cx="780" cy="280" r="14" />
            <circle cx="760" cy="240" r="8" /> {/* India / Asia */}
            <circle cx="350" cy="380" r="15" /> {/* SA */}
            <circle cx="850" cy="380" r="10" /> {/* Australia */}
            
            {/* World connections */}
            <path d="M 220 170 Q 365 160, 510 150" strokeDasharray="3" />
            <path d="M 510 150 Q 635 195, 760 240" strokeDasharray="3" />
            <path d="M 760 240 Q 490 205, 220 170" strokeDasharray="3" />

            {/* Edge Node Pulses if S3 upload triggered (Step 9) */}
            {deployStep >= 9 && (
              <>
                {/* US Edge */}
                <circle cx="250" cy="220" r="3" fill="#e50914" />
                <circle cx="250" cy="220" r="10" fill="none" stroke="#e50914" className="map-pulse-node" />
                <text x="230" y="245" fill="#9ca3af" fontSize="9" fontFamily="var(--font-mono)">US-EAST (15ms)</text>
                
                {/* Europe Edge */}
                <circle cx="510" cy="150" r="3" fill="#e50914" />
                <circle cx="510" cy="150" r="10" fill="none" stroke="#e50914" className="map-pulse-node" />
                <text x="490" y="135" fill="#9ca3af" fontSize="9" fontFamily="var(--font-mono)">EU-WEST (18ms)</text>
                
                {/* India Edge */}
                <circle cx="760" cy="240" r="3" fill="#e50914" />
                <circle cx="760" cy="240" r="10" fill="none" stroke="#e50914" className="map-pulse-node" />
                <text x="735" y="265" fill="#9ca3af" fontSize="9" fontFamily="var(--font-mono)">AP-SOUTH (12ms)</text>
              </>
            )}
          </svg>

          {/* Render Visual Boundary Containers (VPC, AZ, Subnets) */}
          {scenarioConfig.nodes.filter(n => n.type === 'boundary').map(box => {
            // Check dynamic failures
            const isDimmed = failures.azFailure && box.id === 'az_1';
            const isActive = deployStep >= 6 && box.id === 'vpc';
            
            return (
              <div 
                key={box.id}
                className={`boundary-box ${box.id}-box ${isActive ? 'active' : ''}`}
                style={{
                  left: box.x,
                  top: box.y,
                  width: box.w,
                  height: box.h,
                  opacity: isDimmed ? 0.25 : 1,
                  borderWidth: box.id === 'vpc' ? '2px' : '1px'
                }}
              >
                <span className="boundary-label">{box.name}</span>
              </div>
            );
          })}

          {/* SVG Connector Lines Layer */}
          <svg className="svg-connections-layer" ref={svgRef}>
            <defs>
              <filter id="glow-red" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <filter id="glow-green" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {scenarioConfig.connections.map((conn, idx) => {
              const fromNode = scenarioConfig.nodes.find(n => n.id === conn.from);
              const toNode = scenarioConfig.nodes.find(n => n.id === conn.to);

              if (!fromNode || !toNode || fromNode.hidden || toNode.hidden) return null;
              
              // Skip dynamic scaling connections if scaled EC2 is inactive
              if (conn.isDynamicScale && !scalingActive) return null;
              if (conn.from === 'ecs_1' && ecs1State === 'failed' && deployStep === 15) return null;

              // Routing math (Center of Node A to Center of Node B)
              const x1 = fromNode.x + 30;
              const y1 = fromNode.y + 30;
              const x2 = toNode.x + 30;
              const y2 = toNode.y + 30;

              // Determine smooth S-curve coordinates
              const dx = Math.abs(x2 - x1);
              const dy = Math.abs(y2 - y1);
              let pathD = `M ${x1} ${y1} L ${x2} ${y2}`;
              
              if (dx > 40 && dy > 40) {
                // Generate a curved network path
                pathD = `M ${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}`;
              }

              // Determine path stroke colors
              let strokeColor = 'rgba(255, 255, 255, 0.08)';
              if (deployStep > 0) {
                const isActivePath = isNodeHighlighted(fromNode.id) && isNodeHighlighted(toNode.id);
                if (isActivePath) {
                  strokeColor = 'rgba(229, 9, 20, 0.45)';
                }
              }

              // Dim connection lines in AZ-1 during AZ failure
              const isDimmed = failures.azFailure && (fromNode.az === 1 || toNode.az === 1);

              return (
                <g key={idx} style={{ opacity: isDimmed ? 0.15 : 1 }}>
                  {/* Underlay Static Line */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="2"
                    className="conn-path"
                  />
                </g>
              );
            })}

            {/* Dynamic Animated Packet Circles (Flying Packets) */}
            {activePackets.map((pkt, idx) => {
              const fromNode = scenarioConfig.nodes.find(n => n.id === pkt.from);
              const toNode = scenarioConfig.nodes.find(n => n.id === pkt.to);

              if (!fromNode || !toNode || fromNode.hidden || toNode.hidden) return null;

              const x1 = fromNode.x + 30;
              const y1 = fromNode.y + 30;
              const x2 = toNode.x + 30;
              const y2 = toNode.y + 30;

              // Generate Bezier matching exact path layout
              const dx = Math.abs(x2 - x1);
              const dy = Math.abs(y2 - y1);
              let pathD = `M ${x1} ${y1} L ${x2} ${y2}`;
              if (dx > 40 && dy > 40) {
                pathD = `M ${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}`;
              }

              // Determine Packet Glow & Color properties
              let packetColor = '#00ffff'; // default blue
              let glowFilter = '';
              
              if (pkt.type === 'blocked' || failures.dbDown && (pkt.to === 'rds' || pkt.to === 'rds_primary')) {
                packetColor = '#e50914'; // red block
                glowFilter = 'url(#glow-red)';
              } else if (pkt.type === 'allowed' || pkt.type === 'cache_hit') {
                packetColor = '#10b981'; // green allow/hit
                glowFilter = 'url(#glow-green)';
              } else if (pkt.type === 'notification') {
                packetColor = '#a855f7'; // purple notification fanout
              }

              // Offset path animation timing for continuous streams
              const delay = `${(idx * 0.4).toFixed(1)}s`;

              return (
                <circle 
                  key={`pkt-${idx}`} 
                  r={pkt.type === 'blocked' ? 3.5 : 4} 
                  fill={packetColor} 
                  filter={glowFilter}
                >
                  <animateMotion
                    dur={pkt.speed || '2.5s'}
                    repeatCount="indefinite"
                    path={pathD}
                    begin={delay}
                  />
                </circle>
              );
            })}
          </svg>

          {/* Architecture Nodes Element Overlay */}
          {scenarioConfig.nodes.filter(n => n.type !== 'boundary').map(node => {
            const Icon = getNodeIcon(node);
            const isSelected = selectedService === node.serviceKey;
            
            // Check dynamic failure dimming
            const isDimmed = failures.azFailure && node.az === 1;

            if (node.hidden && !scalingActive) return null;

            return (
              <div
                key={node.id}
                className={`arch-node ${getNodeHealthClass(node)} ${isSelected ? 'selected' : ''}`}
                style={{
                  left: node.x,
                  top: node.y,
                  opacity: isDimmed ? 0.22 : 1,
                  pointerEvents: isDimmed ? 'none' : 'auto'
                }}
                onClick={() => onSelectService(node.serviceKey)}
              >
                {/* Specific Subnet Badge */}
                {node.subnet && (
                  <span style={{ 
                    position: 'absolute', 
                    top: '-6px', 
                    background: '#0d0d0d', 
                    border: '1px solid rgba(255,255,255,0.1)', 
                    fontSize: '0.5rem', 
                    padding: '1px 3px', 
                    borderRadius: '3px',
                    fontFamily: 'var(--font-mono)'
                  }}>
                    {node.subnet}
                  </span>
                )}

                <Icon className="node-icon" />
                <span className="node-label">{node.name}</span>

                {/* Simulated Compute metrics (CPU / Memory / Network dials) */}
                {(node.serviceKey === 'ec2' || node.id.startsWith('ecs_')) && !isDimmed && (
                  <div className="node-telemetry-dials">
                    <div className="dial-row" style={{ color: failures.highCpu || failures.ddos ? '#f87171' : '#f3f4f6' }}>
                      <span>CPU:</span>
                      <span className="dial-val">
                        {node.id === 'ecs_1' && ecs1State === 'failed' 
                          ? '0' 
                          : node.id === 'ecs_1' && ecs1State === 'booting'
                            ? 'BOOT'
                            : failures.highCpu 
                              ? '95%' 
                              : failures.ddos 
                                ? '92%' 
                                : trafficRate === 100 
                                  ? '15%' 
                                  : trafficRate === 1000 
                                    ? '42%' 
                                    : trafficRate === 10000 
                                      ? '68%' 
                                      : '89%'}
                      </span>
                    </div>
                    <div className="dial-row">
                      <span>MEM:</span>
                      <span className="dial-val">
                        {node.id === 'ecs_1' && ecs1State === 'failed' 
                          ? '0' 
                          : failures.memoryLeak 
                            ? '98%' 
                            : '60%'}
                      </span>
                    </div>
                    <div className="dial-row" style={{ color: '#60a5fa' }}>
                      <span>NET:</span>
                      <span className="dial-val">
                        {node.id === 'ecs_1' && ecs1State === 'failed' 
                          ? '0' 
                          : trafficRate === 100 
                            ? '0.1G' 
                            : trafficRate === 1000 
                              ? '1.2G' 
                              : trafficRate === 10000 
                                ? '4.8G' 
                                : '9.5G'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Right Side: Deployment Walkthrough steps assistant */}
      <div className="deploy-steps-widget">
        <div className="step-header">
          <span className="step-title">Deploy Console</span>
          <span className="step-progress-indicator">
            {deployStep === 0 ? "IDLE" : `STEP ${deployStep}/${totalSteps}`}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <h4 className="hud-text" style={{ fontSize: '0.72rem', color: '#fff' }}>
            {currentStepInfo.title}
          </h4>
          <p className="step-body-desc">
            {currentStepInfo.desc}
          </p>
        </div>

        <div className="step-controls">
          <button 
            className="step-btn" 
            onClick={onPrevStep} 
            disabled={deployStep <= 1}
          >
            Prev Step
          </button>
          
          <button 
            className="step-btn step-play-pause-btn" 
            onClick={onTogglePlay}
            disabled={deployStep === 0 || deployStep === totalSteps}
          >
            {isPlaying ? 'Pause Auto' : 'Play Auto'}
          </button>

          <button 
            className="step-btn" 
            onClick={onNextStep} 
            disabled={deployStep >= totalSteps || deployStep === 0}
          >
            Next Step
          </button>
        </div>
      </div>
    </main>
  );
}
