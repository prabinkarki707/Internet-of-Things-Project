import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, LogOut } from 'lucide-react';

const Settings: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <div>
      {/* Profile Card */}
      <div className="card mb-6">
        <div className="card-header">
          <h3 className="card-title">Account Settings</h3>
          <p className="card-description">Manage your account information</p>
        </div>
        <div className="card-content">
          <div className="flex items-center gap-4 mb-6">
            <div 
              style={{ 
                width: '64px', 
                height: '64px', 
                borderRadius: '50%', 
                backgroundColor: 'var(--muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <User size={32} style={{ color: 'var(--muted-foreground)' }} />
            </div>
            <div>
              <h4 className="font-semibold">{user?.email || 'User'}</h4>
              <p className="text-sm text-muted">Authenticated via Firebase</p>
            </div>
          </div>

          <div className="form-group">
            <label className="label">Email Address</label>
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
                value={user?.email || ''}
                disabled
              />
            </div>
          </div>

          <button className="btn btn-destructive mt-4" onClick={logout}>
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </div>

      {/* System Info */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">System Information</h3>
          <p className="card-description">IoT Fall Detection System details</p>
        </div>
        <div className="card-content">
          <div className="grid grid-2" style={{ gap: '24px' }}>
            <div style={{ padding: '16px', backgroundColor: 'var(--muted)', borderRadius: 'var(--radius-sm)' }}>
              <p className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>ThingSpeak Channel</p>
              <p className="font-semibold">YOUR_CHANNEL_ID</p>
            </div>
            <div style={{ padding: '16px', backgroundColor: 'var(--muted)', borderRadius: 'var(--radius-sm)' }}>
              <p className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Update Interval</p>
              <p className="font-semibold">15 seconds</p>
            </div>
            <div style={{ padding: '16px', backgroundColor: 'var(--muted)', borderRadius: 'var(--radius-sm)' }}>
              <p className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>ML Model</p>
              <p className="font-semibold">TensorFlow Lite (Edge AI)</p>
            </div>
            <div style={{ padding: '16px', backgroundColor: 'var(--muted)', borderRadius: 'var(--radius-sm)' }}>
              <p className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Edge Device</p>
              <p className="font-semibold">Raspberry Pi 4</p>
            </div>
            <div style={{ padding: '16px', backgroundColor: 'var(--muted)', borderRadius: 'var(--radius-sm)' }}>
              <p className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Sensors</p>
              <p className="font-semibold">SW-420, HC-SR501, HC-SR04, LM35, Tilt</p>
            </div>
            <div style={{ padding: '16px', backgroundColor: 'var(--muted)', borderRadius: 'var(--radius-sm)' }}>
              <p className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Model Accuracy</p>
              <p className="font-semibold" style={{ color: 'var(--success)' }}>100%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
