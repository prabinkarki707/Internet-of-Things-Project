# Fall Detection Web Dashboard

React-based real-time monitoring dashboard for the IoT Fall Detection System.

## Features
- Real-time sensor data visualization from ThingSpeak
- Fall detection alerts with email notifications
- User authentication via Firebase
- Historical data charts and analytics
- Responsive design

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure API keys in:
- `src/firebase.ts` - Add your Firebase config
- `src/services/thingspeak.ts` - Add your ThingSpeak Channel ID
- `src/services/emailService.ts` - Add your EmailJS keys

3. Run the app:
```bash
npm start
```

## Tech Stack
- React 18 + TypeScript
- Firebase Authentication
- ThingSpeak IoT Platform
- EmailJS for alerts
- Recharts for visualization
