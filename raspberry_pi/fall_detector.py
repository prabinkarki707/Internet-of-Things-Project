#!/usr/bin/env python3
"""
Fall Detection System - Edge AI Inference Engine
Author: Prabin Karki | Module: COM6017M - Internet of Things
"""

import time
import numpy as np
import requests
import os
from datetime import datetime

try:
    import tflite_runtime.interpreter as tflite
    TFLITE_AVAILABLE = True
except ImportError:
    try:
        import tensorflow.lite as tflite
        TFLITE_AVAILABLE = True
    except ImportError:
        TFLITE_AVAILABLE = False

try:
    import serial
    SERIAL_AVAILABLE = True
except ImportError:
    SERIAL_AVAILABLE = False

# Configuration - Replace with your own keys
THINGSPEAK_API_KEY = "YOUR_THINGSPEAK_API_KEY"
THINGSPEAK_CHANNEL_ID = "YOUR_CHANNEL_ID"
THINGSPEAK_URL = "https://api.thingspeak.com/update"
MODEL_PATH = "../model/fall_model.tflite"
SERIAL_PORT = "/dev/ttyACM0"
SERIAL_BAUD = 9600
CONFIDENCE_THRESHOLD = 0.7
INFERENCE_INTERVAL = 1.0
CLOUD_UPDATE_INTERVAL = 16


class SensorData:
    def __init__(self, vibration=0, tilt=0, pir=0, distance=100, temperature=22.0):
        self.vibration = vibration
        self.tilt = tilt
        self.pir = pir
        self.distance = distance
        self.temperature = temperature
        self.timestamp = datetime.now()
    
    def to_array(self):
        return np.array([self.vibration, self.tilt, self.pir, 
                        self.distance, self.temperature], dtype=np.float32)
    
    def __str__(self):
        return f"Vib:{self.vibration} Tilt:{self.tilt} PIR:{self.pir} Dist:{self.distance}cm Temp:{self.temperature}°C"


class FallDetectionModel:
    def __init__(self, model_path):
        self.model_path = model_path
        self.interpreter = None
        self.input_details = None
        self.output_details = None
        self.loaded = False
        
    def load(self):
        if not TFLITE_AVAILABLE:
            print("❌ TensorFlow Lite not available")
            return False
            
        if not os.path.exists(self.model_path):
            print(f"❌ Model file not found: {self.model_path}")
            return False
        
        try:
            self.interpreter = tflite.Interpreter(model_path=self.model_path)
            self.interpreter.allocate_tensors()
            self.input_details = self.interpreter.get_input_details()
            self.output_details = self.interpreter.get_output_details()
            self.loaded = True
            print(f"✅ Model loaded: {self.model_path}")
            return True
        except Exception as e:
            print(f"❌ Error loading model: {e}")
            return False
    
    def predict(self, sensor_data):
        if not self.loaded or sensor_data is None:
            return False, 0.0, 0.0
        
        start_time = time.time()
        input_data = sensor_data.to_array().reshape(1, -1)
        
        self.interpreter.set_tensor(self.input_details[0]['index'], input_data)
        self.interpreter.invoke()
        output = self.interpreter.get_tensor(self.output_details[0]['index'])
        
        inference_time = (time.time() - start_time) * 1000
        probabilities = output[0]
        is_fall = np.argmax(probabilities) == 1
        confidence = float(np.max(probabilities))
        
        return is_fall, confidence, inference_time


