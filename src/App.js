import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, BarChart, Bar, AreaChart, Area, ReferenceLine } from 'recharts';
import { BarChart3, AlertTriangle, TrendingUp, Activity, FileText, Globe, Eye, ArrowUp, ArrowDown, AlertCircle, CheckCircle, Zap, Shield, XCircle, Clock } from 'lucide-react';

// Sample data
const deploymentData = [
  { id: 1, name: 'US-East-1', lat: 39.0458, lng: -76.6413, status: 'healthy', latency: 45, throughput: 850, modelType: 'LLM' },
  { id: 2, name: 'EU-West-1', lat: 53.3478, lng: -6.2597, status: 'warning', latency: 72, throughput: 420, modelType: 'Vision' },
  { id: 3, name: 'Asia-Pacific', lat: 35.6762, lng: 139.6503, status: 'healthy', latency: 38, throughput: 920, modelType: 'LLM' },
  { id: 4, name: 'US-West-2', lat: 45.5152, lng: -122.6784, status: 'healthy', latency: 52, throughput: 680, modelType: 'NLP' },
  { id: 5, name: 'EU-Central', lat: 50.1109, lng: 8.6821, status: 'error', latency: 156, throughput: 120, modelType: 'Vision' },
  { id: 6, name: 'Singapore', lat: 1.3521, lng: 103.8198, status: 'healthy', latency: 41, throughput: 750, modelType: 'Edge' }
];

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
  { step: 100, loss: 0.8, accuracy: 0.65, forwardTime: 35, backwardTime: 52 },
  { step: 200, loss: 0.6, accuracy: 0.72, forwardTime: 33, backwardTime: 50 },
  { step: 300, loss: 0.45, accuracy: 0.78, forwardTime: 31, backwardTime: 48 },
  { step: 400, loss: 0.35, accuracy: 0.83, forwardTime: 30, backwardTime: 47 },
  { step: 500, loss: 0.28, accuracy: 0.87, forwardTime: 29, backwardTime: 46 },
  { step: 600, loss: 0.22, accuracy: 0.89, forwardTime: 28, backwardTime: 46 },
  { step: 700, loss: 0.18, accuracy: 0.91, forwardTime: 28, backwardTime: 46 },
  { step: 800, loss: 0.15, accuracy: 0.92, forwardTime: 28, backwardTime: 46 },
];

// Metric explanations for junior engineers
const metricExplanations = {
  'Current Accuracy': {
    definition: 'Percentage of correct predictions made by the model',
    whatItMeans: 'Higher is better. Shows how often your model gets the right answer.',
    goodRange: '85-95%',
    troubleshooting: {
      low: 'Model needs retraining with more or better quality data',
      high: 'Great! Monitor for overfitting if accuracy is suspiciously high (>98%)'
    }
  },
  'Avg Latency': {
    definition: 'Average time it takes for the model to make a prediction',
    whatItMeans: 'Lower is better. This affects user experience - users hate waiting.',
    goodRange: '< 100ms for real-time, < 1s for batch',
    troubleshooting: {
      high: 'Scale up infrastructure, optimize model, or use model compression',
      low: 'Excellent! Your users are getting fast responses'
    }
  },
  'Drift Score': {
    definition: 'How much your current data differs from training data',
    whatItMeans: 'Lower is better. High drift means your model may start failing.',
    goodRange: '< 0.3 good, 0.3-0.7 monitor, > 0.7 retrain',
    troubleshooting: {
      high: 'Retrain model with recent data - your data distribution has changed',
      low: 'Good! Your data is consistent with what the model was trained on'
    }
  },
  'Active Models': {
    definition: 'Number of model instances currently running',
    whatItMeans: 'More instances = can handle more requests but costs more money.',
    goodRange: 'Depends on traffic - monitor CPU/memory usage',
    troubleshooting: {
      high: 'Check if you need this many instances - might be wasting money',
      low: 'Make sure you can handle traffic spikes'
    }
  },
  'Training Loss': {
    definition: 'How "wrong" the model is during training (lower = better)',
    whatItMeans: 'Should decrease over time. If it stops decreasing, training may be stuck.',
    goodRange: 'Continuously decreasing, final value depends on problem',
    troubleshooting: {
      high: 'Try different learning rate, more training data, or different model architecture',
      plateau: 'Model may have learned all it can - check if accuracy is still improving'
    }
  },
  'Peak Memory': {
    definition: 'Maximum GPU/CPU memory used during training or inference',
    whatItMeans: 'Higher usage = more expensive. Too high = crashes.',
    goodRange: '< 80% of available memory for safety margin',
    troubleshooting: {
      high: 'Reduce batch size, use gradient checkpointing, or get bigger GPUs',
      low: 'You might be able to increase batch size for faster training'
    }
  },
  'Effective Throughput': {
    definition: 'How many data samples processed per second',
    whatItMeans: 'Higher = faster training/inference. Measures compute efficiency.',
    goodRange: 'Maximize within memory constraints',
    troubleshooting: {
      low: 'Check for data loading bottlenecks, increase batch size, or optimize preprocessing',
      high: 'Great! Your pipeline is efficient'
    }
  },
  'Features at Risk': {
    definition: 'Number of input features showing significant data drift',
    whatItMeans: 'Features that changed since training - may hurt model performance.',
    goodRange: '0 features at risk',
    troubleshooting: {
      high: 'Investigate why these features changed - data pipeline issue or real-world change?',
      zero: 'Excellent! Your features are stable'
    }
  },
  'Avg Drift Score': {
    definition: 'Average drift across all features',
    whatItMeans: 'Overall health of your data consistency.',
    goodRange: '< 0.3',
    troubleshooting: {
      high: 'Multiple features drifting - likely need model retraining',
      low: 'Good data consistency'
    }
  },
  'Days Since Retrain': {
    definition: 'How long since the model was last retrained',
    whatItMeans: 'Older models may become stale as real-world data changes.',
    goodRange: '< 30 days for dynamic domains, < 90 days for stable domains',
    troubleshooting: {
      high: 'Schedule retraining, especially if you see accuracy drops or high drift',
      low: 'Model is fresh'
    }
  }
};

// Chart explanations
const chartExplanations = {
  'ACCURACY': {
    explanation: 'Your model is getting more answers wrong than usual. This could mean: 1) Bad data coming in, 2) Real-world patterns changed, 3) Infrastructure issues.',
    action: 'Check data pipeline logs and compare recent predictions with expected outcomes.'
  },
  'LATENCY': {
    explanation: 'Users are waiting longer for responses. This hurts user experience and could be caused by: 1) Too much traffic, 2) Slow infrastructure, 3) Model complexity.',
    action: 'Add more servers in the affected region or optimize the model for faster inference.'
  },
  'CONFIDENCE': {
    explanation: 'Your model is consistently sure about its predictions. Stable confidence is good - it means the model is not getting confused by new data.',
    action: 'Keep monitoring. Sudden confidence drops could indicate data drift or model issues.'
  },
  'DRIFT SCORE': {
    explanation: 'Your input data has changed dramatically from training data. The model was never taught to handle this type of data, so it will perform poorly.',
    action: 'Stop using this model and retrain immediately with recent data. This is urgent!'
  }
};

// Status explanations
const statusExplanations = {
  'Below Threshold': {
    meaning: 'Model performance is below acceptable levels',
    urgency: 'HIGH',
    action: 'Immediate attention required - check data quality and consider retraining'
  },
  'Healthy': {
    meaning: 'All systems operating within normal parameters',
    urgency: 'LOW',
    action: 'Continue monitoring - no action needed'
  },
  'High Latency': {
    meaning: 'Response times are slower than expected',
    urgency: 'MEDIUM',
    action: 'Scale up infrastructure or optimize model performance'
  },
  'Normal': {
    meaning: 'Performance is within expected ranges',
    urgency: 'LOW',
    action: 'Keep monitoring for any changes'
  },
  'Stable': {
    meaning: 'Metrics are consistent and predictable',
    urgency: 'LOW',
    action: 'Good baseline established - watch for deviations'
  },
  'Critical': {
    meaning: 'System requires immediate intervention',
    urgency: 'CRITICAL',
    action: 'Stop current operations and investigate immediately'
  },
  'Converging Well': {
    meaning: 'Training is progressing smoothly and learning is happening',
    urgency: 'LOW',
    action: 'Continue training - everything looks good'
  },
  'Optimized': {
    meaning: 'System performance is running at optimal efficiency',
    urgency: 'LOW',
    action: 'Maintain current configuration'
  },
  'Operational': {
    meaning: 'System is running normally without issues',
    urgency: 'LOW',
    action: 'Continue normal operations'
  },
  'Warning': {
    meaning: 'System needs attention but is still functional',
    urgency: 'MEDIUM',
    action: 'Investigate and address the underlying issue'
  }
};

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

