import React from 'react';
import { ShieldAlert, Zap, WifiOff, Cpu, Database, CloudLightning } from 'lucide-react';

export default function ControlDock({
  trafficRate,
  onChangeTraffic,
  failures,
  onToggleFailure
}) {
  const handleSliderChange = (e) => {
    const val = parseInt(e.target.value, 10);
    // Maps 0->100, 1->1000, 2->10000, 3->100000
    const rates = [100, 1000, 10000, 100000];
    onChangeTraffic(rates[val]);
  };

  const getSliderIndex = () => {
    const rates = [100, 1000, 10000, 100000];
    const index = rates.indexOf(trafficRate);
    return index !== -1 ? index : 0;
  };

  return (
    <footer className="control-dock">
      <div className="control-dock-section">
        <span className="control-dock-title">Live Traffic Controller</span>
        <div className="slider-container">
          <input 
            type="range" 
            min="0" 
            max="3" 
            step="1"
            value={getSliderIndex()}
            onChange={handleSliderChange}
            className="traffic-slider"
            aria-label="Simulated traffic rate"
          />
          <span className="slider-val glow-red-text">
            {trafficRate.toLocaleString()} rps
          </span>
        </div>
      </div>

      <div className="control-dock-section" style={{ flex: 1, maxWidth: '520px' }}>
        <span className="control-dock-title" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <ShieldAlert size={12} /> Fault Injection Console
        </span>
        <div className="failure-buttons-grid">
          <button 
            className={`btn-failure ${failures.dbDown ? 'active' : ''}`}
            onClick={() => onToggleFailure('dbDown')}
            title="Simulate RDS database cluster crash"
          >
            <Database size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
            Database Down
          </button>

          <button 
            className={`btn-failure ${failures.azFailure ? 'active' : ''}`}
            onClick={() => onToggleFailure('azFailure')}
            title="Simulate Availability Zone 1 power grid failure"
          >
            <Zap size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
            AZ Failure
          </button>

          <button 
            className={`btn-failure ${failures.internetFailure ? 'active' : ''}`}
            onClick={() => onToggleFailure('internetFailure')}
            title="Simulate upstream ISP/Internet fiber cut"
          >
            <WifiOff size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
            Internet Down
          </button>

          <button 
            className={`btn-failure ${failures.highCpu ? 'active' : ''}`}
            onClick={() => onToggleFailure('highCpu')}
            title="Trigger CPU thrashing on instances"
          >
            <Cpu size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
            High CPU (95%)
          </button>

          <button 
            className={`btn-failure ${failures.memoryLeak ? 'active' : ''}`}
            onClick={() => onToggleFailure('memoryLeak')}
            title="Trigger memory leak / out of memory loop"
          >
            <CloudLightning size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
            Memory Leak
          </button>

          <button 
            className={`btn-failure ${failures.ddos ? 'active' : ''}`}
            onClick={() => onToggleFailure('ddos')}
            title="Trigger Layer 7 Distributed Denial of Service (DDoS)"
          >
            <ShieldAlert size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
            DDoS Attack
          </button>
        </div>
      </div>
    </footer>
  );
}
