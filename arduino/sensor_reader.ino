/*
 * Fall Detection Sensor Reader for Arduino UNO
 * Reads multiple sensors and sends data via serial to Raspberry Pi
 * COM6017M - Internet of Things Project
 * Student: Prabin Karki (220245865)
 */

// Pin Definitions
#define VIBRATION_PIN 2    // SW-420 Vibration Sensor
#define TILT_PIN 3         // Tilt Sensor (Ball Switch)
#define PIR_PIN 4          // HC-SR501 PIR Motion Sensor
#define TRIG_PIN 5         // HC-SR04 Ultrasonic Trigger
#define ECHO_PIN 6         // HC-SR04 Ultrasonic Echo
#define TEMP_PIN 7         // DHT11 Temperature Sensor (or use analog pin)

// DHT11 Library (install via Arduino IDE: Tools > Manage Libraries > "DHT sensor library")
#include <DHT.h>

#define DHTTYPE DHT11
DHT dht(TEMP_PIN, DHTTYPE);

// Variables
int vibration = 0;
int tilt = 0;
int pir = 0;
long distance = 0;
float temperature = 0.0;

// Timing
unsigned long previousMillis = 0;
const long interval = 500; // Read sensors every 500ms

void setup() {
  // Initialize Serial Communication (9600 baud for Raspberry Pi)
  Serial.begin(9600);
  
  // Initialize sensor pins
  pinMode(VIBRATION_PIN, INPUT);
  pinMode(TILT_PIN, INPUT);
  pinMode(PIR_PIN, INPUT);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  
  // Initialize DHT11
  dht.begin();
  
  // Wait for sensors to stabilize
  delay(2000);
  
  Serial.println("Arduino Sensor Reader Initialized");
  Serial.println("Format: vibration,tilt,pir,distance,temperature");
}

void loop() {
  unsigned long currentMillis = millis();
  
  // Read sensors every 500ms
  if (currentMillis - previousMillis >= interval) {
    previousMillis = currentMillis;
    
    // Read digital sensors
    vibration = digitalRead(VIBRATION_PIN);
    tilt = digitalRead(TILT_PIN);
    pir = digitalRead(PIR_PIN);
    
    // Read ultrasonic distance sensor
    distance = readUltrasonic();
    
    // Read temperature sensor
    temperature = dht.readTemperature();
    
    // Check if temperature reading failed
    if (isnan(temperature)) {
      temperature = 23.0; // Default value if sensor fails
    }
    
    // Send data as CSV to serial
    Serial.print(vibration);
    Serial.print(",");
    Serial.print(tilt);
    Serial.print(",");
    Serial.print(pir);
    Serial.print(",");
    Serial.print(distance);
    Serial.print(",");
    Serial.println(temperature, 1); // 1 decimal place
  }
}

// Function to read HC-SR04 ultrasonic sensor
long readUltrasonic() {
  // Clear trigger pin
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  
  // Send 10us pulse to trigger
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  
  // Read echo pin (timeout after 30ms = ~5m max distance)
  long duration = pulseIn(ECHO_PIN, HIGH, 30000);
  
  // Calculate distance in cm (speed of sound = 343 m/s)
  // Distance = (duration / 2) / 29.1
  long dist = duration * 0.034 / 2;
  
  // Validate distance (HC-SR04 range: 2-400cm)
  if (dist < 2 || dist > 400) {
    dist = 100; // Default value if out of range
  }
  
  return dist;
}
