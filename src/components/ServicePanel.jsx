import React, { useState } from 'react';
import * as Icons from 'lucide-react';

export default function ServicePanel({ serviceKey, serviceData, onClose }) {
  const [openQuestionIndex, setOpenQuestionIndex] = useState(null);

  if (!serviceKey || !serviceData) return null;

  // Dynamically fetch the matching Lucide icon
  const IconComponent = Icons[serviceData.icon] || Icons.HelpCircle;

  const toggleAccordion = (index) => {
    setOpenQuestionIndex(openQuestionIndex === index ? null : index);
  };

  return (
    <aside className={`service-info-panel ${serviceKey ? 'open' : ''}`}>
      <div className="panel-header">
        <div className="panel-title">
          <IconComponent className="glow-red-text" size={24} />
          <span>{serviceData.name}</span>
        </div>
        <button className="panel-close-btn" onClick={onClose} aria-label="Close panel">
          <Icons.X size={20} />
        </button>
      </div>

      <div className="panel-content">
        <div className="panel-section">
          <span className="panel-section-title">Category</span>
          <p className="hud-text" style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 'bold' }}>
            {serviceData.category || "AWS Cloud Infrastructure"}
          </p>
        </div>

        <div className="panel-section">
          <span className="panel-section-title">What is it?</span>
          <p className="panel-description">{serviceData.summary}</p>
        </div>

        <div className="panel-section">
          <span className="panel-section-title">Use Cases</span>
          <ul className="panel-list">
            {serviceData.useCases.map((useCase, index) => (
              <li key={index} className="panel-list-item">{useCase}</li>
            ))}
          </ul>
        </div>

        <div className="panel-section">
          <span className="panel-section-title">Pricing Model</span>
          <div className="panel-pricing-box">
            <Icons.DollarSign size={14} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'text-bottom' }} />
            {serviceData.pricing}
          </div>
        </div>

        <div className="panel-section">
          <span className="panel-section-title">When to Use</span>
          <p className="panel-description" style={{ borderLeft: '3px solid var(--primary-red)', paddingLeft: '10px', fontStyle: 'italic' }}>
            {serviceData.whenToUse}
          </p>
        </div>

        <div className="panel-section">
          <span className="panel-section-title">Best Practices</span>
          <ul className="panel-list">
            {serviceData.bestPractices.map((bp, index) => (
              <li key={index} className="panel-list-item" style={{ color: '#a7f3d0' }}>
                {bp}
              </li>
            ))}
          </ul>
        </div>

        <div className="panel-section" style={{ background: 'rgba(229, 9, 20, 0.05)', padding: '12px', borderRadius: '6px', border: '1px solid rgba(229, 9, 20, 0.15)' }}>
          <span className="panel-section-title" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Icons.Building size={12} />
            Real Production Example
          </span>
          <p className="panel-description" style={{ fontSize: '0.82rem', marginTop: '4px' }}>
            {serviceData.productionExample}
          </p>
        </div>

        {serviceData.interviewQuestions && serviceData.interviewQuestions.length > 0 && (
          <div className="panel-section">
            <span className="panel-section-title">Production Interview Q&A</span>
            <div className="accordion">
              {serviceData.interviewQuestions.map((qna, index) => {
                const isOpen = openQuestionIndex === index;
                return (
                  <div key={index} className="accordion-item">
                    <button 
                      className="accordion-header" 
                      onClick={() => toggleAccordion(index)}
                      aria-expanded={isOpen}
                    >
                      <span>{qna.question}</span>
                      {isOpen ? <Icons.ChevronUp size={16} /> : <Icons.ChevronDown size={16} />}
                    </button>
                    {isOpen && (
                      <div className="accordion-content">
                        {qna.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
