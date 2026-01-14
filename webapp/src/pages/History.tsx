import React, { useState, useEffect } from 'react';
import { fetchThingSpeakData, SensorReading } from '../services/thingspeak';
import { Download, RefreshCw, Database } from 'lucide-react';

const History: React.FC = () => {
  const [data, setData] = useState<SensorReading[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    const readings = await fetchThingSpeakData(100);
    setData(readings.reverse()); // Most recent first
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const exportToCSV = () => {
    const headers = ['Timestamp', 'Vibration', 'Inference Time', 'Fall Prob', 'Fall', 'Tilt', 'Distance', 'Temp', 'Fall Count'];
    const rows = data.map(d => [
      d.timestamp.toISOString(),
      d.vibration,
      d.inferenceTime,
      d.fallProbability,
      d.fallDetected,
      d.tilt,
      d.distance,
      d.temperature,
      d.fallCount
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sensor_data_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="font-semibold">Sensor Data History</h2>
          <p className="text-sm text-muted mt-1">Last 100 readings from ThingSpeak</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-outline btn-sm" onClick={fetchData} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button className="btn btn-primary btn-sm" onClick={exportToCSV} disabled={data.length === 0}>
            <Download size={14} />
            Export CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card">
          <div className="card-content flex items-center justify-center" style={{ height: '300px' }}>
            <div className="spinner" />
          </div>
        </div>
      ) : data.length === 0 ? (
        <div className="card">
          <div className="card-content">
            <div className="empty-state">
              <div className="empty-state-icon">
                <Database size={28} />
              </div>
              <h3>No data available</h3>
              <p>Sensor readings will appear here once data is uploaded to ThingSpeak</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Vibration</th>
                  <th>Inference</th>
                  <th>Fall Prob</th>
                  <th>Fall</th>
                  <th>Tilt</th>
                  <th>Distance</th>
                  <th>Temp</th>
                </tr>
              </thead>
              <tbody>
                {data.map((reading, index) => (
                  <tr key={index}>
                    <td className="text-sm">
                      {reading.timestamp.toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td>
                      <span className={`badge ${reading.vibration ? 'badge-warning' : 'badge-success'}`}>
                        {reading.vibration ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td>{reading.inferenceTime.toFixed(0)} ms</td>
                    <td>{reading.fallProbability.toFixed(0)}%</td>
                    <td>
                      <span className={`badge ${reading.fallDetected ? 'badge-danger' : 'badge-success'}`}>
                        {reading.fallDetected ? 'FALL' : 'OK'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${reading.tilt ? 'badge-warning' : 'badge-success'}`}>
                        {reading.tilt ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td>{reading.distance} cm</td>
                    <td>{reading.temperature.toFixed(1)}°C</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;
