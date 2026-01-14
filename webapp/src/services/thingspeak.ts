// ThingSpeak Configuration - Replace with your channel ID
const CHANNEL_ID = 'YOUR_CHANNEL_ID';

export interface ThingSpeakData {
  created_at: string;
  entry_id: number;
  field1: string | null; // Fall Detected (0/1)
  field2: string | null; // Confidence (0-100)
  field3: string | null; // Inference Time (ms)
  field4: string | null; // Vibration (0/1)
  field5: string | null; // Tilt (0/1)
  field6: string | null; // Distance (cm)
  field7: string | null; // Temperature (°C)
  field8: string | null; // Fall Count
}

export interface SensorReading {
  timestamp: Date;
  fallDetected: number;
  fallProbability: number;
  inferenceTime: number;
  vibration: number;
  tilt: number;
  distance: number;
  temperature: number;
  fallCount: number;
}

export const fetchThingSpeakData = async (results: number = 100): Promise<SensorReading[]> => {
  try {
    const url = `https://api.thingspeak.com/channels/${CHANNEL_ID}/feeds.json?results=${results}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to fetch ThingSpeak data');
    }
    
    const data = await response.json();
    
    return data.feeds.map((feed: ThingSpeakData) => ({
      timestamp: new Date(feed.created_at),
      fallDetected: parseFloat(feed.field1 || '0'),
      fallProbability: parseFloat(feed.field2 || '0'),
      inferenceTime: parseFloat(feed.field3 || '0'),
      vibration: parseFloat(feed.field4 || '0'),
      tilt: parseFloat(feed.field5 || '0'),
      distance: parseFloat(feed.field6 || '0'),
      temperature: parseFloat(feed.field7 || '0'),
      fallCount: parseFloat(feed.field8 || '0'),
    }));
  } catch (error) {
    console.error('Error fetching ThingSpeak data:', error);
    return [];
  }
};

export const fetchLatestReading = async (): Promise<SensorReading | null> => {
  try {
    const url = `https://api.thingspeak.com/channels/${CHANNEL_ID}/feeds/last.json`;
    const response = await fetch(url);
    
    if (!response.ok) return null;
    
    const feed: ThingSpeakData = await response.json();
    
    return {
      timestamp: new Date(feed.created_at),
      fallDetected: parseFloat(feed.field1 || '0'),
      fallProbability: parseFloat(feed.field2 || '0'),
      inferenceTime: parseFloat(feed.field3 || '0'),
      vibration: parseFloat(feed.field4 || '0'),
      tilt: parseFloat(feed.field5 || '0'),
      distance: parseFloat(feed.field6 || '0'),
      temperature: parseFloat(feed.field7 || '0'),
      fallCount: parseFloat(feed.field8 || '0'),
    };
  } catch (error) {
    console.error('Error fetching latest reading:', error);
    return null;
  }
};
