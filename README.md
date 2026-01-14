# Smart Elderly Fall Detection System

**Module:** COM6017M - Internet of Things | **Student:** Prabin Karki (220245865)

## Overview
IoT fall detection using Edge AI (TensorFlow Lite on Raspberry Pi) with <200ms latency.

## Architecture
```
Arduino (5 Sensors) → USB Serial → Raspberry Pi (Edge AI) → WiFi → ThingSpeak Cloud
```

## Files
| Folder | Contents |
|--------|----------|
| `arduino/` | `sensor_reader.ino` - Reads 5 sensors, sends CSV via serial |
| `raspberry_pi/` | `fall_detector.py` - TFLite inference + ThingSpeak upload |
| `model/` | `fall_model.tflite` - Trained ML model |
| `webapp/` | React dashboard with Firebase auth |
| `docs/` | Circuit diagram + architecture images |

## Quick Start
```bash
# Arduino: Upload sensor_reader.ino via Arduino IDE

# Raspberry Pi:
cd raspberry_pi
pip install -r requirements.txt
python3 fall_detector.py
```

## Configuration
Replace API keys in:
- `raspberry_pi/fall_detector.py` - ThingSpeak keys
- `webapp/src/firebase.ts` - Firebase config
- `webapp/src/services/` - ThingSpeak & EmailJS keys

---
📄 **Full documentation available in the submitted PDF report.**