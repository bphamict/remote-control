/*
 * Device-specific control handlers for ESP8266 Remote Control Device
 * 
 * This file contains specialized control logic for different device types
 */

#ifndef DEVICE_HANDLERS_H
#define DEVICE_HANDLERS_H

#include "config.h"

// Device state structure
struct DeviceState {
  bool isPoweredOn = false;
  int volume = 50;
  bool isMuted = false;
  int brightness = 75;
  int temperature = 22;
  int fanSpeed = 3;
  String acMode = "cool";
  bool isTurboMode = false;
  bool isAutoFan = false;
  String swingDirection = "off";
  String lightColor = "white";
};

// Pin assignments (adjust based on your hardware)
extern const int POWER_LED_PIN;        // Built-in LED for power status
extern const int STATUS_LED_PIN;       // External LED for connection status  
extern const int RELAY_PIN;            // Relay control pin
extern const int PWM_PIN;              // PWM pin for brightness/speed control
extern const int BUZZER_PIN;           // Buzzer for feedback

// Device-specific control functions
class DeviceHandlers {
private:
  String currentDeviceType;
  
public:
  DeviceHandlers(String deviceType) : currentDeviceType(deviceType) {}
  
  // Smart Light specific controls
  void handleSmartLight(const DeviceState& state) {
    if (state.isPoweredOn) {
      // Map brightness to PWM value (0-1023)
      int pwmValue = map(state.brightness, 0, 100, 0, 1023);
      analogWrite(PWM_PIN, pwmValue);
      
      // Handle color control if LED strip is available
      #ifdef ENABLE_LED_STRIP
      if (ENABLE_LED_STRIP) {
        handleLEDStripColor(state.lightColor);
      }
      #endif
      
      digitalWrite(RELAY_PIN, HIGH);
    } else {
      analogWrite(PWM_PIN, 0);
      digitalWrite(RELAY_PIN, LOW);
    }
  }
  
  // Fan specific controls
  void handleFan(const DeviceState& state) {
    if (state.isPoweredOn) {
      // Map fan speed (1-5) to PWM value
      int pwmValue = map(state.fanSpeed, 1, 5, 200, 1023);
      analogWrite(PWM_PIN, pwmValue);
      digitalWrite(RELAY_PIN, HIGH);
      
      // Handle oscillation if servo is connected
      // This would require additional hardware and servo library
      // handleFanOscillation(state.swingDirection);
    } else {
      analogWrite(PWM_PIN, 0);
      digitalWrite(RELAY_PIN, LOW);
    }
  }
  
  // Air Conditioner specific controls
  void handleAirConditioner(const DeviceState& state) {
    if (state.isPoweredOn) {
      digitalWrite(RELAY_PIN, HIGH);
      
      // Handle different AC modes
      if (state.acMode == "cool" || state.acMode == "heat") {
        // Temperature control mode
        int targetTemp = state.temperature;
        // In real implementation, you'd read current temperature
        // and adjust compressor/fan accordingly
        
        if (state.isTurboMode) {
          analogWrite(PWM_PIN, 1023); // Maximum fan speed
        } else if (state.isAutoFan) {
          // Auto fan speed based on temperature difference
          int fanSpeed = calculateAutoFanSpeed(targetTemp);
          analogWrite(PWM_PIN, fanSpeed);
        } else {
          // Manual fan speed
          int pwmValue = map(state.fanSpeed, 1, 5, 200, 1023);
          analogWrite(PWM_PIN, pwmValue);
        }
      } else if (state.acMode == "fan") {
        // Fan only mode
        int pwmValue = map(state.fanSpeed, 1, 5, 200, 1023);
        analogWrite(PWM_PIN, pwmValue);
      } else if (state.acMode == "dry") {
        // Dehumidifier mode - lower fan speed
        analogWrite(PWM_PIN, 300);
      }
      
      // Handle swing direction
      // This would require servo motors for actual implementation
      // handleSwingControl(state.swingDirection);
    } else {
      analogWrite(PWM_PIN, 0);
      digitalWrite(RELAY_PIN, LOW);
    }
  }
  
  // TV specific controls
  void handleTV(const DeviceState& state) {
    if (state.isPoweredOn) {
      digitalWrite(RELAY_PIN, HIGH);
      
      // Handle volume control
      if (!state.isMuted) {
        int pwmValue = map(state.volume, 0, 100, 0, 1023);
        analogWrite(PWM_PIN, pwmValue);
      } else {
        analogWrite(PWM_PIN, 0);
      }
      
      // Brightness could control backlight if connected
      // handleBacklightBrightness(state.brightness);
    } else {
      analogWrite(PWM_PIN, 0);
      digitalWrite(RELAY_PIN, LOW);
    }
  }
  
