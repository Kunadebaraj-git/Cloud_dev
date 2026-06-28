import React from 'react';
import { Play, Pause, RefreshCw, Layers } from 'lucide-react';

export default function Navbar({
  currentScenario,
  onChangeScenario,
  deployStep,
  totalSteps,
  onStartDeploy,
  isPlaying,
  onTogglePlay,
  scenarios
}) {
  return (
    <header className="navbar">
      <div className="logo-section">
        <Layers className="logo-icon glow-red-text" size={24} />
        <span className="logo-text">CLOUDFLOW</span>
        <span className="logo-badge">PROD SIMULATOR v2.4</span>
      </div>

      <div className="nav-controls">
        <div className="scenario-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <span className="hud-text" style={{ fontSize: '0.65rem', color: '#9ca3af' }}>Topology:</span>
          <select 
            className="scenario-selector"
            value={currentScenario}
            onChange={(e) => onChangeScenario(e.target.value)}
            disabled={deployStep > 0 && deployStep < totalSteps}
          >
            {Object.keys(scenarios).map((key) => (
              <option key={key} value={key}>
                {scenarios[key].name}
              </option>
            ))}
          </select>
        </div>

        <button 
          className="btn-deploy"
          onClick={onStartDeploy}
          disabled={deployStep > 0 && deployStep < totalSteps}
          title={deployStep > 0 && deployStep < totalSteps ? "Deployment in progress..." : "Trigger Production Cloud Deploy"}
        >
          <RefreshCw className={`icon ${deployStep > 0 && deployStep < totalSteps ? 'animate-spin' : ''}`} size={16} />
          <span>
            {deployStep === 0 
              ? "Deploy Application" 
              : deployStep === totalSteps 
                ? "Re-Deploy App" 
                : `Deploying (${deployStep}/${totalSteps})`}
          </span>
        </button>

        {deployStep > 0 && deployStep < totalSteps && (
          <button
            className="btn-deploy"
            style={{
              background: isPlaying ? 'rgba(255, 255, 255, 0.1)' : 'var(--color-orange)',
              boxShadow: isPlaying ? 'none' : '0 0 15px var(--color-orange-glow)',
              borderColor: isPlaying ? 'var(--border-light)' : 'var(--color-orange)',
              borderWidth: '1px',
              borderStyle: 'solid',
              padding: '0.6rem 0.9rem'
            }}
            onClick={onTogglePlay}
            title={isPlaying ? "Pause autoplay sequence" : "Resume autoplay sequence"}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          </button>
        )}
      </div>
    </header>
  );
}