class SensorReader:
    def __init__(self, port=SERIAL_PORT, baud=SERIAL_BAUD):
        self.port = port
        self.baud = baud
        self.serial_conn = None
        self.connected = False
        
    def connect(self):
        if not SERIAL_AVAILABLE:
            print("⚠️ PySerial not available")
            return False
            
        try:
            self.serial_conn = serial.Serial(self.port, self.baud, timeout=1)
            time.sleep(2)
            self.connected = True
            print(f"✅ Connected to Arduino on {self.port}")
            return True
        except Exception as e:
            print(f"⚠️ Could not connect to Arduino: {e}")
            return False
    
    def read(self):
        if not self.connected:
            return None
        
        try:
            if self.serial_conn.in_waiting > 0:
                line = self.serial_conn.readline().decode('utf-8').strip()
                values = line.split(',')
                if len(values) == 5:
                    return SensorData(
                        vibration=int(values[0]),
                        tilt=int(values[1]),
                        pir=int(values[2]),
                        distance=int(values[3]),
                        temperature=float(values[4])
                    )
        except Exception as e:
            print(f"⚠️ Error reading sensor: {e}")
        return None
    
    def close(self):
        if self.serial_conn:
            self.serial_conn.close()


class ThingSpeakConnector:
    def __init__(self, api_key):
        self.api_key = api_key
        self.last_update = 0
        
    def can_update(self):
        return (time.time() - self.last_update) >= CLOUD_UPDATE_INTERVAL
    
    def send_data(self, sensor_data, is_fall, confidence, inference_time, fall_count):
        if not self.can_update() or sensor_data is None:
            return False
        
        try:
            params = {
                'api_key': self.api_key,
                'field1': 1 if is_fall else 0,
                'field2': round(confidence * 100, 1),
                'field3': round(inference_time, 1),
                'field4': sensor_data.vibration,
                'field5': sensor_data.tilt,
                'field6': sensor_data.distance,
                'field7': sensor_data.temperature,
                'field8': fall_count
            }
            
            response = requests.get(THINGSPEAK_URL, params=params, timeout=10)
            
            if response.status_code == 200 and response.text != '0':
                self.last_update = time.time()
                print(f"☁️ Data sent to ThingSpeak (entry: {response.text})")
                return True
        except Exception as e:
            print(f"❌ ThingSpeak error: {e}")
        return False


class FallDetectionSystem:
    def __init__(self):
        self.model = FallDetectionModel(MODEL_PATH)
        self.sensors = SensorReader()
        self.cloud = ThingSpeakConnector(THINGSPEAK_API_KEY)
        self.fall_count = 0
        self.running = False
        
    def initialize(self):
        print("\n" + "=" * 50)
        print("🚨 FALL DETECTION SYSTEM - EDGE AI + IoT")
        print("=" * 50)
        
        print("\n[1/3] Loading Edge AI Model...")
        self.model.load()
        
        print("\n[2/3] Connecting to Sensors...")
        self.sensors.connect()
        
        print("\n[3/3] Cloud Connection Ready")
        print("\n" + "=" * 50)
        print("✅ SYSTEM INITIALIZED")
        print("=" * 50)
        print("Press Ctrl+C to stop\n")
        return True
    
    def run(self):
        self.running = True
        iteration = 0
        
        try:
            while self.running:
                iteration += 1
                sensor_data = self.sensors.read()
                
                if sensor_data is None:
                    time.sleep(INFERENCE_INTERVAL)
                    continue
                
                is_fall, confidence, inference_time = self.model.predict(sensor_data)
                
                if is_fall and confidence >= CONFIDENCE_THRESHOLD:
                    self.fall_count += 1
                    print("\n" + "!" * 50)
                    print("🚨🚨🚨 FALL DETECTED! 🚨🚨🚨")
                    print(f"  Confidence: {confidence*100:.1f}%")
                    print(f"  Sensors: {sensor_data}")
                    print("!" * 50 + "\n")
                else:
                    print(f"[{iteration:04d}] ✅ Normal | Conf: {confidence*100:5.1f}% | {sensor_data}")
                
                self.cloud.send_data(sensor_data, is_fall, confidence, inference_time, self.fall_count)
                time.sleep(INFERENCE_INTERVAL)
                
        except KeyboardInterrupt:
            print("\n🛑 Stopping...")
        finally:
            self.sensors.close()
            print(f"\n📊 Total Falls Detected: {self.fall_count}")
            print("👋 Goodbye!")


def main():
    system = FallDetectionSystem()
    if system.initialize():
        system.run()

if __name__ == "__main__":
    main()
