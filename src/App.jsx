import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ControlDock from './components/ControlDock';
import ServicePanel from './components/ServicePanel';

import { servicesData } from './data/servicesData';
import { scenariosData } from './data/scenariosData';

// Detailed descriptions for the 16 steps of the deployment pipeline
const deployStepsData = {
  1: {
    title: "1. Developer Push",
    desc: "A developer commits code and pushes changes to the GitHub repository. GitHub triggers a webhook payload notifying the CI/CD pipeline."
  },
  2: {
    title: "2. CI/CD Pipeline Run",
    desc: "GitHub Actions detects the push, runs automated test suites, compiles a secure Docker container, and uploads it to Amazon Elastic Container Registry (ECR)."
  },
  3: {
    title: "3. Infrastructure Launch",
    desc: "The container service initializes compute nodes sequentially inside an Auto Scaling Group boundary. Live telemetry monitors CPU and memory dials."
  },
  4: {
    title: "4. Load Balancer Routing",
    desc: "An Application Load Balancer (ALB) registers target instances. Incoming web traffic from the client is balanced in round-robin fashion."
  },
  5: {
    title: "5. Security Firewall Check",
    desc: "An AWS WAF Web ACL inspects payloads in front of the ALB. Legitimate requests pass (green) while malicious or bad requests are blocked (red)."
  },
  6: {
    title: "6. VPC Subnet Isolation",
    desc: "Virtual Private Cloud (VPC) subnets isolate nodes. Public subnets host the public ALB, while private subnets isolate compute nodes and databases."
  },
  7: {
    title: "7. Database Transaction",
    desc: "Compute servers issue relational database transactions (e.g. SELECT *) to the RDS database node, querying database records securely."
  },
  8: {
    title: "8. In-Memory Cache Lookup",
    desc: "Frequent database read queries are cached in ElastiCache Redis. Cache hits return instantly, shielding the primary database from read spikes."
  },
  9: {
    title: "9. Asset Storage & CDN Caching",
    desc: "Static web assets upload to an S3 Bucket. CloudFront CDNs cache images globally at edge locations (US, EU, India), dropping latency to 15ms."
  },
  10: {
    title: "10. Route53 DNS Resolution",
    desc: "A browser query for cloudflow.io goes to Route53, which resolves the IP address and redirects the user's browser directly to the Load Balancer."
  },
  11: {
    title: "11. Serverless Operations",
    desc: "Uploading files to S3 triggers an event that invokes an AWS Lambda function. Lambda runs code to process/resize the files without standard servers."
  },
  12: {
    title: "12. SNS Notification Broadcast",
    desc: "A successful deployment event publishes to an SNS topic, broadcasting alerts to Slack Webhooks and SMTP Email relays in parallel."
  },
  13: {
    title: "13. CloudWatch Telemetry Monitoring",
    desc: "All logs, requests, and metrics stream to CloudWatch. Alarms flash if performance limits are exceeded, keeping operations teams updated."
  },
  14: {
    title: "14. Auto Scaling In Action",
    desc: "Simulating high request spikes. The Auto Scaling Group boundary expands, booting a 4th container node and dividing CPU load evenly."
  },
  15: {
    title: "15. Health Self-Healing Recovery",
    desc: "A compute node experiences a software crash. Health checks fail, the bad node is automatically terminated, and a healthy one boots up."
  },
  16: {
    title: "16. Multi-AZ Outage Failover",
    desc: "An Availability Zone experiences a major grid failure and dims. The ALB and RDS fail over instantly, routing all active traffic to AZ-2 nodes."
  }
};

export default function App() {
  const [currentScenario, setCurrentScenario] = useState('netflix');
  const [deployStep, setDeployStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trafficRate, setTrafficRate] = useState(1000);
  const [selectedService, setSelectedService] = useState(null);
  
  // Failure simulation state overrides
  const [failures, setFailures] = useState({
    dbDown: false,
    azFailure: false,
    internetFailure: false,
    highCpu: false,
    memoryLeak: false,
    ddos: false
  });

  const totalSteps = 16;
  const scenarioConfig = scenariosData[currentScenario];

  // Auto-play state machine logic
  useEffect(() => {
    let timer = null;
    if (isPlaying && deployStep > 0 && deployStep < totalSteps) {
      timer = setInterval(() => {
        setDeployStep((prev) => {
          if (prev >= totalSteps) {
            setIsPlaying(false);
            return totalSteps;
          }
          return prev + 1;
        });
      }, 2500); // 2.5 second delay per step as requested
    } else if (deployStep === totalSteps) {
      setIsPlaying(false);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, deployStep]);

  // Restart scenario or change active mode
  const handleChangeScenario = (scenarioKey) => {
    setCurrentScenario(scenarioKey);
    setDeployStep(0);
    setIsPlaying(false);
    setSelectedService(null);
    setFailures({
      dbDown: false,
      azFailure: false,
      internetFailure: false,
      highCpu: false,
      memoryLeak: false,
      ddos: false
    });
    setTrafficRate(1000);
  };

  const handleStartDeploy = () => {
    setSelectedService(null);
    setDeployStep(1);
    setIsPlaying(true);
    // Reset overriding failures on deploy start
    setFailures({
      dbDown: false,
      azFailure: false,
      internetFailure: false,
      highCpu: false,
      memoryLeak: false,
      ddos: false
    });
  };

  const handleTogglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handlePrevStep = () => {
    setIsPlaying(false);
    setDeployStep((prev) => Math.max(1, prev - 1));
  };

  const handleNextStep = () => {
    setIsPlaying(false);
    setDeployStep((prev) => Math.min(totalSteps, prev + 1));
  };

  const handleToggleFailure = (failureKey) => {
    setFailures((prev) => {
      const updated = { ...prev, [failureKey]: !prev[failureKey] };
      
      // Mutual exclusion logic for logical rendering
      if (failureKey === 'internetFailure' && updated.internetFailure) {
        updated.ddos = false; // Internet cuts off DDoS traffic
      }
      if (failureKey === 'ddos' && updated.ddos) {
        updated.internetFailure = false;
      }
      return updated;
    });
  };

  return (
    <div className="app-container">
      {/* Top Header Panel */}
      <Navbar 
        currentScenario={currentScenario}
        onChangeScenario={handleChangeScenario}
        deployStep={deployStep}
        totalSteps={totalSteps}
        onStartDeploy={handleStartDeploy}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        scenarios={scenariosData}
      />

      {/* Main Core Dashboard View */}
      <Dashboard
        currentScenario={currentScenario}
        scenarioConfig={scenarioConfig}
        deployStep={deployStep}
        totalSteps={totalSteps}
        trafficRate={trafficRate}
        failures={failures}
        selectedService={selectedService}
        onSelectService={setSelectedService}
        onPrevStep={handlePrevStep}
        onNextStep={handleNextStep}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        steps={deployStepsData}
      />

      {/* Floating Bottom Console Dock */}
      <ControlDock
        trafficRate={trafficRate}
        onChangeTraffic={setTrafficRate}
        failures={failures}
        onToggleFailure={handleToggleFailure}
      />

      {/* Slide-out Documentation Sidebar */}
      <ServicePanel
        serviceKey={selectedService}
        serviceData={servicesData[selectedService]}
        onClose={() => setSelectedService(null)}
      />
    </div>
  );
}
