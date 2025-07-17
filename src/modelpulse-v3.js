import React, { useState, useRef, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, ReferenceLine } from 'recharts';
import { BarChart3, AlertTriangle, TrendingUp, Activity, FileText, Clock, CheckCircle, XCircle, AlertCircle, Globe, Grid3X3, Bell, Eye, ArrowUp, ArrowDown, Zap, Shield } from 'lucide-react';
import * as THREE from 'three';

// Sample deployment data for 3D visualization
const deploymentData = [
  { id: 1, name: 'US-East-1', lat: 39.0458, lng: -76.6413, status: 'healthy', latency: 45, throughput: 850, modelType: 'LLM' },
  { id: 2, name: 'EU-West-1', lat: 53.3478, lng: -6.2597, status: 'warning', latency: 72, throughput: 420, modelType: 'Vision' },
  { id: 3, name: 'Asia-Pacific', lat: 35.6762, lng: 139.6503, status: 'healthy', latency: 38, throughput: 920, modelType: 'LLM' },
  { id: 4, name: 'US-West-2', lat: 45.5152, lng: -122.6784, status: 'healthy', latency: 52, throughput: 680, modelType: 'NLP' },
  { id: 5, name: 'EU-Central', lat: 50.1109, lng: 8.6821, status: 'error', latency: 156, throughput: 120, modelType: 'Vision' },
  { id: 6, name: 'Singapore', lat: 1.3521, lng: 103.8198, status: 'healthy', latency: 41, throughput: 750, modelType: 'Edge' }
];

// Enhanced data with timestamps and thresholds
const accuracyData = [
  { x: 30, y: 0.85 }, { x: 32, y: 0.83 }, { x: 34, y: 0.86 }, { x: 36, y: 0.84 },
  { x: 38, y: 0.87 }, { x: 40, y: 0.85 }, { x: 42, y: 0.88 }, { x: 44, y: 0.86 },
  { x: 46, y: 0.89 }, { x: 48, y: 0.87 }, { x: 50, y: 0.90 }, { x: 52, y: 0.88 },
  { x: 54, y: 0.91 }, { x: 56, y: 0.89 }, { x: 58, y: 0.82 }, { x: 60, y: 0.80 }
];

const latencyData = [
  { x: 15, y: 45 }, { x: 15.2, y: 52 }, { x: 15.4, y: 38 }, { x: 15.6, y: 48 },
  { x: 15.8, y: 42 }, { x: 16, y: 55 }, { x: 16.2, y: 35 }, { x: 16.4, y: 49 },
  { x: 16.6, y: 41 }, { x: 16.8, y: 53 }, { x: 17, y: 37 }, { x: 17.2, y: 46 },
  { x: 17.4, y: 44 }, { x: 17.6, y: 61 }, { x: 17.8, y: 68 }, { x: 18, y: 72 }
];

const confidenceData = [
  { x: 33, y: 0.72 }, { x: 35, y: 0.75 }, { x: 37, y: 0.73 }, { x: 39, y: 0.76 },
  { x: 41, y: 0.74 }, { x: 43, y: 0.77 }, { x: 45, y: 0.75 }, { x: 47, y: 0.78 },
  { x: 49, y: 0.76 }, { x: 50, y: 0.79 }
];

const driftData = [
  { x: 5, y: 0.3 }, { x: 5.2, y: 0.25 }, { x: 5.4, y: 0.35 }, { x: 5.6, y: 0.4 },
  { x: 5.8, y: 0.45 }, { x: 6, y: 0.5 }, { x: 6.2, y: 0.35 }, { x: 6.4, y: 0.6 },
  { x: 6.6, y: 0.45 }, { x: 6.8, y: 0.7 }, { x: 7, y: 0.55 }, { x: 7.2, y: 0.8 },
  { x: 7.4, y: 0.65 }, { x: 7.6, y: 0.85 }, { x: 7.8, y: 0.75 }, { x: 8, y: 0.9 }
];

const trainingData = [
  { step: 100, loss: 0.8, accuracy: 0.65, learningRate: 0.001, valLoss: 0.85, valAccuracy: 0.62, forwardTime: 35, backwardTime: 52, forwardMemory: 1.2, backwardMemory: 1.8, forwardGPU: 88, backwardGPU: 82 },
  { step: 200, loss: 0.6, accuracy: 0.72, learningRate: 0.001, valLoss: 0.68, valAccuracy: 0.70, forwardTime: 33, backwardTime: 50, forwardMemory: 1.4, backwardMemory: 1.9, forwardGPU: 89, backwardGPU: 84 },
  { step: 300, loss: 0.45, accuracy: 0.78, learningRate: 0.0008, valLoss: 0.52, valAccuracy: 0.75, forwardTime: 31, backwardTime: 48, forwardMemory: 1.5, backwardMemory: 2.0, forwardGPU: 90, backwardGPU: 85 },
  { step: 400, loss: 0.35, accuracy: 0.83, learningRate: 0.0008, valLoss: 0.42, valAccuracy: 0.80, forwardTime: 30, backwardTime: 47, forwardMemory: 1.6, backwardMemory: 2.0, forwardGPU: 91, backwardGPU: 86 },
  { step: 500, loss: 0.28, accuracy: 0.87, learningRate: 0.0006, valLoss: 0.35, valAccuracy: 0.84, forwardTime: 29, backwardTime: 46, forwardMemory: 1.7, backwardMemory: 2.1, forwardGPU: 91, backwardGPU: 87 },
  { step: 600, loss: 0.22, accuracy: 0.89, learningRate: 0.0006, valLoss: 0.28, valAccuracy: 0.87, forwardTime: 28, backwardTime: 46, forwardMemory: 1.7, backwardMemory: 2.1, forwardGPU: 92, backwardGPU: 87 },
  { step: 700, loss: 0.18, accuracy: 0.91, learningRate: 0.0004, valLoss: 0.24, valAccuracy: 0.88, forwardTime: 28, backwardTime: 46, forwardMemory: 1.8, backwardMemory: 2.1, forwardGPU: 92, backwardGPU: 88 },
  { step: 800, loss: 0.15, accuracy: 0.92, learningRate: 0.0004, valLoss: 0.22, valAccuracy: 0.89, forwardTime: 28, backwardTime: 46, forwardMemory: 1.8, backwardMemory: 2.1, forwardGPU: 92, backwardGPU: 88 },
];