  // Main update function called from main loop
  void updateDevice(const DeviceState& state) {
    if (currentDeviceType == "smart-light") {
      handleSmartLight(state);
    } else if (currentDeviceType == "fan") {
      handleFan(state);
    } else if (currentDeviceType == "air-conditioner") {
      handleAirConditioner(state);
    } else if (currentDeviceType == "tv") {
      handleTV(state);
    } else {
      // Default behavior for unknown device types
      handleGenericDevice(state);
    }
  }
  
  // Generic device handler
  void handleGenericDevice(const DeviceState& state) {
    if (state.isPoweredOn) {
      digitalWrite(RELAY_PIN, HIGH);
      
      // Use brightness as general intensity control
      int pwmValue = map(state.brightness, 0, 100, 0, 1023);
      analogWrite(PWM_PIN, pwmValue);
    } else {
      digitalWrite(RELAY_PIN, LOW);
      analogWrite(PWM_PIN, 0);
    }
  }

private:
  // Helper functions for advanced features
  
  int calculateAutoFanSpeed(int targetTemp) {
    // In a real implementation, you'd read current temperature
    // and calculate appropriate fan speed
    // For now, return a moderate speed
    return 512; // Middle speed
  }
  
  void handleLEDStripColor(const String& color) {
    // Implementation for WS2812B LED strips
    // Would require FastLED or NeoPixel library
    // This is a placeholder for future implementation
    
    /*
    if (color == "red") {
      // Set LED strip to red
    } else if (color == "green") {
      // Set LED strip to green
    } else if (color == "blue") {
      // Set LED strip to blue
    } else if (color == "white") {
      // Set LED strip to white
    }
    */
  }
  
  void handleSwingControl(const String& swingDirection) {
    // Implementation for servo-controlled swing
    // Would require Servo library and servo motors
    
    /*
    if (swingDirection == "horizontal") {
      // Control horizontal swing servo
    } else if (swingDirection == "vertical") {
      // Control vertical swing servo
    } else if (swingDirection == "both") {
      // Control both servos
    } else {
      // Stop swing (swingDirection == "off")
    }
    */
  }
  
  void handleBacklightBrightness(int brightness) {
    // Implementation for TV backlight control
    // Could use additional PWM pin
    
    /*
    int backlightValue = map(brightness, 0, 100, 0, 255);
    analogWrite(BACKLIGHT_PIN, backlightValue);
    */
  }
};

// Sensor reading functions (if sensors are enabled)
#ifdef ENABLE_SENSOR_READING
class SensorManager {
public:
  static float readTemperature() {
    // Read from temperature sensor (e.g., DHT22, DS18B20)
    // This is a placeholder - implement based on your sensor
    return 25.0; // Default temperature
  }
  
  static float readHumidity() {
    // Read from humidity sensor
    return 50.0; // Default humidity
  }
  
  static int readLightLevel() {
    // Read from light sensor (LDR)
    return analogRead(SENSOR_PIN);
  }
  
  static bool readMotion() {
    // Read from PIR motion sensor
    // return digitalRead(MOTION_SENSOR_PIN);
    return false;
  }
  
  // Update sensor data to Firebase
  static void updateSensorData(const String& userId, const String& deviceId) {
    StaticJsonDocument<256> sensorData;
    sensorData["temperature"] = readTemperature();
    sensorData["humidity"] = readHumidity();
    sensorData["lightLevel"] = readLightLevel();
    sensorData["motion"] = readMotion();
    sensorData["timestamp"] = Firebase.getCurrentTime();
    
    String sensorPath = "users/" + userId + "/sensorData/" + deviceId;
    String jsonString;
    serializeJson(sensorData, jsonString);
    
    Firebase.setJSON(firebaseData, sensorPath, jsonString);
  }
};
#endif

// Manual button control (if enabled)
#ifdef ENABLE_MANUAL_BUTTON
class ButtonManager {
private:
  bool lastButtonState = HIGH;
  unsigned long lastDebounceTime = 0;
  const unsigned long debounceDelay = 50;
  
public:
  void init() {
    pinMode(BUTTON_PIN, INPUT_PULLUP);
  }
  
  bool checkButton() {
    bool currentReading = digitalRead(BUTTON_PIN);
    bool buttonPressed = false;
    
    if (currentReading != lastButtonState) {
      lastDebounceTime = millis();
    }
    
    if ((millis() - lastDebounceTime) > debounceDelay) {
      if (currentReading == LOW && lastButtonState == HIGH) {
        buttonPressed = true;
      }
    }
    
    lastButtonState = currentReading;
    return buttonPressed;
  }
  
  void handleButtonPress(DeviceState& state) {
    // Toggle power when button is pressed
    state.isPoweredOn = !state.isPoweredOn;
    Serial.println("Manual button pressed - Power: " + String(state.isPoweredOn));
  }
};
#endif

#endif // DEVICE_HANDLERS_H
