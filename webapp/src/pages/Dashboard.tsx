import React, { useState, useEffect, useRef } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { 
  AlertTriangle, 
  Thermometer, 
  Wifi,
  ArrowDown,
  Radio
} from 'lucide-react';
import { fetchThingSpeakData, SensorReading } from '../services/thingspeak';
import { sendFallAlert } from '../services/emailService';

const Dashboard: React.FC = () => {
  const [data, setData] = useState<SensorReading[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const lastCheckedId = useRef<number>(0); // Track last checked entry to avoid duplicate emails

  const fetchData = async () => {
    const readings = await fetchThingSpeakData(50);
    if (readings.length > 0) {
      setData(readings);
      setLastUpdate(new Date());
      setIsOnline(true);
      
      // Check for new fall events and send email alerts
      checkForFallAlerts(readings);
    }
    setLoading(false);
  };

  const checkForFallAlerts = async (readings: SensorReading[]) => {
    // Get email settings from localStorage
    const alertEmail = localStorage.getItem('alertEmail');
    const emailEnabled = localStorage.getItem('emailEnabled') === 'true';
    const threshold = parseInt(localStorage.getItem('alertThreshold') || '80');
    
    if (!emailEnabled || !alertEmail) {
      return; // Email alerts disabled or no email configured
    }

    // Check latest reading
    const latestReading = readings[readings.length - 1];
    
    // Check if it's a fall event with confidence above threshold
    if (latestReading.fallDetected === 1 && latestReading.fallProbability > threshold) {
      // Avoid sending duplicate emails by tracking timestamp
      const currentTime = latestReading.timestamp.getTime();
      
      if (currentTime !== lastCheckedId.current) {
        lastCheckedId.current = currentTime;
        
        // Send email alert
        console.log('🚨 Fall detected! Sending email alert...');
        const success = await sendFallAlert({
          to_email: alertEmail,
          time: latestReading.timestamp.toLocaleString(),
          confidence: latestReading.fallProbability,
        });
        
        if (success) {
          console.log('✅ Email alert sent successfully');
          // Store alert in history
          const alertHistory = JSON.parse(localStorage.getItem('alertHistory') || '[]');
          alertHistory.push({
            timestamp: latestReading.timestamp,
            probability: latestReading.fallProbability,
            emailSent: true,
          });
          localStorage.setItem('alertHistory', JSON.stringify(alertHistory));
        } else {
          console.error('❌ Failed to send email alert');
        }
      }
    }
  };

  useEffect(() => {
    fetchData();
    // Poll every 15 seconds
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  // Get latest reading
  const latestReading = data.length > 0 ? data[data.length - 1] : null;
  
  // Calculate stats
  const totalFalls = latestReading?.fallCount || 0;
  const avgTemperature = data.length > 0 
    ? (data.reduce((sum, d) => sum + d.temperature, 0) / data.length).toFixed(1)
    : '0';
  const currentDistance = latestReading?.distance || 0;
  const systemStatus = latestReading?.fallDetected === 1 ? 'ALERT' : 'Normal';

  // Format data for charts
  const chartData = data.map((reading, index) => ({
    time: reading.timestamp.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    distance: reading.distance,
    temperature: reading.temperature,
    tilt: reading.tilt,
    fallProbability: reading.fallProbability, // Already in percentage (0-100)
    index
  }));

  if (loading) {
    return (
      <div className="flex items-center justify-center" style={{ height: '400px' }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div>
      {/* Status Bar */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className={`status-dot ${isOnline ? 'online' : 'offline'}`} />
          <span className="text-sm font-medium">
            {isOnline ? 'System Online' : 'System Offline'}
          </span>
          {lastUpdate && (
            <span className="text-sm text-muted">
              Last update: {lastUpdate.toLocaleTimeString()}
            </span>
          )}
        </div>
        <button className="btn btn-outline btn-sm" onClick={fetchData}>
          <Radio size={14} />
          Refresh
        </button>
      </div>

      {/* Alert Banner */}
      {latestReading?.fallDetected === 1 && (
        <div className="alert alert-danger mb-6">
          <AlertTriangle size={24} className="alert-icon" />
          <div className="alert-content">
            <h4>Fall Detected!</h4>
            <p>A fall event has been detected. Please check on the user immediately.</p>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-4 mb-6">
        <div className="stat-card red">
          <div className="stat-icon red">
            <AlertTriangle size={24} />
          </div>
          <div className="stat-label">Fall Events</div>
          <div className="stat-value">{totalFalls}</div>
          <div className="stat-subtitle">
            Total detected falls
          </div>
        </div>

        <div className="stat-card green">
          <div className="stat-icon green">
            <Thermometer size={24} />
          </div>
          <div className="stat-label">Temperature</div>
          <div className="stat-value">{avgTemperature}°C</div>
          <div className="stat-subtitle">
            Average reading
          </div>
        </div>

        <div className="stat-card yellow">
          <div className="stat-icon yellow">
            <ArrowDown size={24} />
          </div>
          <div className="stat-label">Distance</div>
          <div className="stat-value">{currentDistance} cm</div>
          <div className="stat-subtitle">
            Current reading
          </div>
        </div>

        <div className="stat-card" style={{ '--accent-blue': systemStatus === 'ALERT' ? 'var(--accent-red)' : 'var(--accent-green)' } as React.CSSProperties}>
          <div className="stat-icon" style={{ backgroundColor: systemStatus === 'ALERT' ? 'var(--danger-bg)' : 'var(--success-bg)', color: systemStatus === 'ALERT' ? 'var(--danger)' : 'var(--success)' }}>
            <Wifi size={24} />
          </div>
          <div className="stat-label">System Status</div>
          <div className="stat-value" style={{ color: systemStatus === 'ALERT' ? 'var(--danger)' : 'var(--success)' }}>
            {systemStatus}
          </div>
          <div className="stat-subtitle">
            <span className="status-dot online" style={{ width: '8px', height: '8px' }} />
            Monitoring active
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-2 mb-6">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Distance Over Time</h3>
            <p className="card-description">Ultrasonic sensor readings (cm)</p>
          </div>
          <div className="card-content">
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis 
                    dataKey="time" 
                    tick={{ fontSize: 12 }} 
                    stroke="var(--muted-foreground)"
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }} 
                    stroke="var(--muted-foreground)"
                    domain={[0, 150]}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--card)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius)'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="distance" 
                    stroke="#3b82f6" 
                    fill="#3b82f6"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Temperature Monitoring</h3>
            <p className="card-description">Environmental temperature (°C)</p>
          </div>
          <div className="card-content">
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis 
                    dataKey="time" 
                    tick={{ fontSize: 12 }} 
                    stroke="var(--muted-foreground)"
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }} 
                    stroke="var(--muted-foreground)"
                    domain={[20, 30]}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'var(--card)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius)'
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="temperature" 
                    stroke="#22c55e" 
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Fall Probability Chart */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Fall Probability Analysis</h3>
          <p className="card-description">ML model confidence scores over time</p>
        </div>
        <div className="card-content">
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis 
                  dataKey="time" 
                  tick={{ fontSize: 12 }} 
                  stroke="var(--muted-foreground)"
                />
                <YAxis 
                  tick={{ fontSize: 12 }} 
                  stroke="var(--muted-foreground)"
                  domain={[0, 100]}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)'
                  }}
                  formatter={(value) => value !== undefined ? [`${Number(value).toFixed(1)}%`, 'Probability'] : ['N/A', 'Probability']}
                />
                <Area 
                  type="monotone" 
                  dataKey="fallProbability" 
                  stroke="#ef4444" 
                  fill="#ef4444"
                  fillOpacity={0.1}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