// Enhanced Critical Alert Banner Component
const CriticalAlertBanner = ({ alerts, onViewDetails, onDismiss }) => {
  const criticalAlerts = alerts.filter(alert => alert.severity === 'High');
  
  if (criticalAlerts.length === 0) return null;

  return (
    <div className="critical-alert-banner">
      <div className="alert-banner-content">
        <div className="alert-banner-icon">
          <AlertTriangle size={20} />
        </div>
        <div className="alert-banner-text">
          <strong>Critical Alert:</strong> {criticalAlerts[0].message}
          {criticalAlerts.length > 1 && ` (+${criticalAlerts.length - 1} more)`}
        </div>
        <div className="alert-banner-actions">
          <button className="alert-banner-action" onClick={() => onViewDetails?.(criticalAlerts[0])}>
            <Eye size={16} />
            View Details
          </button>
          <button className="alert-banner-action secondary" onClick={() => onDismiss?.(criticalAlerts[0].id)}>
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};

// Enhanced Metric Card Component with thresholds and trends
const MetricCard = ({ title, value, threshold, trend, unit = '', status = 'normal' }) => {
  const getTrendIcon = () => {
    if (trend > 0) return <ArrowUp size={16} className="trend-up" />;
    if (trend < 0) return <ArrowDown size={16} className="trend-down" />;
    return null;
  };

  const getStatusColor = () => {
    switch(status) {
      case 'critical': return '#ef4444';
      case 'warning': return '#f59e0b';
      case 'good': return '#10b981';
      default: return '#8b5cf6';
    }
  };

  return (
    <div className={`metric-card ${status}`}>
      <div className="metric-header">
        <h4>{title}</h4>
        {getTrendIcon()}
      </div>
      <div className="metric-value" style={{ color: getStatusColor() }}>
        {value}{unit}
      </div>
      {threshold && (
        <div className="metric-threshold">
          Threshold: {threshold}{unit}
        </div>
      )}
    </div>
  );
};

// Enhanced Overview Page Component with actionable insights
const OverviewPage = () => {
  const [showModal, setShowModal] = useState(null);
  const [retrainingStatus, setRetrainingStatus] = useState('idle'); // idle, starting, running
  const [scalingStatus, setScalingStatus] = useState('idle');
  
  const currentAccuracy = accuracyData[accuracyData.length - 1].y;
  const currentLatency = latencyData[latencyData.length - 1].y;
  const currentDrift = driftData[driftData.length - 1].y;
  
  const alerts = [
    { id: 1, type: 'error', message: 'Model accuracy dropped to 80% (below 85% threshold)', time: '2 minutes ago', severity: 'High' },
    { id: 2, type: 'warning', message: 'Latency spiked to 72ms in US regions', time: '5 minutes ago', severity: 'Medium' },
    { id: 3, type: 'error', message: 'Critical data drift detected (0.9/1.0)', time: '8 minutes ago', severity: 'High' },
  ];

  const handleStartRetraining = () => {
    setRetrainingStatus('starting');
    setTimeout(() => {
      setRetrainingStatus('running');
      setShowModal('retraining-started');
    }, 1500);
  };

  const handleScaleNow = () => {
    setScalingStatus('starting');
    setTimeout(() => {
      setScalingStatus('idle');
      setShowModal('scaling-complete');
    }, 2000);
  };

  const handleInvestigate = () => {
    setShowModal('investigation-report');
  };

  const handleAlertAction = (alert) => {
    setShowModal('alert-details');
  };

  const handleDismissAlert = (alertId) => {
    setShowModal('alert-dismissed');
  };

  return (
    <div className="page-content">
      <CriticalAlertBanner 
        alerts={alerts} 
        onViewDetails={handleAlertAction}
        onDismiss={handleDismissAlert}
      />
      
      <div className="page-header">
        <h2>Model Overview</h2>
        <p>Real-time monitoring of your ML models with actionable insights</p>
      </div>

      {/* Key Metrics Summary */}
      <div className="metrics-summary">
        <MetricCard 
          title="Current Accuracy" 
          value={(currentAccuracy * 100).toFixed(1)} 
          unit="%" 
          threshold="85"
          trend={-2.1}
          status={currentAccuracy < 0.85 ? 'critical' : 'good'}
        />
        <MetricCard 
          title="Avg Latency" 
          value={currentLatency.toFixed(0)} 
          unit="ms" 
          threshold="60"
          trend={1.8}
          status={currentLatency > 60 ? 'warning' : 'good'}
        />
        <MetricCard 
          title="Drift Score" 
          value={currentDrift.toFixed(2)} 
          unit="" 
          threshold="0.5"
          trend={2.5}
          status={currentDrift > 0.8 ? 'critical' : currentDrift > 0.5 ? 'warning' : 'good'}
        />
        <MetricCard 
          title="Active Models" 
          value="12" 
          unit="" 
          trend={0}
          status="good"
        />
      </div>
      
      <div className="charts-grid">
        <div className="chart-container">
          <div className="chart-header">
            <h3>ACCURACY</h3>
            <div className="chart-actions">
              <span className={`status-indicator ${currentAccuracy < 0.85 ? 'critical' : 'good'}`}>
                {currentAccuracy < 0.85 ? 'Below Threshold' : 'Healthy'}
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height="80%">
            <LineChart data={accuracyData}>
              <XAxis 
                dataKey="x" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#9CA3AF' }}
                label={{ value: 'Time (minutes)', position: 'insideBottom', offset: -5, style: { textAnchor: 'middle', fontSize: 12, fill: '#9CA3AF' } }}
              />
              <YAxis 
                domain={[0.75, 1]} 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#9CA3AF' }}
                label={{ value: 'Accuracy Score', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 12, fill: '#9CA3AF' } }}
              />
              <ReferenceLine y={0.85} stroke="#ef4444" strokeDasharray="3 3" />
              <Line type="monotone" dataKey="y" stroke="#8B5CF6" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
          <div className="chart-insight">
            <AlertCircle size={14} />
            <span>Accuracy dropped 8% in last hour. Check recent data quality.</span>
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3>LATENCY</h3>
            <div className="chart-actions">
              <span className={`status-indicator ${currentLatency > 60 ? 'warning' : 'good'}`}>
                {currentLatency > 60 ? 'High Latency' : 'Normal'}
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height="80%">
            <LineChart data={latencyData}>
              <XAxis 
                dataKey="x" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#9CA3AF' }}
                label={{ value: 'Time (hours)', position: 'insideBottom', offset: -5, style: { textAnchor: 'middle', fontSize: 12, fill: '#9CA3AF' } }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#9CA3AF' }}
                label={{ value: 'Latency (ms)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 12, fill: '#9CA3AF' } }}
              />
              <ReferenceLine y={60} stroke="#f59e0b" strokeDasharray="3 3" />
              <Line type="monotone" dataKey="y" stroke="#8B5CF6" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
          <div className="chart-insight">
            <Zap size={14} />
            <span>Latency increased 15% in US-East region. Scale additional instances.</span>
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3>CONFIDENCE</h3>
            <div className="chart-actions">
              <span className="status-indicator good">Stable</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height="80%">
            <LineChart data={confidenceData}>
              <XAxis 
                dataKey="x" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#9CA3AF' }}
                label={{ value: 'Time (minutes)', position: 'insideBottom', offset: -5, style: { textAnchor: 'middle', fontSize: 12, fill: '#9CA3AF' } }}
              />
              <YAxis 
                domain={[0.6, 0.85]} 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#9CA3AF' }}
                label={{ value: 'Confidence Score', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 12, fill: '#9CA3AF' } }}
              />
              <Line type="monotone" dataKey="y" stroke="#8B5CF6" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
          <div className="chart-insight">
            <CheckCircle size={14} />
            <span>Confidence scores remain stable across all regions.</span>
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3>DRIFT SCORE</h3>
            <div className="chart-actions">
              <span className="status-indicator critical">Critical</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height="80%">
            <LineChart data={driftData}>
              <XAxis 
                dataKey="x" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#9CA3AF' }}
                label={{ value: 'Time (days)', position: 'insideBottom', offset: -5, style: { textAnchor: 'middle', fontSize: 12, fill: '#9CA3AF' } }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#9CA3AF' }}
                label={{ value: 'Drift Score', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 12, fill: '#9CA3AF' } }}
              />
              <ReferenceLine y={0.5} stroke="#f59e0b" strokeDasharray="3 3" />
              <ReferenceLine y={0.8} stroke="#ef4444" strokeDasharray="3 3" />
              <Line type="monotone" dataKey="y" stroke="#8B5CF6" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
          <div className="chart-insight">
            <Shield size={14} />
            <span>Feature X showing 90% drift. Retrain model with recent data immediately.</span>
          </div>
        </div>
      </div>

      {/* Actionable Recommendations */}
      <div className="recommendations-section">
        <h3>Immediate Actions Required</h3>
        <div className="recommendations-grid">
          <div className="recommendation-card urgent">
            <div className="recommendation-icon">
              <AlertTriangle size={20} />
            </div>
            <div className="recommendation-content">
              <h4>Model Retraining Required</h4>
              <p>High drift score (0.9) indicates training data mismatch. Schedule immediate retraining.</p>
              <button 
                className={`recommendation-action ${retrainingStatus === 'starting' ? 'loading' : ''}`}
                onClick={handleStartRetraining}
                disabled={retrainingStatus !== 'idle'}
              >
                {retrainingStatus === 'idle' && 'Start Retraining'}
                {retrainingStatus === 'starting' && 'Starting...'}
                {retrainingStatus === 'running' && 'Retraining Active'}
              </button>
            </div>
          </div>
          
          <div className="recommendation-card warning">
            <div className="recommendation-icon">
              <Zap size={20} />
            </div>
            <div className="recommendation-content">
              <h4>Scale Infrastructure</h4>
              <p>Latency spikes in US regions. Add 2 more instances to handle increased load.</p>
              <button 
                className={`recommendation-action ${scalingStatus === 'starting' ? 'loading' : ''}`}
                onClick={handleScaleNow}
                disabled={scalingStatus !== 'idle'}
              >
                {scalingStatus === 'idle' && 'Scale Now'}
                {scalingStatus === 'starting' && 'Scaling...'}
              </button>
            </div>
          </div>
          
          <div className="recommendation-card info">
            <div className="recommendation-icon">
              <Eye size={20} />
            </div>
            <div className="recommendation-content">
              <h4>Data Quality Check</h4>
              <p>Accuracy drop correlates with recent data changes. Review input validation.</p>
              <button className="recommendation-action" onClick={handleInvestigate}>
                Investigate
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal System */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            {showModal === 'retraining-started' && (
              <>
                <h3>🚀 Model Retraining Started</h3>
                <p>Training pipeline initiated with the last 30 days of data. Estimated completion: 2.5 hours.</p>
                <div className="modal-actions">
                  <button onClick={() => setShowModal(null)}>Close</button>
                  <button className="primary">Monitor Progress</button>
                </div>
              </>
            )}
            {showModal === 'scaling-complete' && (
              <>
                <h3>⚡ Infrastructure Scaled</h3>
                <p>Successfully added 2 new instances in US-East-1. Latency should improve within 5 minutes.</p>
                <div className="modal-actions">
                  <button onClick={() => setShowModal(null)}>Close</button>
                  <button className="primary">View Metrics</button>
                </div>
              </>
            )}
            {showModal === 'investigation-report' && (
              <>
                <h3>🔍 Data Quality Investigation</h3>
                <div className="investigation-details">
                  <p><strong>Issue Detected:</strong> 15% increase in missing values in feature_x</p>
                  <p><strong>Root Cause:</strong> Data pipeline modification on Dec 18</p>
                  <p><strong>Recommendation:</strong> Roll back pipeline changes and implement validation</p>
                </div>
                <div className="modal-actions">
                  <button onClick={() => setShowModal(null)}>Close</button>
                  <button className="primary">Fix Pipeline</button>
                </div>
              </>
            )}
            {showModal === 'alert-details' && (
              <>
                <h3>🔴 Critical Alert Details</h3>
                <p>Model accuracy has dropped below the 85% threshold and requires immediate attention.</p>
                <div className="alert-timeline">
                  <div className="timeline-item">
                    <span className="time">14:30</span>
                    <span className="event">Accuracy: 85.2% → 82.1%</span>
                  </div>
                  <div className="timeline-item">
                    <span className="time">14:32</span>
                    <span className="event">Alert triggered</span>
                  </div>
                </div>
                <div className="modal-actions">
                  <button onClick={() => setShowModal(null)}>Close</button>
                  <button className="primary">Take Action</button>
                </div>
              </>
            )}
            {showModal === 'alert-dismissed' && (
              <>
                <h3>✅ Alert Dismissed</h3>
                <p>The alert has been acknowledged. Monitor the situation and take action if needed.</p>
                <div className="modal-actions">
                  <button onClick={() => setShowModal(null)}>Close</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Enhanced Alerts Page Component
const AlertsPage = () => {
  const alerts = [
    { id: 1, type: 'error', message: 'Model accuracy dropped below 85% threshold', time: '2 minutes ago', severity: 'High', feature: 'accuracy_monitor', region: 'US-East-1' },
    { id: 2, type: 'warning', message: 'Latency increased by 15% in production', time: '5 minutes ago', severity: 'Medium', feature: 'latency_monitor', region: 'EU-West-1' },
    { id: 3, type: 'error', message: 'Critical data drift detected in Feature X', time: '8 minutes ago', severity: 'High', feature: 'drift_monitor', region: 'Global' },
    { id: 4, type: 'info', message: 'Model v2.1.3 deployed successfully', time: '1 hour ago', severity: 'Low', feature: 'deployment', region: 'All Regions' },
    { id: 5, type: 'warning', message: 'Memory usage approaching 85% limit', time: '2 hours ago', severity: 'Medium', feature: 'resource_monitor', region: 'Asia-Pacific' }
  ];

  const getAlertIcon = (type) => {
    switch(type) {
      case 'error': return <XCircle className="alert-icon error" />;
      case 'warning': return <AlertCircle className="alert-icon warning" />;
      case 'success': return <CheckCircle className="alert-icon success" />;
      default: return <AlertCircle className="alert-icon info" />;
    }
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <h2>Alerts & Notifications</h2>
        <p>Monitor system alerts with contextual information and recommended actions</p>
      </div>
      
      <div className="alerts-container">
        <div className="alerts-summary">
          <div className="summary-card error">
            <h4>2</h4>
            <p>Critical Alerts</p>
            <span className="summary-trend">+1 from yesterday</span>
          </div>
          <div className="summary-card warning">
            <h4>2</h4>
            <p>Warnings</p>
            <span className="summary-trend">Same as yesterday</span>
          </div>
          <div className="summary-card success">
            <h4>1</h4>
            <p>Resolved Today</p>
            <span className="summary-trend">-3 from yesterday</span>
          </div>
          <div className="summary-card info">
            <h4>98.2%</h4>
            <p>System Uptime</p>
            <span className="summary-trend">↑ 0.1% this week</span>
          </div>
        </div>

        <div className="alerts-list">
          {alerts.map(alert => (
            <div key={alert.id} className={`alert-item ${alert.type}`}>
              {getAlertIcon(alert.type)}
              <div className="alert-content">
                <div className="alert-message">{alert.message}</div>
                <div className="alert-meta">
                  <span className="alert-time">{alert.time}</span>
                  <span className={`alert-severity ${alert.severity.toLowerCase()}`}>{alert.severity}</span>
                  <span className="alert-feature">{alert.feature}</span>
                  <span className="alert-region">{alert.region}</span>
                </div>
              </div>
              <div className="alert-actions">
                <button className="alert-action-btn">Fix Now</button>
                <button className="alert-action-btn">Details</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Enhanced Training Page Component (ONLY THIS IS REPLACED)
const TrainingPage = () => {
  const [selectedPhase, setSelectedPhase] = useState('combined');
  const currentData = trainingData[trainingData.length - 1];
  const totalIterationTime = currentData.forwardTime + currentData.backwardTime;
  const batchSize = 64;
  const forwardSamplesPerSecond = Math.round((batchSize * 1000) / currentData.forwardTime);
  const backwardSamplesPerSecond = Math.round((batchSize * 1000) / currentData.backwardTime);
  const effectiveSamplesPerSecond = Math.round((batchSize * 1000) / totalIterationTime);
  const peakMemory = 2.1;

  return (
    <div className="page-content">
      <div className="page-header">
        <h2>Model Training</h2>
        <p>Real-time training progress with forward/backward pass performance insights</p>
      </div>

      {/* Enhanced Training Status Banner */}
      <div className="enhanced-training-banner">
        <div className="banner-content">
          <div className="banner-icon">
            <Activity size={20} />
          </div>
          <div className="banner-text">
            <strong>Training in Progress:</strong> Step 800/1000 (80.0% complete) | ETA: 45 minutes
          </div>
          <button className="banner-button">Monitor Live</button>
        </div>
      </div>

      {/* Enhanced Performance Grid */}
      <div className="enhanced-performance-grid">
        <div className="performance-header">
          <h3>Training Performance Breakdown</h3>
          <div className="phase-selector">
            {['combined', 'forward', 'backward'].map(phase => (
              <button 
                key={phase}
                className={`phase-btn ${selectedPhase === phase ? 'active' : ''}`}
                onClick={() => setSelectedPhase(phase)}
              >
                {phase === 'combined' ? 'Overview' : phase === 'forward' ? 'Forward Pass' : 'Backward Pass'}
              </button>
            ))}
          </div>
        </div>

        {selectedPhase === 'combined' && (
          <div className="performance-overview">
            {/* Performance Summary Stats */}
            <div className="performance-summary">
              <div className="summary-stat">
                <span className="stat-label">Total Time</span>
                <span className="stat-value">{totalIterationTime}ms</span>
                <span className="stat-detail">per iteration</span>
              </div>
              <div className="summary-stat">
                <span className="stat-label">Effective Throughput</span>
                <span className="stat-value">{effectiveSamplesPerSecond.toLocaleString()}</span>
                <span className="stat-detail">samples/sec</span>
              </div>
              <div className="summary-stat">
                <span className="stat-label">Peak Memory</span>
                <span className="stat-value">{peakMemory}GB</span>
                <span className="stat-detail">of 12.8GB</span>
              </div>
              <div className="summary-stat">
                <span className="stat-label">Avg GPU Usage</span>
                <span className="stat-value">90%</span>
                <span className="stat-detail">utilization</span>
              </div>
            </div>
            
            {/* Phase Comparison */}
            <div className="phase-comparison">
              <div className="phase-card forward">
                <div className="phase-header">
                  <h4>🟢 Forward Pass</h4>
                  <span className="phase-time">{currentData.forwardTime}ms</span>
                </div>
                <div className="phase-metrics">
                  <div className="phase-metric">
                    <span>Throughput</span>
                    <span>{forwardSamplesPerSecond.toLocaleString()}/s</span>
                  </div>
                  <div className="phase-metric">
                    <span>Memory</span>
                    <span>1.8GB</span>
                  </div>
                  <div className="phase-metric">
                    <span>GPU</span>
                    <span>92%</span>
                  </div>
                </div>
              </div>

              <div className="phase-card backward">
                <div className="phase-header">
                  <h4>🔴 Backward Pass</h4>
                  <span className="phase-time">{currentData.backwardTime}ms</span>
                </div>
                <div className="phase-metrics">
                  <div className="phase-metric">
                    <span>Throughput</span>
                    <span>{backwardSamplesPerSecond.toLocaleString()}/s</span>
                  </div>
                  <div className="phase-metric">
                    <span>Memory</span>
                    <span>2.1GB</span>
                  </div>
                  <div className="phase-metric">
                    <span>GPU</span>
                    <span>88%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Insight */}
            <div className="performance-insight">
              <div className="insight-icon">⚖️</div>
              <div className="insight-content">
                <h4>Well Optimized</h4>
                <p>Current settings are near optimal for this model architecture.</p>
              </div>
            </div>
          </div>
        )}

        {(selectedPhase === 'forward' || selectedPhase === 'backward') && (
          <div className={`phase-detail ${selectedPhase}`}>
            <div className="detail-header">
              <h4>{selectedPhase === 'forward' ? '🟢 Forward Pass Deep Dive' : '🔴 Backward Pass Deep Dive'}</h4>
              <div className="detail-status">
                <span className="status-badge good">Optimized</span>
              </div>
            </div>
            
            <div className="detail-grid">
              <div className="detail-card">
                <h5>Performance</h5>
                <div className="detail-metrics">
                  <div className="detail-metric">
                    <span>Time per iteration</span>
                    <span className="metric-highlight">
                      {selectedPhase === 'forward' ? currentData.forwardTime : currentData.backwardTime}ms
                    </span>
                  </div>
                  <div className="detail-metric">
                    <span>Samples processed</span>
                    <span>
                      {selectedPhase === 'forward' ? forwardSamplesPerSecond.toLocaleString() : backwardSamplesPerSecond.toLocaleString()}/sec
                    </span>
                  </div>
                </div>
              </div>

              <div className="detail-card">
                <h5>Resource Usage</h5>
                <div className="detail-metrics">
                  <div className="detail-metric">
                    <span>Memory consumption</span>
                    <span className="metric-highlight">{selectedPhase === 'forward' ? '1.8' : '2.1'}GB</span>
                  </div>
                  <div className="detail-metric">
                    <span>GPU utilization</span>
                    <span>{selectedPhase === 'forward' ? '92' : '88'}%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="optimization-suggestions">
              <h5>Optimization Opportunities</h5>
              <div className="suggestions-list">
                <div className="suggestion-item good">
                  <span>✅ {selectedPhase} pass is well optimized</span>
                </div>
                <div className="suggestion-item info">
                  <span>💡 Performance is within optimal range</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Key Training Metrics */}
      <div className="metrics-summary">
        <MetricCard 
          title="Current Accuracy" 
          value={(currentData.accuracy * 100).toFixed(1)} 
          unit="%" 
          threshold="90"
          trend={1.2}
          status={currentData.accuracy > 0.9 ? 'good' : 'warning'}
        />
        <MetricCard 
          title="Training Loss" 
          value={currentData.loss.toFixed(3)} 
          unit="" 
          threshold="0.2"
          trend={-2.8}
          status={currentData.loss < 0.2 ? 'good' : 'warning'}
        />
        <MetricCard 
          title="Peak Memory" 
          value={peakMemory.toFixed(1)} 
          unit="GB" 
          threshold="10.0"
          trend={0.1}
          status={peakMemory < 10 ? 'good' : 'warning'}
        />
        <MetricCard 
          title="Effective Throughput" 
          value={effectiveSamplesPerSecond.toLocaleString()} 
          unit=" samples/s" 
          trend={0.8}
          status="good"
        />
      </div>
      
      {/* Enhanced Training Charts */}
      <div className="training-enhanced-grid">
        <div className="chart-container large">
          <div className="chart-header">
            <h3>TRAINING & VALIDATION CURVES</h3>
            <div className="chart-actions">
              <span className="status-indicator good">Converging Well</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height="80%">
            <LineChart data={trainingData}>
              <XAxis 
                dataKey="step" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#9CA3AF' }}
                label={{ value: 'Training Steps', position: 'insideBottom', offset: -5, style: { textAnchor: 'middle', fontSize: 12, fill: '#9CA3AF' } }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#9CA3AF' }}
                label={{ value: 'Accuracy / Loss', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 12, fill: '#9CA3AF' } }}
              />
              <Line type="monotone" dataKey="accuracy" stroke="#10b981" strokeWidth={3} dot={false} name="Train Accuracy" />
              <Line type="monotone" dataKey="loss" stroke="#ef4444" strokeWidth={3} dot={false} name="Train Loss" />
            </LineChart>
          </ResponsiveContainer>
          <div className="chart-insight">
            <CheckCircle size={14} />
            <span>Training converging well. No overfitting detected.</span>
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3>FORWARD vs BACKWARD PERFORMANCE</h3>
            <div className="chart-actions">
              <span className="status-indicator good">Optimized</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height="80%">
            <LineChart data={trainingData}>
              <XAxis 
                dataKey="step" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#9CA3AF' }}
                label={{ value: 'Training Steps', position: 'insideBottom', offset: -5, style: { textAnchor: 'middle', fontSize: 12, fill: '#9CA3AF' } }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#9CA3AF' }}
                label={{ value: 'Time (ms)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 12, fill: '#9CA3AF' } }}
              />
              <Line type="monotone" dataKey="forwardTime" stroke="#10b981" strokeWidth={3} dot={false} name="Forward Time" />
              <Line type="monotone" dataKey="backwardTime" stroke="#ef4444" strokeWidth={3} dot={false} name="Backward Time" />
            </LineChart>
          </ResponsiveContainer>
          <div className="chart-insight">
            <Zap size={14} />
            <span>Forward and backward passes are well balanced and optimized.</span>
          </div>
        </div>
      </div>

      {/* Training Recommendations */}
      <div className="training-recommendations">
        <h3>Training Optimizations & Insights</h3>
        <div className="recommendations-grid">
          <div className="recommendation-card info">
            <div className="recommendation-icon">
              <TrendingUp size={20} />
            </div>
            <div className="recommendation-content">
              <h4>Performance Excellent</h4>
              <p>Current settings are near optimal. Training is proceeding efficiently with balanced resource usage.</p>
              <button className="recommendation-action">Schedule Checkpoint</button>
            </div>
          </div>
          
          <div className="recommendation-card info">
            <div className="recommendation-icon">
              <Clock size={20} />
            </div>
            <div className="recommendation-content">
              <h4>Memory Efficiency</h4>
              <p>Peak memory usage at {peakMemory}GB out of 12.8GB available. Excellent headroom for larger batches.</p>
              <button className="recommendation-action">Monitor Efficiency</button>
            </div>
          </div>

          <div className="recommendation-card info">
            <div className="recommendation-icon">
              <Activity size={20} />
            </div>
            <div className="recommendation-content">
              <h4>GPU Utilization</h4>
              <p>Forward: 92%, Backward: 88%. Excellent resource utilization across training phases.</p>
              <button className="recommendation-action">Maintain Settings</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Enhanced Spatial Page Component with 3D Globe and Deployment Monitoring
const SpatialPage = () => {
  const [selectedDeployment, setSelectedDeployment] = useState(null);
  const [globeRotation, setGlobeRotation] = useState(true);
  const [globeView, setGlobeView] = useState('3d'); // '3d' or 'flat'
  const globeRef = useRef();

  useEffect(() => {
    if (!globeRef.current || globeView === 'flat') return;

    // Initialize Three.js scene for globe
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, globeRef.current.offsetWidth / globeRef.current.offsetHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    
    renderer.setSize(globeRef.current.offsetWidth, globeRef.current.offsetHeight);
    renderer.setClearColor(0x000000, 0);
    globeRef.current.appendChild(renderer.domElement);

    // Create enhanced globe geometry with better wireframe
    const geometry = new THREE.SphereGeometry(2, 64, 32);
    const material = new THREE.MeshBasicMaterial({
      color: 0x2a2a2a,
      wireframe: true,
      transparent: true,
      opacity: 0.4
    });
    const globe = new THREE.Mesh(geometry, material);
    scene.add(globe);

    // Add deployment points with enhanced visibility
    deploymentData.forEach(deployment => {
      const phi = (90 - deployment.lat) * (Math.PI / 180);
      const theta = (deployment.lng + 180) * (Math.PI / 180);
      
      const x = -(2.1 * Math.sin(phi) * Math.cos(theta));
      const z = (2.1 * Math.sin(phi) * Math.sin(theta));
      const y = (2.1 * Math.cos(phi));

      // Main deployment point
      const pointGeometry = new THREE.SphereGeometry(0.08, 16, 16);
      let pointColor = 0x10b981; // green for healthy
      if (deployment.status === 'warning') pointColor = 0xf59e0b; // yellow for warning
      if (deployment.status === 'error') pointColor = 0xef4444; // red for error

      const pointMaterial = new THREE.MeshBasicMaterial({ 
        color: pointColor,
        transparent: true,
        opacity: 0.9
      });
      const point = new THREE.Mesh(pointGeometry, pointMaterial);
      point.position.set(x, y, z);
      point.userData = deployment;
      scene.add(point);

      // Add glowing effect for better visibility
      const glowGeometry = new THREE.SphereGeometry(0.12, 16, 16);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: pointColor,
        transparent: true,
        opacity: 0.3
      });
      const glow = new THREE.Mesh(glowGeometry, glowMaterial);
      glow.position.set(x, y, z);
      scene.add(glow);
    });

    camera.position.z = 5;
    camera.position.y = 1;

    let animationId;
    // Animation loop
    function animate() {
      animationId = requestAnimationFrame(animate);
      if (globeRotation) {
        globe.rotation.y += 0.003;
      }
      renderer.render(scene, camera);
    }
    animate();

    // Cleanup
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
      if (globeRef.current && renderer.domElement) {
        globeRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [globeRotation, globeView]);

  const getStatusColor = (status) => {
    switch(status) {
      case 'healthy': return '#10b981';
      case 'warning': return '#f59e0b';
      case 'error': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusLabel = (status) => {
    switch(status) {
      case 'healthy': return 'Operational';
      case 'warning': return 'Warning';
      case 'error': return 'Critical';
      default: return 'Unknown';
    }
  };

  const FlatMapView = () => (
    <div className="flat-map-container">
      <div className="world-map">
        <svg viewBox="0 0 1000 500" className="map-svg">
          {/* Simplified world map outline */}
          <path d="M150,200 L200,180 L300,190 L400,200 L500,210 L600,200 L700,190 L800,200 L850,210" 
                stroke="#444" strokeWidth="2" fill="none" opacity="0.3"/>
          <path d="M100,250 L200,240 L300,250 L400,260 L500,250 L600,240 L700,250 L800,260 L900,250" 
                stroke="#444" strokeWidth="2" fill="none" opacity="0.3"/>
          <path d="M200,300 L300,290 L400,300 L500,310 L600,300 L700,290 L800,300" 
                stroke="#444" strokeWidth="2" fill="none" opacity="0.3"/>
          
          {/* Deployment points on flat map */}
          {deploymentData.map(deployment => {
            // Convert lat/lng to SVG coordinates (simplified projection)
            const x = ((deployment.lng + 180) / 360) * 1000;
            const y = ((90 - deployment.lat) / 180) * 500;
            
            return (
              <g key={deployment.id} className="deployment-point">
                <circle
                  cx={x}
                  cy={y}
                  r="12"
                  fill={getStatusColor(deployment.status)}
                  opacity="0.8"
                  stroke="#fff"
                  strokeWidth="2"
                  className="deployment-circle"
                  onClick={() => setSelectedDeployment(deployment)}
                />
                <circle
                  cx={x}
                  cy={y}
                  r="20"
                  fill={getStatusColor(deployment.status)}
                  opacity="0.2"
                  className="deployment-glow"
                />
                <text
                  x={x}
                  y={y - 25}
                  textAnchor="middle"
                  fill="#fff"
                  fontSize="12"
                  fontWeight="bold"
                  className="deployment-label"
                >
                  {deployment.name}
                </text>
                <text
                  x={x}
                  y={y + 35}
                  textAnchor="middle"
                  fill="#9ca3af"
                  fontSize="10"
                  className="deployment-metric"
                >
                  {deployment.latency}ms
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );

  return (
    <div className="page-content">
      <div className="page-header">
        <h2>3D Spatial View</h2>
        <p>Interactive visualization of model deployments worldwide</p>
      </div>

      {/* Global Status Summary */}
      <div className="spatial-status-banner">
        <div className="status-summary">
          <div className="status-item healthy">
            <div className="status-dot"></div>
            <span>4 Healthy</span>
          </div>
          <div className="status-item warning">
            <div className="status-dot"></div>
            <span>1 Warning</span>
          </div>
          <div className="status-item error">
            <div className="status-dot"></div>
            <span>1 Critical</span>
          </div>
          <div className="status-metric">
            <span>Global Avg Latency: <strong>58ms</strong></span>
          </div>
          <div className="status-metric">
            <span>Total Throughput: <strong>3.72K req/s</strong></span>
          </div>
        </div>
      </div>

      <div className="spatial-layout">
        {/* Enhanced Globe/Map Visualization */}
        <div className="globe-container">
          <div className="globe-header">
            <h3>Global Deployment Map</h3>
            <div className="globe-controls">
              <button 
                className={`control-btn ${globeView === '3d' ? 'active' : ''}`}
                onClick={() => setGlobeView('3d')}
              >
                3D Globe
              </button>
              <button 
                className={`control-btn ${globeView === 'flat' ? 'active' : ''}`}
                onClick={() => setGlobeView('flat')}
              >
                Flat Map
              </button>
              {globeView === '3d' && (
                <button 
                  className={`control-btn ${globeRotation ? 'active' : ''}`}
                  onClick={() => setGlobeRotation(!globeRotation)}
                >
                  {globeRotation ? 'Pause' : 'Rotate'}
                </button>
              )}
            </div>
          </div>
          
          {globeView === '3d' ? (
            <div ref={globeRef} className="globe-canvas"></div>
          ) : (
            <FlatMapView />
          )}
          
          <div className="globe-legend">
            <div className="legend-item">
              <div className="legend-dot healthy"></div>
              <span>Healthy (4)</span>
            </div>
            <div className="legend-item">
              <div className="legend-dot warning"></div>
              <span>Warning (1)</span>
            </div>
            <div className="legend-item">
              <div className="legend-dot error"></div>
              <span>Critical (1)</span>
            </div>
          </div>
        </div>

        {/* Deployment Details */}
        <div className="deployment-details">
          <h3>Regional Deployments</h3>
          <div className="deployment-list">
            {deploymentData.map(deployment => (
              <div 
                key={deployment.id} 
                className={`deployment-card ${selectedDeployment?.id === deployment.id ? 'selected' : ''}`}
                onClick={() => setSelectedDeployment(deployment)}
              >
                <div className="deployment-header">
                  <div className="deployment-name">
                    <div 
                      className="status-indicator-dot" 
                      style={{ backgroundColor: getStatusColor(deployment.status) }}
                    ></div>
                    <span>{deployment.name}</span>
                  </div>
                  <span className={`deployment-status ${deployment.status}`}>
                    {getStatusLabel(deployment.status)}
                  </span>
                </div>
                <div className="deployment-metrics">
                  <div className="metric">
                    <span className="metric-label">Latency</span>
                    <span className="metric-value">{deployment.latency}ms</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Throughput</span>
                    <span className="metric-value">{deployment.throughput} req/s</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Model Type</span>
                    <span className="metric-value">{deployment.modelType}</span>
                  </div>
                </div>
                {selectedDeployment?.id === deployment.id && (
                  <div className="deployment-actions">
                    <button className="action-btn primary">Scale Up</button>
                    <button className="action-btn secondary">View Logs</button>
                    <button className="action-btn secondary">Restart</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Real-time Metrics */}
      <div className="spatial-metrics">
        <div className="metrics-grid">
          <div className="metric-panel">
            <h4>Global Load Distribution</h4>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={deploymentData}>
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 10 }}
                  label={{ value: 'Deployment Region', position: 'insideBottom', offset: -5, style: { textAnchor: 'middle', fontSize: 10 } }}
                />
                <YAxis 
                  label={{ value: 'Throughput (req/s)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 10 } }}
                />
                <Bar dataKey="throughput" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="metric-panel">
            <h4>Regional Latency</h4>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={deploymentData}>
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 10 }}
                  label={{ value: 'Deployment Region', position: 'insideBottom', offset: -5, style: { textAnchor: 'middle', fontSize: 10 } }}
                />
                <YAxis 
                  label={{ value: 'Latency (ms)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 10 } }}
                />
                <Area type="monotone" dataKey="latency" fill="#06b6d4" stroke="#06b6d4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

// Enhanced Drift Page Component with Feature Analysis
const DriftPage = () => {
  const [selectedFeature, setSelectedFeature] = useState('feature_x');
  const [timeRange, setTimeRange] = useState('7d');

  const featureList = [
    { id: 'feature_x', name: 'Feature X', type: 'Numerical', drift: 0.89, status: 'critical' },
    { id: 'feature_y', name: 'Feature Y', type: 'Categorical', drift: 0.23, status: 'good' },
    { id: 'feature_z', name: 'Feature Z', type: 'Numerical', drift: 0.67, status: 'warning' },
    { id: 'feature_a', name: 'Feature A', type: 'Text', drift: 0.45, status: 'warning' },
    { id: 'feature_b', name: 'Feature B', type: 'Numerical', drift: 0.12, status: 'good' },
    { id: 'feature_c', name: 'Feature C', type: 'Categorical', drift: 0.78, status: 'warning' }
  ];

  const distributionData = selectedFeature === 'feature_x' ? [
    { bin: '0-10', training: 120, production: 45, drift: 0.8 },
    { bin: '10-20', training: 200, production: 180, drift: 0.1 },
    { bin: '20-30', training: 350, production: 380, drift: 0.08 },
    { bin: '30-40', training: 280, production: 420, drift: 0.5 },
    { bin: '40-50', training: 150, production: 220, drift: 0.47 },
    { bin: '50-60', training: 80, production: 180, drift: 1.25 },
    { bin: '60-70', training: 45, production: 120, drift: 1.67 },
    { bin: '70-80', training: 25, production: 95, drift: 2.8 }
  ] : [
    { bin: 'A', training: 400, production: 350, drift: 0.12 },
    { bin: 'B', training: 300, production: 280, drift: 0.07 },
    { bin: 'C', training: 200, production: 450, drift: 1.25 },
    { bin: 'D', training: 100, production: 120, drift: 0.2 }
  ];

  const getFeatureStatusColor = (status) => {
    switch(status) {
      case 'critical': return '#ef4444';
      case 'warning': return '#f59e0b';
      case 'good': return '#10b981';
      default: return '#6b7280';
    }
  };

  const selectedFeatureData = featureList.find(f => f.id === selectedFeature);

  return (
    <div className="page-content">
      <div className="page-header">
        <h2>Data Drift Analysis</h2>
        <p>Monitor data distribution changes and feature drift over time</p>
      </div>

      {/* Drift Alert Banner */}
      {selectedFeatureData?.status === 'critical' && (
        <div className="drift-alert-banner">
          <div className="alert-content">
            <AlertTriangle size={20} />
            <div className="alert-text">
              <strong>Critical Drift Detected:</strong> {selectedFeatureData.name} showing {(selectedFeatureData.drift * 100).toFixed(0)}% drift. 
              Immediate model retraining recommended.
            </div>
            <button className="alert-action">Trigger Retraining</button>
          </div>
        </div>
      )}

      {/* Drift Summary Cards */}
      <div className="drift-summary">
        <MetricCard 
          title="Features at Risk" 
          value={featureList.filter(f => f.status === 'critical').length}
          unit="" 
          threshold="0"
          trend={1}
          status="critical"
        />
        <MetricCard 
          title="Avg Drift Score" 
          value={(featureList.reduce((acc, f) => acc + f.drift, 0) / featureList.length).toFixed(2)}
          unit="" 
          threshold="0.5"
          trend={0.8}
          status="warning"
        />
        <MetricCard 
          title="Days Since Retrain" 
          value="14" 
          unit="" 
          threshold="7"
          trend={0}
          status="warning"
        />
        <MetricCard 
          title="Data Points Analyzed" 
          value="1.2M" 
          unit="" 
          trend={0}
          status="good"
        />
      </div>

      <div className="drift-layout">
        {/* Feature Selection Sidebar */}
        <div className="features-panel">
          <div className="panel-header">
            <h3>Features</h3>
            <div className="time-selector">
              <select 
                value={timeRange} 
                onChange={(e) => setTimeRange(e.target.value)}
                className="time-select"
              >
                <option value="1d">Last 24h</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
              </select>
            </div>
          </div>
          
          <div className="features-list">
            {featureList.map(feature => (
              <div 
                key={feature.id}
                className={`feature-item ${selectedFeature === feature.id ? 'selected' : ''}`}
                onClick={() => setSelectedFeature(feature.id)}
              >
                <div className="feature-header">
                  <div className="feature-info">
                    <span className="feature-name">{feature.name}</span>
                    <span className="feature-type">{feature.type}</span>
                  </div>
                  <div 
                    className="feature-status-dot"
                    style={{ backgroundColor: getFeatureStatusColor(feature.status) }}
                  ></div>
                </div>
                <div className="feature-drift">
                  <span className="drift-label">Drift Score</span>
                  <span 
                    className="drift-value"
                    style={{ color: getFeatureStatusColor(feature.status) }}
                  >
                    {feature.drift.toFixed(2)}
                  </span>
                </div>
                <div className="drift-bar">
                  <div 
                    className="drift-progress"
                    style={{ 
                      width: `${Math.min(feature.drift * 100, 100)}%`,
                      backgroundColor: getFeatureStatusColor(feature.status)