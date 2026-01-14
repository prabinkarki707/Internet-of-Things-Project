import React, { useState, useEffect } from 'react';
import { Mail, Send, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { fetchThingSpeakData, SensorReading } from '../services/thingspeak';
import { testEmailAlert } from '../services/emailService';

const Alerts: React.FC = () => {
  const [fallEvents, setFallEvents] = useState<SensorReading[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [alertEmail, setAlertEmail] = useState('');
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [threshold, setThreshold] = useState(80);
  const [testingEmail, setTestingEmail] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  // Fetch data and filter for fall events
  const fetchFallEvents = async () => {
    setLoading(true);
    const data = await fetchThingSpeakData(100);
    // Filter for fall detected events (fallDetected = 1)
    const falls = data.filter(reading => reading.fallDetected === 1);
    setFallEvents(falls.reverse()); // Most recent first
    setLastChecked(new Date());
    setLoading(false);
  };

  useEffect(() => {
    fetchFallEvents();
    // Load saved email settings
    const savedEmail = localStorage.getItem('alertEmail');
    const savedEnabled = localStorage.getItem('emailEnabled');
    const savedThreshold = localStorage.getItem('alertThreshold');
    if (savedEmail) setAlertEmail(savedEmail);
    if (savedEnabled) setEmailEnabled(savedEnabled === 'true');
    if (savedThreshold) setThreshold(parseInt(savedThreshold));
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchFallEvents, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSaveEmail = () => {
    localStorage.setItem('alertEmail', alertEmail);
    localStorage.setItem('emailEnabled', emailEnabled.toString());
    localStorage.setItem('alertThreshold', threshold.toString());
    setTestResult('✅ Settings saved successfully!');
    setTimeout(() => setTestResult(null), 3000);
  };

  const handleTestEmail = async () => {
    if (!alertEmail) {
      setTestResult('Please enter an email address');
      return;
    }
    
    setTestingEmail(true);
    const success = await testEmailAlert(alertEmail);
    setTestingEmail(false);
    
    if (success) {
      setTestResult('✅ Test email sent! Check your inbox.');
    } else {
      setTestResult('❌ Failed to send email. Please check your settings.');
    }
    
    setTimeout(() => setTestResult(null), 5000);
  };

  return (
    <div>
      {/* Email Alert Configuration */}
      <div className="card mb-6">
        <div className="card-header">
          <h3 className="card-title">Email Alert Configuration</h3>
          <p className="card-description">Configure automatic email notifications for fall events</p>
        </div>
        <div className="card-content">
          <div className="form-group">
            <label className="label">Notification Email</label>
            <div style={{ position: 'relative' }}>
              <Mail 
                size={18} 
                style={{ 
                  position: 'absolute', 
                  left: '12px', 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  color: 'var(--muted-foreground)'
                }} 
              />
              <input
                type="email"
                className="input"
                style={{ paddingLeft: '40px', maxWidth: '400px' }}
                placeholder="your-email@example.com"
                value={alertEmail}
                onChange={(e) => setAlertEmail(e.target.value)}
              />
            </div>
            <p className="text-xs text-muted mt-2">
              Enter the email address to receive fall detection alerts
            </p>
          </div>

          <div className="form-group">
            <label className="label">Confidence Threshold</label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                className="slider"
                min="50"
                max="99"
                value={threshold}
                onChange={(e) => setThreshold(parseInt(e.target.value))}
                style={{ maxWidth: '300px' }}
              />
              <span className="font-semibold" style={{ minWidth: '50px' }}>{threshold}%</span>
            </div>
            <p className="text-xs text-muted mt-2">
              Email alerts will only be sent when fall confidence exceeds this threshold
            </p>
          </div>

          <div className="form-group">
            <label className="checkbox-wrapper">
              <input
                type="checkbox"
                className="checkbox"
                checked={emailEnabled}
                onChange={(e) => setEmailEnabled(e.target.checked)}
              />
              <span className="font-medium">Enable automatic email alerts</span>
            </label>
          </div>

          {testResult && (
            <div className={`alert ${testResult.includes('✅') ? 'alert-success' : testResult.includes('❌') ? 'alert-danger' : 'alert-info'} mb-4`}>
              {testResult}
            </div>
          )}

          <div className="flex gap-3">
            <button className="btn btn-primary" onClick={handleSaveEmail}>
              Save Settings
            </button>
            <button 
              className="btn btn-outline" 
              onClick={handleTestEmail}
              disabled={testingEmail || !alertEmail}
            >
              <Send size={16} />
              {testingEmail ? 'Sending...' : 'Send Test Email'}
            </button>
          </div>
        </div>
      </div>

      {/* System Status and Fall Event History - Side by Side */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
        {/* System Status */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">System Status</h3>
            <p className="card-description">Current monitoring status</p>
          </div>
          <div className="card-content">
            <div className="flex flex-col gap-3">
              <div className="status-item">
                <CheckCircle size={20} className="text-success" />
                <div>
                  <p className="font-medium">ThingSpeak</p>
                  <p className="text-sm text-muted">Connected</p>
                </div>
              </div>
              <div className="status-item">
                <Clock size={20} className="text-primary" />
                <div>
                  <p className="font-medium">Last Checked</p>
                  <p className="text-sm text-muted">
                    {lastChecked ? lastChecked.toLocaleTimeString() : 'Loading...'}
                  </p>
                </div>
              </div>
              <div className="status-item">
                <AlertTriangle size={20} className={fallEvents.length > 0 ? 'text-danger' : 'text-success'} />
                <div>
                  <p className="font-medium">Fall Events</p>
                  <p className="text-sm text-muted">{fallEvents.length} detected</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Fall Event History */}
        <div className="card">
          <div className="card-header flex justify-between items-center">
            <div>
              <h3 className="card-title">Fall Event History</h3>
              <p className="card-description">Detected fall events from sensor data</p>
            </div>
            <button className="btn btn-outline btn-sm" onClick={fetchFallEvents} disabled={loading}>
              {loading ? 'Checking...' : 'Refresh'}
            </button>
          </div>
          <div className="card-content">
            {loading ? (
              <div className="flex items-center justify-center" style={{ padding: '40px' }}>
                <div className="spinner" />
              </div>
            ) : fallEvents.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <CheckCircle size={28} />
                </div>
                <h3>No falls detected</h3>
                <p>Fall events will appear here when detected.</p>
              </div>
            ) : (
              <div className="table-container" style={{ maxHeight: '250px', overflowY: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Confidence</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fallEvents.slice(0, 5).map((event, index) => (
                      <tr key={index}>
                        <td className="text-sm">
                          {event.timestamp.toLocaleString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </td>
                        <td>
                          <span className="badge badge-danger">{event.fallProbability.toFixed(0)}%</span>
                        </td>
                        <td>
                          <span className="badge badge-danger">
                            <AlertTriangle size={12} />
                            Fall
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Alerts;