// Enhanced Metric Card Component
const MetricCard = ({ title, value, threshold, trend, unit = '', status = 'normal' }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  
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

  const explanation = metricExplanations[title];
  const isHigh = status === 'critical' || status === 'warning';

  const handleHelpClick = () => {
    setShowTooltip(prev => !prev);
  };

  // Close tooltip when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (showTooltip && !event.target.closest('.metric-card')) {
        setShowTooltip(false);
      }
    };

    if (showTooltip) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showTooltip]);

  return (
    <div className={`metric-card ${status}`} style={{ position: 'relative' }}>
      <div className="metric-header">
        <div className="metric-title-group">
          <h4>{title}</h4>
          {explanation && (
            <div 
              className="help-button"
              onClick={handleHelpClick}
              style={{ cursor: 'pointer', userSelect: 'none' }}
            >
              <Eye size={14} />
            </div>
          )}
        </div>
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

      {showTooltip && explanation && (
        <div className="metric-tooltip" style={{ position: 'absolute', zIndex: 1000 }}>
          <div className="tooltip-header">
            <h5>Help: {title}</h5>
            <div 
              className="tooltip-close-x"
              onClick={() => setShowTooltip(false)}
            >
              ✕
            </div>
          </div>
          
          <div className="tooltip-section">
            <h6>What is this?</h6>
            <p>{explanation.definition}</p>
          </div>
          
          <div className="tooltip-section">
            <h6>Why it matters</h6>
            <p>{explanation.whatItMeans}</p>
          </div>
          
          <div className="tooltip-section">
            <h6>Good range</h6>
            <p className="range-text">{explanation.goodRange}</p>
          </div>
          
          <div className="tooltip-section">
            <h6>What to do</h6>
            <p className={isHigh ? 'troubleshoot-warning' : 'troubleshoot-good'}>
              {isHigh ? 
                (explanation.troubleshooting.high || explanation.troubleshooting.plateau) : 
                (explanation.troubleshooting.low || explanation.troubleshooting.zero)
              }
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// Enhanced Chart Insight Component
const ChartInsight = ({ chartType, icon: Icon, insight }) => {
  const [showExplanation, setShowExplanation] = useState(false);
  const explanation = chartExplanations[chartType];

  return (
    <div className="chart-insight">
      <Icon size={14} />
      <span>{insight}</span>
      {explanation && (
        <>
          <button 
            className="insight-help-button"
            onMouseEnter={() => setShowExplanation(true)}
            onMouseLeave={() => setShowExplanation(false)}
            onClick={() => setShowExplanation(!showExplanation)}
          >
            ?
          </button>
          
          {showExplanation && (
            <div className="insight-explanation">
              <div className="explanation-section">
                <h6>What's happening?</h6>
                <p>{explanation.explanation}</p>
              </div>
              <div className="explanation-section">
                <h6>What should I do?</h6>
                <p className="action-text">{explanation.action}</p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// Enhanced Status Indicator Component
const StatusIndicator = ({ status, showHelp = true }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const explanation = statusExplanations[status];

  const getUrgencyColor = (urgency) => {
    switch(urgency) {
      case 'CRITICAL': return '#ef4444';
      case 'HIGH': return '#f59e0b';
      case 'MEDIUM': return '#3b82f6';
      case 'LOW': return '#10b981';
      default: return '#6b7280';
    }
  };

  return (
    <div className="status-indicator-container">
      <span className={`status-indicator ${status.toLowerCase().replace(/\s+/g, '-')}`}>
        {status}
      </span>
      {showHelp && explanation && (
        <>
          <button 
            className="status-help-button"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            onClick={() => setShowTooltip(!showTooltip)}
          >
            ?
          </button>
          
          {showTooltip && (
            <div className="status-tooltip">
              <div className="status-explanation">
                <h6>What this means</h6>
                <p>{explanation.meaning}</p>
              </div>
              <div className="status-urgency">
                <h6>Priority Level</h6>
                <span 
                  className="urgency-badge"
                  style={{ backgroundColor: getUrgencyColor(explanation.urgency) }}
                >
                  {explanation.urgency}
                </span>
              </div>
              <div className="status-action">
                <h6>Recommended Action</h6>
                <p className="action-recommendation">{explanation.action}</p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// Enhanced Overview Page Component
const OverviewPage = ({ learningMode = false }) => {
  const [showModal, setShowModal] = useState(null);
  const [retrainingStatus, setRetrainingStatus] = useState('idle');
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
              <StatusIndicator 
                status={currentAccuracy < 0.85 ? 'Below Threshold' : 'Healthy'} 
              />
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
          <ChartInsight 
            chartType="ACCURACY" 
            icon={AlertCircle} 
            insight="Accuracy dropped 8% in last hour. Check recent data quality."
          />
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3>LATENCY</h3>
            <div className="chart-actions">
              <StatusIndicator 
                status={currentLatency > 60 ? 'High Latency' : 'Normal'} 
              />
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
          <ChartInsight 
            chartType="LATENCY" 
            icon={Zap} 
            insight="Latency increased 15% in US-East region. Scale additional instances."
          />
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3>CONFIDENCE</h3>
            <div className="chart-actions">
              <StatusIndicator status="Stable" />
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
          <ChartInsight 
            chartType="CONFIDENCE" 
            icon={CheckCircle} 
            insight="Confidence scores remain stable across all regions."
          />
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <h3>DRIFT SCORE</h3>
            <div className="chart-actions">
              <StatusIndicator status="Critical" />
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
          <ChartInsight 
            chartType="DRIFT SCORE" 
            icon={Shield} 
            insight="Feature X showing 90% drift. Retrain model with recent data immediately."
          />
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

// Enhanced Training Page Component
const TrainingPage = () => {
  const currentData = trainingData[trainingData.length - 1];
  const totalIterationTime = currentData.forwardTime + currentData.backwardTime;
  const batchSize = 64;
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
              <StatusIndicator status="Converging Well" />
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
              <StatusIndicator status="Optimized" />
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
    </div>
  );
};

// Enhanced Spatial Page Component
const SpatialPage = () => {
  const [selectedDeployment, setSelectedDeployment] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Get theme from parent context or prop
  React.useEffect(() => {
    const appContainer = document.querySelector('.app-container');
    setIsDarkMode(!appContainer?.classList.contains('light'));
  }, []);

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

  const RotatingGlobe = () => {
    const [rotation, setRotation] = useState(0);

    React.useEffect(() => {
      const interval = setInterval(() => {
        setRotation(prev => (prev + 0.5) % 360);
      }, 50);
      return () => clearInterval(interval);
    }, []);

    const globeSize = 300;
    const radius = globeSize / 2 - 20;
    const centerX = globeSize / 2;
    const centerY = globeSize / 2;

    // Convert lat/lng to 3D coordinates and project to 2D
    const projectPoint = (lat, lng) => {
      const adjustedLng = lng + rotation;
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (adjustedLng) * (Math.PI / 180);
      
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.cos(phi);
      const z = radius * Math.sin(phi) * Math.sin(theta);
      
      // Simple orthographic projection
      const projectedX = centerX + x * 0.8;
      const projectedY = centerY - y * 0.8;
      const visible = z > -radius * 0.3; // Points on the front hemisphere
      
      return { x: projectedX, y: projectedY, visible, z };
    };

    return (
      <div className="rotating-globe-container">
        <svg width={globeSize} height={globeSize} className="globe-svg">
          {/* Globe outline */}
          <circle
            cx={centerX}
            cy={centerY}
            r={radius}
            fill={isDarkMode ? 'url(#globeGradientDark)' : 'url(#globeGradientLight)'}
            stroke={isDarkMode ? '#444' : '#cbd5e1'}
            strokeWidth="1"
          />
          
          {/* Globe gradients */}
          <defs>
            <radialGradient id="globeGradientDark" cx="0.3" cy="0.3">
              <stop offset="0%" stopColor="#2a2a2a" />
              <stop offset="70%" stopColor="#1a1a1a" />
              <stop offset="100%" stopColor="#0a0a0a" />
            </radialGradient>
            <radialGradient id="globeGradientLight" cx="0.3" cy="0.3">
              <stop offset="0%" stopColor="#f1f5f9" />
              <stop offset="70%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </radialGradient>
          </defs>
          
          {/* Grid lines for latitude */}
          {[-60, -30, 0, 30, 60].map(lat => {
            const points = [];
            for (let lng = -180; lng <= 180; lng += 10) {
              const point = projectPoint(lat, lng);
              if (point.visible) {
                points.push(`${point.x},${point.y}`);
              }
            }
            return (
              <polyline
                key={`lat-${lat}`}
                points={points.join(' ')}
                fill="none"
                stroke={isDarkMode ? '#333' : '#94a3b8'}
                strokeWidth="0.5"
                opacity="0.3"
              />
            );
          })}
          
          {/* Grid lines for longitude */}
          {[-120, -60, 0, 60, 120].map(baseLng => {
            const points = [];
            for (let lat = -90; lat <= 90; lat += 5) {
              const point = projectPoint(lat, baseLng);
              if (point.visible) {
                points.push(`${point.x},${point.y}`);
              }
            }
            return (
              <polyline
                key={`lng-${baseLng}`}
                points={points.join(' ')}
                fill="none"
                stroke={isDarkMode ? '#333' : '#94a3b8'}
                strokeWidth="0.5"
                opacity="0.3"
              />
            );
          })}
          
          {/* Deployment points */}
          {deploymentData.map((deployment, index) => {
            const point = projectPoint(deployment.lat, deployment.lng);
            if (!point.visible) return null;
            
            const size = 8 + (point.z + radius) / radius * 4; // Size based on depth
            const opacity = 0.7 + (point.z + radius) / (radius * 2) * 0.3;
            
            // Smart label positioning to avoid collisions
            const getLabelPosition = (point, index, size) => {
              const baseOffset = size + 12;
              const positions = [
                { x: point.x, y: point.y - baseOffset, anchor: 'middle' }, // top
                { x: point.x + baseOffset, y: point.y - 4, anchor: 'start' }, // right
                { x: point.x, y: point.y + baseOffset + 8, anchor: 'middle' }, // bottom
                { x: point.x - baseOffset, y: point.y - 4, anchor: 'end' }, // left
                { x: point.x + baseOffset * 0.7, y: point.y - baseOffset * 0.7, anchor: 'start' }, // top-right
                { x: point.x - baseOffset * 0.7, y: point.y - baseOffset * 0.7, anchor: 'end' }, // top-left
              ];
              
              // Use different positions for different deployments to spread them out
              const positionIndex = index % positions.length;
              return positions[positionIndex];
            };
            
            const labelPos = getLabelPosition(point, index, size);
            
            return (
              <g key={deployment.id}>
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={size}
                  fill={getStatusColor(deployment.status)}
                  opacity={opacity}
                  stroke="#fff"
                  strokeWidth="1"
                  className="deployment-circle"
                  onClick={() => setSelectedDeployment(deployment)}
                  style={{ cursor: 'pointer' }}
                />
                
                {/* Connection line from point to label */}
                <line
                  x1={point.x}
                  y1={point.y}
                  x2={labelPos.x}
                  y2={labelPos.y - 4}
                  stroke={isDarkMode ? 'rgba(255,255,255,0.3)' : 'rgba(30,41,59,0.3)'}
                  strokeWidth="1"
                  opacity={opacity * 0.6}
                  className="label-connector"
                />
                
                {/* Label background for better readability */}
                <rect
                  x={labelPos.anchor === 'middle' ? labelPos.x - 25 : 
                     labelPos.anchor === 'start' ? labelPos.x - 2 : labelPos.x - 48}
                  y={labelPos.y - 12}
                  width="50"
                  height="16"
                  fill={isDarkMode ? 'rgba(26,26,26,0.9)' : 'rgba(248,250,252,0.9)'}
                  stroke={isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(30,41,59,0.2)'}
                  strokeWidth="1"
                  rx="3"
                  opacity={opacity * 0.9}
                  className="label-background"
                />
                
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor={labelPos.anchor}
                  fill={isDarkMode ? '#fff' : '#1e293b'}
                  fontSize="9"
                  fontWeight="600"
                  opacity={opacity}
                  className="deployment-label"
                >
                  {deployment.name}
                </text>
              </g>
            );
          })}
        </svg>
        
        <div className="globe-controls">
          <div className="rotation-indicator">
            <div className="rotation-text">🌍 Auto-rotating</div>
          </div>
        </div>
      </div>
    );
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
          
          {/* Deployment points on flat map */}
          {deploymentData.map(deployment => {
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
        <h2>Global Deployment View</h2>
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
          </div>
          
          <RotatingGlobe />
          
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
                  label={{ value: 'Deployment Region', position: 'insideBottom', offset: -5, style: { textAnchor: 'middle', fontSize: 10, fill: '#9CA3AF' } }}
                />
                <YAxis 
                  label={{ value: 'Throughput (req/s)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 10, fill: '#9CA3AF' } }}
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
                  label={{ value: 'Deployment Region', position: 'insideBottom', offset: -5, style: { textAnchor: 'middle', fontSize: 10, fill: '#9CA3AF' } }}
                />
                <YAxis 
                  label={{ value: 'Latency (ms)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 10, fill: '#9CA3AF' } }}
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

// Enhanced Drift Page Component
const DriftPage = () => {
  const [selectedFeature, setSelectedFeature] = useState('feature_x');

  const featureList = [
    { id: 'feature_x', name: 'Feature X', type: 'Numerical', drift: 0.89, status: 'critical' },
    { id: 'feature_y', name: 'Feature Y', type: 'Categorical', drift: 0.23, status: 'good' },
    { id: 'feature_z', name: 'Feature Z', type: 'Numerical', drift: 0.67, status: 'warning' },
    { id: 'feature_a', name: 'Feature A', type: 'Text', drift: 0.45, status: 'warning' },
    { id: 'feature_b', name: 'Feature B', type: 'Numerical', drift: 0.12, status: 'good' },
    { id: 'feature_c', name: 'Feature C', type: 'Categorical', drift: 0.78, status: 'warning' }
  ];

  const distributionData = [
    { bin: '0-10', training: 120, production: 45, drift: 0.8 },
    { bin: '10-20', training: 200, production: 180, drift: 0.1 },
    { bin: '20-30', training: 350, production: 380, drift: 0.08 },
    { bin: '30-40', training: 280, production: 420, drift: 0.5 }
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
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Analysis Panel */}
        <div className="analysis-panel">
          <div className="analysis-header">
            <h3>{selectedFeatureData?.name} Analysis</h3>
          </div>

          {/* Distribution Comparison */}
          <div className="chart-container large">
            <div className="chart-header">
              <h4>Distribution Comparison: Training vs Production</h4>
            </div>
            <ResponsiveContainer width="100%" height="80%">
              <BarChart data={distributionData}>
                <XAxis 
                  dataKey="bin" 
                  label={{ value: 'Value Range', position: 'insideBottom', offset: -5, style: { textAnchor: 'middle', fontSize: 12, fill: '#9CA3AF' } }}
                />
                <YAxis 
                  label={{ value: 'Frequency', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 12, fill: '#9CA3AF' } }}
                />
                <Bar dataKey="training" fill="#8b5cf6" name="Training" />
                <Bar dataKey="production" fill="#06b6d4" name="Production" />
              </BarChart>
            </ResponsiveContainer>
            <div className="chart-insight">
              <AlertCircle size={14} />
              <span>Significant distribution shift detected in {selectedFeatureData?.name}. Production data shows different patterns than training.</span>
            </div>
          </div>
          
          {/* Drift Over Time */}
          <div className="chart-container">
            <div className="chart-header">
              <h4>{selectedFeatureData?.name} Drift Over Time</h4>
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
              <span>Drift has been steadily increasing over the past week, crossing critical threshold.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Enhanced Logs Page Component
const LogsPage = () => {
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedSource, setSelectedSource] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedLog, setSelectedLog] = useState(null);

  const logSources = ['all', 'model_server', 'inference_engine', 'data_pipeline', 'monitoring'];
  const logLevels = ['all', 'error', 'warning', 'info', 'debug'];

  const logEntries = [
    {
      id: 1,
      timestamp: '2024-12-19 14:32:15.234',
      level: 'error',
      source: 'model_server',
      message: 'Model inference failed for request_id: req_789abc - GPU memory exhausted',
      details: {
        request_id: 'req_789abc',
        model_version: 'v2.1.3',
        gpu_memory: '11.2GB/12GB'
      },
      tags: ['gpu', 'memory', 'inference']
    },
    {
      id: 2,
      timestamp: '2024-12-19 14:31:58.127',
      level: 'warning',
      source: 'data_pipeline',
      message: 'Data quality check failed - 15% missing values detected in feature_x',
      details: {
        batch_id: 'batch_456def',
        missing_percentage: 15.3,
        affected_features: ['feature_x', 'feature_y']
      },
      tags: ['data_quality', 'features', 'validation']
    }
  ];

  const filteredLogs = logEntries.filter(log => {
    const matchesLevel = selectedLevel === 'all' || log.level === selectedLevel;
    const matchesSource = selectedSource === 'all' || log.source === selectedSource;
    const matchesSearch = searchQuery === '' || 
      log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesLevel && matchesSource && matchesSearch;
  });

  const getLevelIcon = (level) => {
    switch(level) {
      case 'error': return <XCircle size={16} />;
      case 'warning': return <AlertTriangle size={16} />;
      case 'info': return <CheckCircle size={16} />;
      default: return <AlertCircle size={16} />;
    }
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <h2>System Logs</h2>
        <p>Real-time system logs with advanced filtering and debugging tools</p>
      </div>

      {/* Controls and Filters */}
      <div className="logs-controls">
        <div className="controls-left">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search logs, tags, or error codes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          
          <select 
            value={selectedLevel} 
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="filter-select"
          >
            {logLevels.map(level => (
              <option key={level} value={level}>
                {level === 'all' ? 'All Levels' : level.charAt(0).toUpperCase() + level.slice(1)}
              </option>
            ))}
          </select>

          <select 
            value={selectedSource} 
            onChange={(e) => setSelectedSource(e.target.value)}
            className="filter-select"
          >
            {logSources.map(source => (
              <option key={source} value={source}>
                {source === 'all' ? 'All Sources' : source.replace('_', ' ').toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        <div className="controls-right">
          <button 
            className={`auto-refresh-btn ${autoRefresh ? 'active' : ''}`}
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            <Activity size={16} />
            Auto-refresh
          </button>
        </div>
      </div>

      <div className="logs-layout">
        {/* Main Logs List */}
        <div className="logs-list">
          <div className="logs-header">
            <h3>System Logs ({filteredLogs.length} entries)</h3>
          </div>

          <div className="logs-container">
            {filteredLogs.map(log => (
              <div 
                key={log.id} 
                className={`log-entry ${log.level} ${selectedLog?.id === log.id ? 'selected' : ''}`}
                onClick={() => setSelectedLog(log)}
              >
                <div className="log-main">
                  <div className="log-header">
                    <div className="log-level">
                      {getLevelIcon(log.level)}
                      <span>{log.level.toUpperCase()}</span>
                    </div>
                    <div className="log-timestamp">{log.timestamp}</div>
                  </div>
                  
                  <div className="log-message">{log.message}</div>
                  
                  <div className="log-meta">
                    <div className="log-source">{log.source}</div>
                    <div className="log-tags">
                      {log.tags.map(tag => (
                        <span key={tag} className="log-tag">#{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {selectedLog?.id === log.id && (
                  <div className="log-details">
                    <h4>Log Details</h4>
                    <div className="details-grid">
                      {Object.entries(log.details).map(([key, value]) => (
                        <div key={key} className="detail-item">
                          <span className="detail-key">{key.replace('_', ' ')}:</span>
                          <span className="detail-value">{typeof value === 'object' ? JSON.stringify(value) : value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Main App Component
const ModelPulse = () => {
  const [currentPage, setCurrentPage] = useState('overview');
  const [isDarkMode, setIsDarkMode] = useState(true);

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
    { id: 'training', label: 'Training', icon: TrendingUp },
    { id: 'spatial', label: 'Spatial', icon: Globe },
    { id: 'drift', label: 'Drift', icon: Activity },
    { id: 'logs', label: 'Logs', icon: FileText }
  ];

  const renderPage = () => {
    switch(currentPage) {
      case 'overview': return <OverviewPage />;
      case 'alerts': return <AlertsPage />;
      case 'training': return <TrainingPage />;
      case 'spatial': return <SpatialPage />;
      case 'drift': return <DriftPage />;
      case 'logs': return <LogsPage />;
      default: return <OverviewPage />;
    }
  };

  return (
    <div className={`app-container ${isDarkMode ? 'dark' : 'light'}`}>
      {/* Sidebar */}
      <div className="sidebar">
        <div className="logo-section">
          <div className="logo">
            <div className="logo-icon"></div>
            <h1>ModelPulse</h1>
          </div>
          <div className="header-controls">
            {/* Theme Toggle */}
            <button 
              className="theme-toggle"
              onClick={() => setIsDarkMode(!isDarkMode)}
              title={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>

        <nav className="nav">
          {menuItems.map(item => {
            const IconComponent = item.icon;
            return (
              <div 
                key={item.id}
                className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
                onClick={() => setCurrentPage(item.id)}
              >
                <IconComponent size={20} />
                <span>{item.label}</span>
              </div>
            );
          })}
        </nav>

        <div className="interface-placeholder">
          <div className="placeholder-text">Live Model Metrics</div>
          <div className="metric-mini-grid">
            <div className="mini-metric">
              <span className="mini-label">Uptime</span>
              <span className="mini-value">99.8%</span>
            </div>
            <div className="mini-metric">
              <span className="mini-label">Requests/s</span>
              <span className="mini-value">1.2K</span>
            </div>
            <div className="mini-metric">
              <span className="mini-label">Avg Latency</span>
              <span className="mini-value">45ms</span>
            </div>
            <div className="mini-metric">
              <span className="mini-label">Error Rate</span>
              <span className="mini-value">0.02%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {renderPage()}
      </div>

      <style>{`
        .app-container {
          display: flex;
          height: 100vh;
          background: #0f0f0f;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: #ffffff;
        }

        .learning-mode-banner {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          border-radius: 12px;
          margin-bottom: 24px;
          padding: 16px;
          box-shadow: 0 4px 15px rgba(245, 158, 11, 0.3);
        }

        .learning-banner-content {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .learning-banner-icon {
          font-size: 24px;
        }

        .learning-banner-text {
          flex: 1;
          color: #ffffff;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .learning-banner-dismiss {
          background: rgba(255, 255, 255, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 6px;
          padding: 8px 16px;
          color: #ffffff;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .learning-banner-dismiss:hover {
          background: rgba(255, 255, 255, 0.3);
          transform: translateY(-1px);
        }

        .critical-alert-banner {
          background: linear-gradient(90deg, #ef4444, #dc2626);
          border-radius: 12px;
          margin-bottom: 24px;
          padding: 16px;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
          50% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
          100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }

        .alert-banner-content {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .alert-banner-icon {
          color: #ffffff;
        }

        .alert-banner-text {
          flex: 1;
          color: #ffffff;
          font-weight: 500;
        }

        .alert-banner-action {
          background: rgba(255, 255, 255, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.3);
          border-radius: 8px;
          padding: 8px 16px;
          color: #ffffff;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          transition: all 0.2s ease;
        }

        .alert-banner-actions {
          display: flex;
          gap: 8px;
        }

        .alert-banner-action.secondary {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(4px);
        }

        .modal-content {
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border: 1px solid #2a2a2a;
          border-radius: 16px;
          padding: 32px;
          max-width: 500px;
          width: 90%;
          max-height: 80vh;
          overflow-y: auto;
        }

        .modal-content h3 {
          font-size: 20px;
          font-weight: 600;
          margin: 0 0 16px 0;
          color: #ffffff;
        }

        .modal-content p {
          color: #9ca3af;
          margin: 0 0 24px 0;
          line-height: 1.5;
        }

        .modal-actions {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
        }

        .modal-actions button {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid #2a2a2a;
          border-radius: 8px;
          padding: 10px 20px;
          color: #9ca3af;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .modal-actions button.primary {
          background: linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%);
          border-color: #8b5cf6;
          color: #ffffff;
        }

        .investigation-details {
          background: rgba(139, 92, 246, 0.05);
          border: 1px solid rgba(139, 92, 246, 0.2);
          border-radius: 8px;
          padding: 16px;
          margin: 16px 0;
        }

        .alert-timeline {
          background: rgba(255, 255, 255, 0.02);
          border-radius: 8px;
          padding: 16px;
          margin: 16px 0;
        }

        .timeline-item {
          display: flex;
          gap: 16px;
          align-items: center;
          padding: 8px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .timeline-item:last-child {
          border-bottom: none;
        }

        .sidebar {
          width: 280px;
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border-right: 1px solid #2a2a2a;
          display: flex;
          flex-direction: column;
          padding: 24px;
          gap: 32px;
        }

        .logo-section {
          border-bottom: 1px solid #2a2a2a;
          padding-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .header-controls {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .learning-mode-toggle {
          background: rgba(245, 158, 11, 0.1);
          border: 1px solid rgba(245, 158, 11, 0.2);
          border-radius: 8px;
          padding: 8px 12px;
          color: #f59e0b;
          cursor: pointer;
          font-size: 16px;
          transition: all 0.2s ease;
          position: relative;
        }

        .learning-mode-toggle:hover {
          background: rgba(245, 158, 11, 0.2);
          border-color: #f59e0b;
          transform: scale(1.05);
        }

        .learning-mode-toggle.active {
          background: rgba(245, 158, 11, 0.3);
          border-color: #f59e0b;
          box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.2);
        }

        .learning-mode-toggle.active::after {
          content: '';
          position: absolute;
          top: -2px;
          right: -2px;
          width: 8px;
          height: 8px;
          background: #f59e0b;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }

        /* Learning Mode Enhancements */
        .app-container.learning-mode .help-button {
          animation: bounce 2s infinite;
          opacity: 1;
          border-color: #f59e0b;
          background: rgba(245, 158, 11, 0.2);
          color: #f59e0b;
        }

        .app-container.learning-mode .status-help-button {
          animation: bounce 2s infinite;
          border-color: #f59e0b;
          background: rgba(245, 158, 11, 0.2);
          color: #f59e0b;
        }

        .app-container.learning-mode .insight-help-button {
          animation: bounce 2s infinite;
          border-color: #f59e0b;
          background: rgba(245, 158, 11, 0.2);
          color: #f59e0b;
        }

        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% {
            transform: translateY(0) scale(1);
          }
          40% {
            transform: translateY(-3px) scale(1.1);
          }
          60% {
            transform: translateY(-1px) scale(1.05);
          }
        }

        .theme-toggle {
          background: rgba(139, 92, 246, 0.1);
          border: 1px solid rgba(139, 92, 246, 0.2);
          border-radius: 8px;
          padding: 8px 12px;
          color: #8b5cf6;
          cursor: pointer;
          font-size: 16px;
          transition: all 0.2s ease;
        }

        .theme-toggle:hover {
          background: rgba(139, 92, 246, 0.2);
          border-color: #8b5cf6;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .logo-icon {
          width: 32px;
          height: 32px;
          background: linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%);
          border-radius: 8px;
        }

        .logo h1 {
          font-size: 24px;
          font-weight: 700;
          margin: 0;
          background: linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .nav {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          color: #9ca3af;
        }

        .nav-item:hover {
          background: rgba(139, 92, 246, 0.1);
          color: #ffffff;
        }

        .nav-item.active {
          background: linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%);
          color: #ffffff;
        }

        .interface-placeholder {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 16px;
          padding: 20px;
          background: rgba(139, 92, 246, 0.05);
          border-radius: 12px;
          border: 1px solid rgba(139, 92, 246, 0.2);
        }

        .placeholder-text {
          font-size: 14px;
          color: #8b5cf6;
          text-align: center;
          font-weight: 600;
        }

        .metric-mini-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .mini-metric {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 8px;
          background: rgba(139, 92, 246, 0.1);
          border-radius: 6px;
          border: 1px solid rgba(139, 92, 246, 0.2);
        }

        .mini-label {
          font-size: 10px;
          color: #9ca3af;
          margin-bottom: 4px;
        }

        .mini-value {
          font-size: 14px;
          font-weight: 700;
          color: #8b5cf6;
        }

        .main-content {
          flex: 1;
          padding: 32px;
          overflow-y: auto;
        }

        .page-content {
          max-width: 1400px;
          margin: 0 auto;
        }

        .page-header {
          margin-bottom: 32px;
        }

        .page-header h2 {
          font-size: 32px;
          font-weight: 700;
          margin: 0 0 8px 0;
          background: linear-gradient(135deg, #ffffff 0%, #9ca3af 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .page-header p {
          color: #9ca3af;
          margin: 0;
          font-size: 16px;
        }

        .metrics-summary, .drift-summary {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 32px;
        }

        .metric-card {
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border: 1px solid #2a2a2a;
          border-radius: 16px;
          padding: 24px;
          position: relative;
          overflow: visible;
        }

        .metric-card.critical {
          border-left: 4px solid #ef4444;
        }

        .metric-card.warning {
          border-left: 4px solid #f59e0b;
        }

        .metric-card.good {
          border-left: 4px solid #10b981;
        }

        .metric-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .metric-title-group {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .metric-header h4 {
          font-size: 14px;
          font-weight: 500;
          margin: 0;
          color: #9ca3af;
        }

        .help-button {
          background: rgba(139, 92, 246, 0.1);
          border: 1px solid rgba(139, 92, 246, 0.2);
          border-radius: 4px;
          padding: 4px;
          color: #8b5cf6;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          opacity: 0.7;
          min-width: 24px;
          min-height: 24px;
        }

        .help-button:hover {
          background: rgba(139, 92, 246, 0.2);
          border-color: #8b5cf6;
          opacity: 1;
          transform: scale(1.1);
        }

        .metric-tooltip {
          position: absolute;
          top: -20px;
          left: 50%;
          transform: translateX(-50%);
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border: 1px solid #8b5cf6;
          border-radius: 12px;
          padding: 16px;
          width: 320px;
          z-index: 1000;
          box-shadow: 0 8px 25px rgba(139, 92, 246, 0.3);
          animation: tooltipFadeIn 0.2s ease-out;
        }

        .metric-tooltip::before {
          content: '';
          position: absolute;
          bottom: -8px;
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 0;
          border-left: 8px solid transparent;
          border-right: 8px solid transparent;
          border-top: 8px solid #8b5cf6;
        }

        .metric-tooltip::after {
          content: '';
          position: absolute;
          bottom: -7px;
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 0;
          border-left: 7px solid transparent;
          border-right: 7px solid transparent;
          border-top: 7px solid #1a1a1a;
        }

        @keyframes tooltipFadeIn {
          from {
            opacity: 0;
            transform: translateX(-50%) translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
        }

        .tooltip-section {
          margin-bottom: 12px;
        }

        .tooltip-section:last-child {
          margin-bottom: 0;
        }

        .tooltip-section h5 {
          font-size: 12px;
          font-weight: 600;
          color: #8b5cf6;
          margin: 0 0 4px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .tooltip-section p {
          font-size: 12px;
          line-height: 1.4;
          margin: 0;
          color: #e5e7eb;
        }

        .range-text {
          color: #10b981 !important;
          font-weight: 500;
        }

        .troubleshoot-warning {
          color: #f59e0b !important;
          font-weight: 500;
        }

        .troubleshoot-good {
          color: #10b981 !important;
          font-weight: 500;
        }

        .tooltip-close {
          margin-top: 12px;
          padding-top: 8px;
          border-top: 1px solid rgba(139, 92, 246, 0.2);
          text-align: center;
        }

        .tooltip-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          padding-bottom: 8px;
          border-bottom: 1px solid rgba(139, 92, 246, 0.2);
        }

        .tooltip-header h5 {
          font-size: 14px;
          font-weight: 600;
          color: #8b5cf6;
          margin: 0;
        }

        .tooltip-close-x {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: 50%;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ef4444;
          cursor: pointer;
          font-size: 12px;
          font-weight: bold;
          transition: all 0.2s ease;
        }

        .tooltip-close-x:hover {
          background: rgba(239, 68, 68, 0.2);
          border-color: #ef4444;
          transform: scale(1.1);
        }

        .tooltip-section h6 {
          font-size: 12px;
          font-weight: 600;
          color: #8b5cf6;
          margin: 0 0 4px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .close-tooltip-btn {
          background: rgba(139, 92, 246, 0.1);
          border: 1px solid rgba(139, 92, 246, 0.2);
          border-radius: 4px;
          padding: 4px 8px;
          color: #8b5cf6;
          cursor: pointer;
          font-size: 10px;
          transition: all 0.2s ease;
        }

        .close-tooltip-btn:hover {
          background: rgba(139, 92, 246, 0.2);
          border-color: #8b5cf6;
        }

        .trend-up {
          color: #10b981;
        }

        .trend-down {
          color: #ef4444;
        }

        .metric-value {
          font-size: 28px;
          font-weight: 700;
          margin: 8px 0;
        }

        .metric-threshold {
          font-size: 12px;
          color: #6b7280;
        }

        .charts-grid, .training-enhanced-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 24px;
          margin-bottom: 32px;
        }

        .chart-container {
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border: 1px solid #2a2a2a;
          border-radius: 16px;
          padding: 24px;
          height: 300px;
          display: flex;
          flex-direction: column;
        }

        .chart-container.large {
          grid-column: span 2;
          height: 400px;
        }

        .chart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .chart-header h3, .chart-header h4 {
          font-size: 14px;
          font-weight: 600;
          margin: 0;
          color: #9ca3af;
          letter-spacing: 0.5px;
        }

        .chart-actions {
          display: flex;
          gap: 8px;
        }

        .status-indicator-container {
          display: flex;
          align-items: center;
          gap: 6px;
          position: relative;
        }

        .status-indicator {
          padding: 4px 12px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 500;
        }

        .status-indicator.below-threshold {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }

        .status-indicator.healthy {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }

        .status-indicator.high-latency {
          background: rgba(245, 158, 11, 0.2);
          color: #f59e0b;
        }

        .status-indicator.normal {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }

        .status-indicator.stable {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }

        .status-indicator.critical {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }

        .status-indicator.converging-well {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }

        .status-indicator.optimized {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }

        .status-indicator.operational {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }

        .status-indicator.warning {
          background: rgba(245, 158, 11, 0.2);
          color: #f59e0b;
        }

        .status-help-button {
          background: rgba(139, 92, 246, 0.2);
          border: 1px solid rgba(139, 92, 246, 0.3);
          border-radius: 50%;
          width: 14px;
          height: 14px;
          color: #8b5cf6;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 9px;
          font-weight: bold;
          transition: all 0.2s ease;
        }

        .status-help-button:hover {
          background: rgba(139, 92, 246, 0.3);
          border-color: #8b5cf6;
          transform: scale(1.1);
        }

        .status-tooltip {
          position: absolute;
          top: -10px;
          right: 0;
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border: 1px solid #8b5cf6;
          border-radius: 12px;
          padding: 12px;
          width: 250px;
          z-index: 300;
          box-shadow: 0 8px 25px rgba(139, 92, 246, 0.3);
          animation: tooltipFadeIn 0.2s ease-out;
        }

        .status-explanation, .status-urgency, .status-action {
          margin-bottom: 8px;
        }

        .status-action {
          margin-bottom: 0;
        }

        .status-explanation h6, .status-urgency h6, .status-action h6 {
          font-size: 10px;
          font-weight: 600;
          color: #8b5cf6;
          margin: 0 0 4px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .status-explanation p, .status-action p {
          font-size: 11px;
          line-height: 1.4;
          margin: 0;
          color: #e5e7eb;
        }

        .urgency-badge {
          font-size: 9px;
          font-weight: 700;
          color: #ffffff;
          padding: 2px 6px;
          border-radius: 4px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .action-recommendation {
          color: #f59e0b !important;
          font-weight: 500;
        }

        .chart-insight {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 12px;
          padding: 8px 12px;
          background: rgba(139, 92, 246, 0.1);
          border-radius: 8px;
          font-size: 12px;
          color: #9ca3af;
          position: relative;
        }

        .insight-help-button {
          background: rgba(139, 92, 246, 0.2);
          border: 1px solid rgba(139, 92, 246, 0.3);
          border-radius: 50%;
          width: 16px;
          height: 16px;
          color: #8b5cf6;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 10px;
          font-weight: bold;
          transition: all 0.2s ease;
          margin-left: auto;
        }

        .insight-help-button:hover {
          background: rgba(139, 92, 246, 0.3);
          border-color: #8b5cf6;
          transform: scale(1.1);
        }

        .insight-explanation {
          position: absolute;
          top: -10px;
          right: 0;
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border: 1px solid #8b5cf6;
          border-radius: 12px;
          padding: 12px;
          width: 280px;
          z-index: 200;
          box-shadow: 0 8px 25px rgba(139, 92, 246, 0.3);
          animation: tooltipFadeIn 0.2s ease-out;
        }

        .explanation-section {
          margin-bottom: 8px;
        }

        .explanation-section:last-child {
          margin-bottom: 0;
        }

        .explanation-section h6 {
          font-size: 11px;
          font-weight: 600;
          color: #8b5cf6;
          margin: 0 0 4px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .explanation-section p {
          font-size: 11px;
          line-height: 1.4;
          margin: 0;
          color: #e5e7eb;
        }

        .action-text {
          color: #f59e0b !important;
          font-weight: 500;
        }

        .recommendations-section {
          margin-top: 32px;
        }

        .recommendations-section h3 {
          font-size: 20px;
          font-weight: 600;
          margin: 0 0 16px 0;
          color: #ffffff;
        }

        .recommendations-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 16px;
        }

        .recommendation-card {
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border: 1px solid #2a2a2a;
          border-radius: 12px;
          padding: 20px;
          display: flex;
          gap: 16px;
          align-items: flex-start;
        }

        .recommendation-card.urgent {
          border-left: 4px solid #ef4444;
        }

        .recommendation-card.warning {
          border-left: 4px solid #f59e0b;
        }

        .recommendation-card.info {
          border-left: 4px solid #3b82f6;
        }

        .recommendation-icon {
          flex-shrink: 0;
          padding: 8px;
          border-radius: 8px;
          background: rgba(139, 92, 246, 0.1);
          color: #8b5cf6;
        }

        .recommendation-content {
          flex: 1;
        }

        .recommendation-content h4 {
          font-size: 16px;
          font-weight: 600;
          margin: 0 0 8px 0;
          color: #ffffff;
        }

        .recommendation-content p {
          font-size: 14px;
          color: #9ca3af;
          margin: 0 0 12px 0;
        }

        .recommendation-action {
          background: linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%);
          border: none;
          border-radius: 6px;
          padding: 8px 16px;
          color: #ffffff;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .recommendation-action:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
        }

        .recommendation-action.loading {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .recommendation-action:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* Alert Page Styles */
        .alerts-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .alerts-summary {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }

        .summary-card {
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border: 1px solid #2a2a2a;
          border-radius: 12px;
          padding: 20px;
          text-align: center;
          border-left: 4px solid;
        }

        .summary-card.error {
          border-left-color: #ef4444;
        }

        .summary-card.warning {
          border-left-color: #f59e0b;
        }

        .summary-card.success {
          border-left-color: #10b981;
        }

        .summary-card.info {
          border-left-color: #3b82f6;
        }

        .summary-card h4 {
          font-size: 28px;
          font-weight: 700;
          margin: 0 0 8px 0;
          color: #ffffff;
        }

        .summary-card p {
          font-size: 14px;
          color: #9ca3af;
          margin: 0;
        }

        .summary-trend {
          font-size: 11px;
          color: #9ca3af;
          margin-top: 4px;
          display: block;
        }

        .alerts-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .alert-item {
          display: flex;
          align-items: center;
          gap: 16px;
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border: 1px solid #2a2a2a;
          border-radius: 12px;
          padding: 16px;
          border-left: 4px solid;
        }

        .alert-item.error {
          border-left-color: #ef4444;
        }

        .alert-item.warning {
          border-left-color: #f59e0b;
        }

        .alert-icon {
          width: 20px;
          height: 20px;
        }

        .alert-icon.error {
          color: #ef4444;
        }

        .alert-icon.warning {
          color: #f59e0b;
        }

        .alert-content {
          flex: 1;
        }

        .alert-message {
          font-size: 14px;
          color: #ffffff;
          margin-bottom: 4px;
        }

        .alert-meta {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .alert-time {
          font-size: 12px;
          color: #9ca3af;
        }

        .alert-severity {
          font-size: 11px;
          padding: 2px 8px;
          border-radius: 4px;
          font-weight: 500;
        }

        .alert-severity.high {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }

        .alert-severity.medium {
          background: rgba(245, 158, 11, 0.2);
          color: #f59e0b;
        }

        .alert-feature {
          background: rgba(139, 92, 246, 0.2);
          color: #8b5cf6;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 500;
        }

        .alert-region {
          background: rgba(59, 130, 246, 0.2);
          color: #3b82f6;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 500;
        }

        .alert-actions {
          display: flex;
          gap: 8px;
        }

        .alert-action-btn {
          background: rgba(139, 92, 246, 0.1);
          border: 1px solid rgba(139, 92, 246, 0.2);
          border-radius: 6px;
          padding: 6px 12px;
          color: #8b5cf6;
          font-size: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .alert-action-btn:hover {
          background: rgba(139, 92, 246, 0.2);
        }

        /* Enhanced Training Page Styles */
        .enhanced-training-banner {
          background: linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%);
          border-radius: 16px;
          margin-bottom: 32px;
          padding: 24px;
          box-shadow: 0 8px 25px rgba(16, 185, 129, 0.2);
        }

        .banner-content {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .banner-icon {
          color: #ffffff;
          background: rgba(255, 255, 255, 0.15);
          padding: 12px;
          border-radius: 12px;
        }

        .banner-text {
          flex: 1;
          color: #ffffff;
          font-weight: 600;
          font-size: 16px;
        }

        .banner-button {
          background: rgba(255, 255, 255, 0.15);
          border: 2px solid rgba(255, 255, 255, 0.2);
          border-radius: 10px;
          padding: 12px 24px;
          color: #ffffff;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .banner-button:hover {
          background: rgba(255, 255, 255, 0.25);
          transform: translateY(-1px);
        }

        /* Spatial Page Styles */
        .spatial-status-banner {
          background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%);
          border: 1px solid #3a3a3a;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 24px;
        }

        .status-summary {
          display: flex;
          align-items: center;
          gap: 24px;
          flex-wrap: wrap;
        }

        .status-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 500;
        }

        .status-item.healthy .status-dot {
          background: #10b981;
        }

        .status-item.warning .status-dot {
          background: #f59e0b;
        }

        .status-item.error .status-dot {
          background: #ef4444;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .status-metric {
          color: #e5e7eb;
          font-size: 14px;
          font-weight: 500;
        }

        .spatial-layout {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: 24px;
          margin-bottom: 32px;
        }

        .globe-container {
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border: 1px solid #2a2a2a;
          border-radius: 16px;
          padding: 24px;
          height: 500px;
          display: flex;
          flex-direction: column;
        }

        .globe-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .globe-header h3 {
          font-size: 18px;
          font-weight: 600;
          color: #ffffff;
          margin: 0;
        }

        .rotating-globe-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: radial-gradient(circle at center, rgba(139, 92, 246, 0.05) 0%, transparent 70%);
          border-radius: 8px;
          position: relative;
        }

        .globe-svg {
          filter: drop-shadow(0 4px 20px rgba(139, 92, 246, 0.2));
        }

        .deployment-circle {
          transition: all 0.2s ease;
        }

        .deployment-circle:hover {
          stroke-width: 2;
          filter: brightness(1.2);
        }

        .deployment-label {
          transition: all 0.2s ease;
          pointer-events: none;
        }

        .label-connector {
          transition: all 0.2s ease;
          pointer-events: none;
        }

        .label-background {
          transition: all 0.2s ease;
          pointer-events: none;
        }

        .deployment-circle:hover + .label-connector,
        .deployment-circle:hover ~ .label-background,
        .deployment-circle:hover ~ .deployment-label {
          opacity: 1 !important;
        }

        .globe-controls {
          margin-top: 16px;
          text-align: center;
        }

        .rotation-indicator {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .rotation-text {
          font-size: 12px;
          color: #9ca3af;
          font-weight: 500;
        }

        .app-container.light .rotation-text {
          color: #374151;
        }

        .globe-legend {
          display: flex;
          justify-content: center;
          gap: 24px;
          margin-top: 16px;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          color: #e5e7eb;
          font-weight: 500;
        }

        .legend-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .legend-dot.healthy {
          background: #10b981;
        }

        .legend-dot.warning {
          background: #f59e0b;
        }

        .legend-dot.error {
          background: #ef4444;
        }

        .deployment-details {
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border: 1px solid #2a2a2a;
          border-radius: 16px;
          padding: 24px;
          height: 500px;
          overflow-y: auto;
        }

        .deployment-details h3 {
          font-size: 18px;
          font-weight: 600;
          color: #ffffff;
          margin: 0 0 16px 0;
        }

        .deployment-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .deployment-card {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid #2a2a2a;
          border-radius: 12px;
          padding: 16px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .deployment-card:hover {
          border-color: #8b5cf6;
          background: rgba(139, 92, 246, 0.05);
        }

        .deployment-card.selected {
          border-color: #8b5cf6;
          background: rgba(139, 92, 246, 0.1);
        }

        .deployment-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .deployment-name {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          color: #f3f4f6;
        }

        .status-indicator-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .deployment-status {
          font-size: 11px;
          padding: 4px 8px;
          border-radius: 4px;
          font-weight: 500;
        }

        .deployment-status.healthy {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }

        .deployment-status.warning {
          background: rgba(245, 158, 11, 0.2);
          color: #f59e0b;
        }

        .deployment-status.error {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }

        .deployment-metrics {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 12px;
        }

        .metric {
          text-align: center;
        }

        .metric-label {
          display: block;
          font-size: 11px;
          color: #9ca3af;
          margin-bottom: 4px;
        }

        .metric-value {
          font-size: 16px;
          font-weight: 700;
          color: #f9fafb;
        }

        .deployment-actions {
          display: flex;
          gap: 8px;
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid #2a2a2a;
        }

        .action-btn {
          border: none;
          border-radius: 6px;
          padding: 6px 12px;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .action-btn.primary {
          background: linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%);
          color: #ffffff;
        }

        .action-btn.secondary {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid #2a2a2a;
          color: #9ca3af;
        }

        .action-btn:hover {
          transform: translateY(-1px);
        }

        .spatial-metrics {
          margin-top: 32px;
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: 24px;
        }

        .metric-panel {
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border: 1px solid #2a2a2a;
          border-radius: 16px;
          padding: 24px;
        }

        .metric-panel h4 {
          font-size: 16px;
          font-weight: 600;
          color: #ffffff;
          margin: 0 0 16px 0;
        }

        /* Drift Page Styles */
        .drift-layout {
          display: grid;
          grid-template-columns: 400px 1fr;
          gap: 24px;
          margin-bottom: 32px;
        }

        .features-panel {
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border: 1px solid #2a2a2a;
          border-radius: 16px;
          padding: 24px;
          height: fit-content;
          max-height: 700px;
          overflow-y: auto;
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding-bottom: 16px;
          border-bottom: 1px solid #2a2a2a;
        }

        .panel-header h3 {
          font-size: 18px;
          font-weight: 600;
          color: #ffffff;
          margin: 0;
        }

        .features-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .feature-item {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid #2a2a2a;
          border-radius: 12px;
          padding: 16px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .feature-item:hover {
          border-color: #8b5cf6;
          background: rgba(139, 92, 246, 0.05);
        }

        .feature-item.selected {
          border-color: #8b5cf6;
          background: rgba(139, 92, 246, 0.1);
        }

        .feature-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 12px;
        }

        .feature-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .feature-name {
          font-weight: 500;
          color: #ffffff;
          font-size: 14px;
        }

        .feature-type {
          font-size: 11px;
          color: #9ca3af;
          background: rgba(255, 255, 255, 0.05);
          padding: 2px 6px;
          border-radius: 3px;
          width: fit-content;
        }

        .feature-status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          margin-top: 3px;
        }

        .feature-drift {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .drift-label {
          font-size: 12px;
          color: #9ca3af;
        }

        .drift-value {
          font-size: 14px;
          font-weight: 600;
        }

        .drift-bar {
          height: 4px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 2px;
          overflow: hidden;
        }

        .drift-progress {
          height: 100%;
          border-radius: 2px;
          transition: width 0.3s ease;
        }

        .analysis-panel {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .analysis-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .analysis-header h3 {
          font-size: 24px;
          font-weight: 700;
          color: #ffffff;
          margin: 0;
        }

        /* Logs Page Styles */
        .logs-controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border: 1px solid #2a2a2a;
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 24px;
          gap: 16px;
          flex-wrap: wrap;
        }

        .controls-left {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .controls-right {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .search-container {
          position: relative;
          min-width: 300px;
        }

        .search-input {
          width: 100%;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid #2a2a2a;
          border-radius: 8px;
          padding: 10px 16px;
          color: #ffffff;
          font-size: 14px;
          transition: all 0.2s ease;
        }

        .search-input:focus {
          outline: none;
          border-color: #8b5cf6;
          background: rgba(139, 92, 246, 0.1);
        }

        .search-input::placeholder {
          color: #6b7280;
        }

        .filter-select {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid #2a2a2a;
          border-radius: 8px;
          padding: 10px 16px;
          color: #ffffff;
          font-size: 14px;
          min-width: 120px;
          cursor: pointer;
        }

        .filter-select:focus {
          outline: none;
          border-color: #8b5cf6;
        }

        .auto-refresh-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(139, 92, 246, 0.1);
          border: 1px solid rgba(139, 92, 246, 0.2);
          border-radius: 8px;
          padding: 10px 16px;
          color: #8b5cf6;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .auto-refresh-btn.active {
          background: rgba(139, 92, 246, 0.2);
          border-color: #8b5cf6;
        }

        .auto-refresh-btn:hover {
          background: rgba(139, 92, 246, 0.2);
        }

        .logs-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
        }

        .logs-list {
          background: linear-gradient(180deg, #1a1a1a 0%, #161616 100%);
          border: 1px solid #2a2a2a;
          border-radius: 16px;
          padding: 24px;
          height: 600px;
          display: flex;
          flex-direction: column;
        }

        .logs-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding-bottom: 16px;
          border-bottom: 1px solid #2a2a2a;
        }

        .logs-header h3 {
          font-size: 18px;
          font-weight: 600;
          color: #ffffff;
          margin: 0;
        }

        .logs-container {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .log-entry {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid #2a2a2a;
          border-radius: 8px;
          padding: 16px;
          cursor: pointer;
          transition: all 0.2s ease;
          border-left: 4px solid;
        }

        .log-entry.error {
          border-left-color: #ef4444;
        }

        .log-entry.warning {
          border-left-color: #f59e0b;
        }

        .log-entry.info {
          border-left-color: #3b82f6;
        }

        .log-entry:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: #8b5cf6;
        }

        .log-entry.selected {
          background: rgba(139, 92, 246, 0.1);
          border-color: #8b5cf6;
        }

        .log-main {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .log-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .log-level {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
        }

        .log-timestamp {
          font-size: 11px;
          color: #6b7280;
          font-family: 'Courier New', monospace;
        }

        .log-message {
          color: #ffffff;
          font-size: 14px;
          line-height: 1.4;
        }

        .log-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }

        .log-source {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 500;
          text-transform: uppercase;
          background: rgba(139, 92, 246, 0.2);
          color: #8b5cf6;
        }

        .log-tags {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }

        .log-tag {
          background: rgba(139, 92, 246, 0.2);
          color: #8b5cf6;
          padding: 2px 6px;
          border-radius: 3px;
          font-size: 10px;
          font-weight: 500;
        }

        .log-details {
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid #2a2a2a;
        }

        .log-details h4 {
          font-size: 14px;
          font-weight: 600;
          color: #ffffff;
          margin: 0 0 12px 0;
        }

        .details-grid {
          display: grid;
          gap: 8px;
          margin-bottom: 16px;
        }

        .detail-item {
          display: grid;
          grid-template-columns: 150px 1fr;
          gap: 12px;
          font-size: 12px;
        }

        .detail-key {
          color: #9ca3af;
          font-weight: 500;
          text-transform: capitalize;
        }

        .detail-value {
          color: #ffffff;
          font-family: 'Courier New', monospace;
          word-break: break-all;
        }

        /* Light Mode Styles */
        .app-container.light {
          background: #f8fafc;
          color: #1e293b;
        }

        .app-container.light .sidebar {
          background: linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%);
          border-right: 1px solid #e2e8f0;
        }

        .app-container.light .logo-section {
          border-bottom: 1px solid #e2e8f0;
        }

        .app-container.light .nav-item {
          color: #64748b;
        }

        .app-container.light .nav-item:hover {
          background: rgba(139, 92, 246, 0.1);
          color: #1e293b;
        }

        .app-container.light .nav-item.active {
          background: linear-gradient(135deg, #8b5cf6 0%, #a855f7 100%);
          color: #ffffff;
        }

        .app-container.light .interface-placeholder {
          background: rgba(139, 92, 246, 0.05);
          border: 1px solid rgba(139, 92, 246, 0.2);
        }

        .app-container.light .metric-card {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #e2e8f0;
          color: #1e293b;
        }

        .app-container.light .metric-header h4 {
          color: #1e293b;
        }

        .app-container.light .chart-container {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #e2e8f0;
        }

        .app-container.light .chart-header h3, .app-container.light .chart-header h4 {
          color: #1e293b;
        }

        .app-container.light .page-header h2 {
          background: linear-gradient(135deg, #1e293b 0%, #64748b 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .app-container.light .page-header p {
          color: #475569;
        }

        .app-container.light .recommendation-card {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #e2e8f0;
        }

        .app-container.light .recommendation-content h4 {
          color: #1e293b;
        }

        .app-container.light .recommendation-content p {
          color: #475569;
        }

        .app-container.light .metric-tooltip {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #8b5cf6;
          box-shadow: 0 8px 25px rgba(139, 92, 246, 0.2);
        }

        .app-container.light .tooltip-section p {
          color: #1e293b;
        }

        .app-container.light .help-button {
          background: rgba(139, 92, 246, 0.1);
          border: 1px solid rgba(139, 92, 246, 0.2);
          color: #8b5cf6;
        }

        .app-container.light .summary-card {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #e2e8f0;
        }

        .app-container.light .summary-card h4 {
          color: #1e293b;
        }

        .app-container.light .summary-card p {
          color: #475569;
        }

        .app-container.light .summary-trend {
          color: #64748b;
        }

        .app-container.light .alert-item {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #e2e8f0;
        }

        .app-container.light .alert-message {
          color: #1e293b;
        }

        .app-container.light .alert-time {
          color: #475569;
        }

        .app-container.light .alert-feature {
          background: rgba(139, 92, 246, 0.15);
          color: #7c3aed;
        }

        .app-container.light .alert-region {
          background: rgba(59, 130, 246, 0.15);
          color: #2563eb;
        }

        .app-container.light .spatial-status-banner {
          background: linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%);
          border: 1px solid #cbd5e1;
        }

        .app-container.light .status-item {
          color: #1e293b;
        }

        .app-container.light .status-metric {
          color: #1e293b;
        }

        .app-container.light .globe-container {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #e2e8f0;
        }

        .app-container.light .globe-header h3 {
          color: #1e293b;
        }

        .app-container.light .deployment-details {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #e2e8f0;
        }

        .app-container.light .deployment-details h3 {
          color: #1e293b;
        }

        .app-container.light .deployment-name {
          color: #1e293b;
        }

        .app-container.light .metric-label {
          color: #475569;
        }

        .app-container.light .metric-value {
          color: #1e293b;
        }

        .app-container.light .metric-panel {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #e2e8f0;
        }

        .app-container.light .metric-panel h4 {
          color: #1e293b;
        }

        .app-container.light .features-panel {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #e2e8f0;
        }

        .app-container.light .panel-header h3 {
          color: #1e293b;
        }

        .app-container.light .feature-name {
          color: #1e293b;
        }

        .app-container.light .feature-type {
          color: #475569;
          background: rgba(148, 163, 184, 0.15);
        }

        .app-container.light .drift-label {
          color: #475569;
        }

        .app-container.light .analysis-header h3 {
          color: #1e293b;
        }

        .app-container.light .logs-controls {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #e2e8f0;
        }

        .app-container.light .search-input {
          background: rgba(148, 163, 184, 0.1);
          border: 1px solid #cbd5e1;
          color: #1e293b;
        }

        .app-container.light .search-input::placeholder {
          color: #64748b;
        }

        .app-container.light .filter-select {
          background: rgba(148, 163, 184, 0.1);
          border: 1px solid #cbd5e1;
          color: #1e293b;
        }

        .app-container.light .logs-list {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #e2e8f0;
        }

        .app-container.light .logs-header h3 {
          color: #1e293b;
        }

        .app-container.light .log-entry {
          background: rgba(148, 163, 184, 0.05);
          border: 1px solid #e2e8f0;
        }

        .app-container.light .log-entry:hover {
          background: rgba(139, 92, 246, 0.1);
        }

        .app-container.light .log-level {
          color: inherit;
        }

        .app-container.light .log-timestamp {
          color: #475569;
        }

        .app-container.light .log-message {
          color: #1e293b;
        }

        .app-container.light .log-source {
          background: rgba(139, 92, 246, 0.15);
          color: #7c3aed;
        }

        .app-container.light .log-tag {
          background: rgba(139, 92, 246, 0.15);
          color: #7c3aed;
        }

        .app-container.light .log-details h4 {
          color: #1e293b;
        }

        .app-container.light .detail-key {
          color: #475569;
        }

        .app-container.light .detail-value {
          color: #1e293b;
        }

        .app-container.light .status-tooltip {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #8b5cf6;
          box-shadow: 0 8px 25px rgba(139, 92, 246, 0.2);
        }

        .app-container.light .status-explanation p, .app-container.light .status-action p {
          color: #1e293b;
        }

        .app-container.light .insight-explanation {
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 1px solid #8b5cf6;
          box-shadow: 0 8px 25px rgba(139, 92, 246, 0.2);
        }

        .app-container.light .explanation-section p {
          color: #1e293b;
        }

        .app-container.light .metric-threshold {
          color: #475569;
        }

        .app-container.light .chart-insight {
          background: rgba(139, 92, 246, 0.1);
          color: #475569;
        }

        .app-container.light .legend-item {
          color: #1e293b;
        }

        /* Responsive Design */
        @media (max-width: 1200px) {
          .spatial-layout {
            grid-template-columns: 1fr;
          }

          .drift-layout {
            grid-template-columns: 1fr;
          }

          .chart-container.large {
            grid-column: span 1;
          }
        }

        @media (max-width: 768px) {
          .app-container {
            flex-direction: column;
          }

          .sidebar {
            width: 100%;
            height: auto;
            flex-direction: row;
            padding: 16px;
            gap: 16px;
          }

          .logo-section {
            flex-direction: column;
            gap: 12px;
            align-items: center;
            border-bottom: none;
            padding-bottom: 12px;
          }

          .header-controls {
            flex-wrap: wrap;
            justify-content: center;
          }

          .nav {
            flex-direction: row;
            overflow-x: auto;
            gap: 4px;
          }

          .nav-item {
            min-width: 100px;
            justify-content: center;
            padding: 8px 12px;
            font-size: 12px;
          }

          .nav-item span {
            display: none;
          }

          .interface-placeholder {
            display: none;
          }

          .main-content {
            padding: 16px;
          }

          .charts-grid {
            grid-template-columns: 1fr;
          }

          .banner-content {
            flex-direction: column;
            text-align: center;
            gap: 16px;
          }

          .detail-item {
            grid-template-columns: 1fr;
            gap: 4px;
          }

          .search-container {
            min-width: 200px;
          }

          .controls-left {
            flex-direction: column;
            width: 100%;
          }

          .logs-controls {
            flex-direction: column;
            align-items: stretch;
          }

          /* Mobile Learning Mode Improvements */
          .learning-mode-banner {
            padding: 12px;
            margin-bottom: 16px;
          }

          .learning-banner-content {
            flex-direction: column;
            gap: 12px;
            text-align: center;
          }

          .learning-banner-text {
            font-size: 14px;
            justify-content: center;
          }

          .learning-banner-dismiss {
            padding: 6px 12px;
            font-size: 12px;
          }

          /* Mobile Tooltip Adjustments */
          .metric-tooltip {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 90vw;
            max-width: 300px;
            z-index: 1000;
          }

          .status-tooltip {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 90vw;
            max-width: 250px;
            z-index: 1000;
          }

          .insight-explanation {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 90vw;
            max-width: 280px;
            z-index: 1000;
          }

          /* Mobile Help Button Improvements */
          .help-button {
            padding: 6px;
            min-width: 28px;
            min-height: 28px;
          }

          .status-help-button {
            width: 20px;
            height: 20px;
            font-size: 11px;
          }

          .insight-help-button {
            width: 22px;
            height: 22px;
            font-size: 12px;
          }

          /* Learning Mode Mobile Optimizations */
          .app-container.learning-mode .help-button {
            background: rgba(245, 158, 11, 0.3);
            border-color: #f59e0b;
            color: #f59e0b;
            animation: none; /* Remove bounce on mobile */
            transform: scale(1.1);
          }

          .app-container.learning-mode .status-help-button {
            background: rgba(245, 158, 11, 0.3);
            border-color: #f59e0b;
            color: #f59e0b;
            animation: none;
            transform: scale(1.1);
          }

          .app-container.learning-mode .insight-help-button {
            background: rgba(245, 158, 11, 0.3);
            border-color: #f59e0b;
            color: #f59e0b;
            animation: none;
            transform: scale(1.1);
          }

          /* Mobile Metrics Grid */
          .metrics-summary, .drift-summary {
            grid-template-columns: 1fr;
            gap: 16px;
          }

          .metric-card {
            padding: 16px;
          }

          .metric-value {
            font-size: 24px;
          }

          /* Mobile Recommendations */
          .recommendations-grid {
            grid-template-columns: 1fr;
          }

          .recommendation-card {
            padding: 16px;
            flex-direction: column;
            gap: 12px;
          }

          .recommendation-icon {
            align-self: flex-start;
          }
        }

        @media (max-width: 480px) {
          .page-header h2 {
            font-size: 24px;
          }

          .page-header p {
            font-size: 14px;
          }

          .learning-mode-toggle, .theme-toggle {
            padding: 6px 10px;
            font-size: 14px;
          }

          .metric-tooltip, .status-tooltip, .insight-explanation {
            width: 95vw;
            padding: 12px;
          }

          .tooltip-section h5, .status-explanation h6, .status-urgency h6, .status-action h6, .explanation-section h6 {
            font-size: 10px;
          }

          .tooltip-section p, .status-explanation p, .status-action p, .explanation-section p {
            font-size: 10px;
          }
        }
      `}</style>
    </div>
  );
};

export default ModelPulse;