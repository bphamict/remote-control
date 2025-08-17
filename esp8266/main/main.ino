/*
 * ESP8266 Remote Control Device
 * Compatible with the remote-control web application
 * 
 * This firmware allows ESP8266 to act as a smart device that can be controlled
 * through the web application using Firebase Realtime Database.
 * 
 * Supported device types: TV, Air Conditioner, Smart Light, Fan
 */

#include <ESP8266WiFi.h>
#include <FirebaseESP8266.h>
#include <addons/TokenHelper.h>
#include <addons/RTDBHelper.h>
#include <time.h>

// Include the config file (create config.h with your credentials)
#include "config.h"
#include "device_handlers.h"

// Firebase objects (Firebase-ESP8266 by mobizt)
FirebaseData firebaseData;
FirebaseConfig config;
FirebaseAuth auth;

// Device configuration is now used directly from config.h defines

// Device state instance (struct is defined in device_handlers.h)
DeviceState currentState;

// Pin assignments (adjust based on your hardware)
const int POWER_LED_PIN = 2;        // Built-in LED for power status
const int STATUS_LED_PIN = 16;      // External LED for connection status
const int RELAY_PIN = 5;            // Relay control pin
const int PWM_PIN = 4;             // PWM pin for brightness/speed control
const int BUZZER_PIN = 14;         // Buzzer for feedback

// Timing variables (intervals are defined in config.h)
unsigned long lastHeartbeat = 0;
unsigned long lastStateUpdate = 0;
unsigned long lastSensorUpdate = 0;
unsigned long bootTime = 0;  // Unix timestamp when device booted

// WiFi status tracking
bool wifiConnected = false;
bool firebaseConnected = false;

// Time configuration
const char* ntpServer = "pool.ntp.org";
const long gmtOffset_sec = 0;        // GMT+0 (adjust for your timezone)
const int daylightOffset_sec = 0;    // No daylight saving

// Function to get current Unix timestamp
unsigned long getCurrentUnixTime() {
  time_t now = time(nullptr);
  return (unsigned long)now;
}

// Function to get current WiFi RSSI
int32_t getCurrentRSSI() {
  if (!wifiConnected) {
    return -100;  // Indicate disconnected with very poor RSSI
  }
  int32_t rssi = WiFi.RSSI();
  return rssi;
}

// Device handlers
DeviceHandlers* deviceHandler;

#ifdef ENABLE_MANUAL_BUTTON
ButtonManager buttonManager;
#endif

void setup() {
  Serial.begin(115200);
  Serial.println();
  Serial.println("ESP8266 Remote Control Device Starting...");
  
  // Initialize pins
  pinMode(POWER_LED_PIN, OUTPUT);
  pinMode(STATUS_LED_PIN, OUTPUT);
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(PWM_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  
  // Initial pin states
  digitalWrite(POWER_LED_PIN, LOW);
  digitalWrite(STATUS_LED_PIN, LOW);
  digitalWrite(RELAY_PIN, LOW);
  analogWrite(PWM_PIN, 0);
  
  // Device configuration is now loaded from config.h
  Serial.println("Device ID: " + String(DEVICE_ID));
  Serial.println("User ID: " + String(USER_ID));
  Serial.println("Device Type: " + String(DEVICE_TYPE));
  Serial.println("Device Name: " + String(DEVICE_NAME));
  
  // Initialize device handler
  deviceHandler = new DeviceHandlers(DEVICE_TYPE);
  
  #ifdef ENABLE_MANUAL_BUTTON
  if (ENABLE_MANUAL_BUTTON) {
    buttonManager.init();
  }
  #endif
  
  // Connect to WiFi
  connectToWiFi();
  
  // Initialize Firebase
  initFirebase();
  
  // Set boot time in database
  setBootTimeInDatabase();
  
  // Set up Firebase listeners
  setupFirebaseListeners();
  
  Serial.println("Setup complete!");
  playBootupSound();
}

void loop() {
  // Check WiFi connection
  checkWiFiConnection();
  
  // Handle Firebase operations
  if (wifiConnected && firebaseConnected) {
    handleFirebaseOperations();
  }
  
  // Update device hardware based on current state
  updateHardware();
  
  // Handle manual button input
  #ifdef ENABLE_MANUAL_BUTTON
  if (ENABLE_MANUAL_BUTTON && buttonManager.checkButton()) {
    buttonManager.handleButtonPress(currentState);
    // Save the state change to Firebase
    if (wifiConnected && firebaseConnected) {
      saveCurrentStateToFirebase();
    }
  }
  #endif
  
  // Update sensor data periodically
  #ifdef ENABLE_SENSOR_READING
  if (ENABLE_SENSOR_READING && millis() - lastSensorUpdate > SENSOR_UPDATE_INTERVAL) {
    if (wifiConnected && firebaseConnected) {
      SensorManager::updateSensorData(USER_ID, DEVICE_ID);
    }
    lastSensorUpdate = millis();
  }
  #endif
  
  // Send heartbeat periodically
  if (millis() - lastHeartbeat > HEARTBEAT_INTERVAL) {
    sendHeartbeat();
    lastHeartbeat = millis();
  }
  
  // Handle serial commands for debugging
  handleSerialCommands();
  
  delay(100);
}

void connectToWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(WIFI_SSID);
  
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  WiFi.setAutoReconnect(true);
  WiFi.persistent(true);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(1000);
    Serial.print(".");
    attempts++;
    
    // Blink status LED while connecting
    digitalWrite(STATUS_LED_PIN, !digitalRead(STATUS_LED_PIN));
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    wifiConnected = true;
    digitalWrite(STATUS_LED_PIN, HIGH);
    Serial.println();
    Serial.print("Connected! IP address: ");
    Serial.println(WiFi.localIP());
    
    // Initialize time synchronization
    Serial.println("Initializing time synchronization...");
    configTime(gmtOffset_sec, daylightOffset_sec, ntpServer);
    
    // Wait for time synchronization
    Serial.print("Waiting for time sync");
    time_t now = time(nullptr);
    int attempts = 0;
    while (now < 1000000000 && attempts < 20) {  // Wait for valid timestamp
      delay(500);
      Serial.print(".");
      now = time(nullptr);
      attempts++;
    }
    Serial.println();
    
    if (now > 1000000000) {
      Serial.println("✓ Time synchronized successfully");
      bootTime = getCurrentUnixTime();  // Capture boot time
      Serial.println("Boot time captured: " + String(bootTime));
      struct tm* timeinfo = localtime(&now);
      Serial.println("Current time: " + String(asctime(timeinfo)));
    } else {
      Serial.println("✗ Time synchronization failed");
      bootTime = 0;  // Mark as invalid if time sync failed
    }
  } else {
    wifiConnected = false;
    digitalWrite(STATUS_LED_PIN, LOW);
    Serial.println();
    Serial.println("Failed to connect to WiFi");
  }
}

void checkWiFiConnection() {
  bool currentStatus = (WiFi.status() == WL_CONNECTED);
  
  if (currentStatus != wifiConnected) {
    wifiConnected = currentStatus;
    
    if (wifiConnected) {
      Serial.println("WiFi reconnected");
      digitalWrite(STATUS_LED_PIN, HIGH);
      initFirebase(); // Reinitialize Firebase connection
    } else {
      Serial.println("WiFi disconnected");
      digitalWrite(STATUS_LED_PIN, LOW);
      firebaseConnected = false;
    }
  }
}

void initFirebase() {
  if (!wifiConnected) return;
  
  Serial.println("Initializing Firebase-ESP8266...");
  
  // Configure Firebase (following latest Firebase-ESP8266 documentation)
  config.database_url = FIREBASE_DATABASE_URL;
  config.api_key = FIREBASE_API_KEY;
  
  // Firebase authentication
  auth.user.email = FIREBASE_AUTH_EMAIL;
  auth.user.password = FIREBASE_AUTH_PASSWORD;
  
  // Initialize Firebase
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
  
  // Set the size of WiFi rx/tx buffers
  firebaseData.setResponseSize(4096);
  
  // Test Firebase connection
  if (Firebase.ready()) {
    firebaseConnected = true;
    Serial.println("Firebase-ESP8266 connected successfully");
    Serial.println("Database URL: " + String(FIREBASE_DATABASE_URL));
    Serial.println("Using authentication: " + String(strlen(FIREBASE_AUTH_EMAIL) > 0 ? "Yes" : "No (Anonymous)"));
    
    // Test basic write capability
    Serial.println("Testing basic write capability...");
    String testPath = "test/connection";
    String testValue = "test_" + String(millis());
    
    if (Firebase.setString(firebaseData, testPath.c_str(), testValue)) {
      Serial.println("✓ Basic write test successful - Firebase-ESP8266 is working!");
    } else {
      Serial.println("✗ Basic write test failed: " + firebaseData.errorReason());
      Serial.println("This might be a permissions issue - check Firebase rules");
    }
  } else {
    firebaseConnected = false;
    Serial.println("Failed to connect to Firebase-ESP8266");
    Serial.println("Check your Firebase configuration in config.h");
  }
}

void setBootTimeInDatabase() {
  if (!firebaseConnected) return;
  
  // Only set boot time if we have a valid timestamp
  if (bootTime > 1000000000) {
    String devicePath = "users/" + String(USER_ID) + "/devices/" + String(DEVICE_ID);
    
    Serial.println("Setting boot time in database: " + String(bootTime));
    
    if (Firebase.setInt(firebaseData, devicePath + "/bootTime", (unsigned long long)bootTime * 1000ULL)) {
      Serial.println("✓ Boot time set in database successfully");
    } else {
      Serial.println("✗ Failed to set boot time: " + firebaseData.errorReason());
    }
  } else {
    Serial.println("Cannot set boot time - time not synchronized");
  }
}

// Device configuration is now handled in config.h - no EEPROM needed

void setupFirebaseListeners() {
  if (!firebaseConnected) return;
  
  String statePath = "users/" + String(USER_ID) + "/deviceStates/" + String(DEVICE_ID);
  Serial.println("Setting up Firebase-ESP8266 listener for: " + statePath);
  
  // Set up stream for real-time updates using Firebase-ESP8266
  if (Firebase.beginStream(firebaseData, statePath)) {
    Serial.println("Firebase-ESP8266 stream setup successful");
  } else {
    Serial.println("Failed to setup Firebase-ESP8266 stream: " + firebaseData.errorReason());
  }
}

void handleFirebaseOperations() {
  if (!Firebase.ready()) {
    firebaseConnected = false;
    return;
  }
  
  firebaseConnected = true;
  
  // Check for new data from Firebase stream
  if (Firebase.readStream(firebaseData)) {
    if (firebaseData.streamAvailable()) {
      if (firebaseData.dataType() == "json") {
        handleStateUpdate(firebaseData.jsonString());
      }
    }
  }
  
  // Update device connection status periodically
  if (millis() - lastStateUpdate > STATE_UPDATE_INTERVAL * 10) { // Every 10 seconds
    updateDeviceStatus();
    lastStateUpdate = millis();
  }
}

void handleStateUpdate(String jsonData) {
  Serial.println("Received state update: " + jsonData);
  
  // Use FirebaseJson for parsing (following official examples)
  FirebaseJson json;
  FirebaseJsonData jsonData_obj;
  
  json.setJsonData(jsonData);
  
  // Update device state based on received data
  bool stateChanged = false;
  
  // Check and update isPoweredOn
  if (json.get(jsonData_obj, "isPoweredOn")) {
    bool newPowerState = jsonData_obj.boolValue;
    if (newPowerState != currentState.isPoweredOn) {
      currentState.isPoweredOn = newPowerState;
      stateChanged = true;
      Serial.println("Power state changed to: " + String(newPowerState ? "ON" : "OFF"));
    }
  }
  
  // Check and update brightness
  if (json.get(jsonData_obj, "brightness")) {
    int newBrightness = jsonData_obj.intValue;
    if (newBrightness != currentState.brightness) {
      currentState.brightness = newBrightness;
      stateChanged = true;
      Serial.println("Brightness changed to: " + String(newBrightness));
    }
  }
  
  // Check and update volume
  if (json.get(jsonData_obj, "volume")) {
    int newVolume = jsonData_obj.intValue;
    if (newVolume != currentState.volume) {
      currentState.volume = newVolume;
      stateChanged = true;
      Serial.println("Volume changed to: " + String(newVolume));
    }
  }
  
  // Check and update fanSpeed
  if (json.get(jsonData_obj, "fanSpeed")) {
    int newFanSpeed = jsonData_obj.intValue;
    if (newFanSpeed != currentState.fanSpeed) {
      currentState.fanSpeed = newFanSpeed;
      stateChanged = true;
      Serial.println("Fan speed changed to: " + String(newFanSpeed));
    }
  }
  
  // Check and update temperature
  if (json.get(jsonData_obj, "temperature")) {
    int newTemperature = jsonData_obj.intValue;
    if (newTemperature != currentState.temperature) {
      currentState.temperature = newTemperature;
      stateChanged = true;
      Serial.println("Temperature changed to: " + String(newTemperature));
    }
  }
  
  // Check and update mode
  if (json.get(jsonData_obj, "mode")) {
    String newMode = jsonData_obj.stringValue;
    if (newMode != currentState.acMode) {
      currentState.acMode = newMode;
      stateChanged = true;
      Serial.println("AC mode changed to: " + newMode);
    }
  }
  
  // Check and update isMuted
  if (json.get(jsonData_obj, "isMuted")) {
    bool newMuteState = jsonData_obj.boolValue;
    if (newMuteState != currentState.isMuted) {
      currentState.isMuted = newMuteState;
      stateChanged = true;
      Serial.println("Mute state changed to: " + String(newMuteState));
    }
  }
  
  if (stateChanged) {
    // Blink power LED to indicate state change
    blinkPowerLED();
    playFeedbackSound();
  }
}

void updateHardware() {
  // Update power LED
  digitalWrite(POWER_LED_PIN, currentState.isPoweredOn ? HIGH : LOW);
  
  // Use device handler for specific device control
  if (deviceHandler) {
    deviceHandler->updateDevice(currentState);
  } else {
    // Fallback to basic control if handler not available
    digitalWrite(RELAY_PIN, currentState.isPoweredOn ? HIGH : LOW);
    if (currentState.isPoweredOn) {
      int pwmValue = map(currentState.brightness, 0, 100, 0, 1023);
      analogWrite(PWM_PIN, pwmValue);
    } else {
      analogWrite(PWM_PIN, 0);
    }
  }
}

void updateDeviceStatus() {
  if (!firebaseConnected) return;
  
  String devicePath = "users/" + String(USER_ID) + "/devices/" + String(DEVICE_ID);
  
  // Update individual fields to avoid overriding all data
  Serial.println("Updating device status fields individually...");
  
  // Update connection status
  if (Firebase.setBool(firebaseData, devicePath + "/isConnected", true)) {
    Serial.println("✓ Connection status updated");
  } else {
    Serial.println("✗ Failed to update connection status: " + firebaseData.errorReason());
  }
  
  // Update RSSI signal
  int32_t currentRSSI = getCurrentRSSI();
  if (Firebase.setInt(firebaseData, devicePath + "/signal", currentRSSI)) {
    Serial.println("✓ RSSI updated to: " + String(currentRSSI) + " dBm");
  } else {
    Serial.println("✗ Failed to update RSSI: " + firebaseData.errorReason());
  }
  
  // Update last connected timestamp (Unix timestamp)
  unsigned long currentTime = getCurrentUnixTime();
  if (currentTime > 1000000000) {  // Valid timestamp check
    if (Firebase.setInt(firebaseData, devicePath + "/lastConnected", (unsigned long long)currentTime * 1000ULL)) {
      Serial.println("✓ Last connected timestamp updated: " + String(currentTime));
    } else {
      Serial.println("✗ Failed to update last connected: " + firebaseData.errorReason());
    }
  } else {
    Serial.println("✗ Time not synchronized, using millis() fallback");
    if (Firebase.setInt(firebaseData, devicePath + "/lastConnected", millis())) {
      Serial.println("✓ Last connected updated with millis(): " + String(millis()));
    }
  }
}

void sendHeartbeat() {
  if (!firebaseConnected) return;
  
  Serial.println("Sending heartbeat...");
  updateDeviceStatus();
}

void saveCurrentStateToFirebase() {
  if (!firebaseConnected) return;
  
  String statePath = "users/" + String(USER_ID) + "/deviceStates/" + String(DEVICE_ID);
  
  // Option 1: Use updateNode with FirebaseJson (partial update)
  FirebaseJson json;
  json.add("isPoweredOn", currentState.isPoweredOn);
  json.add("volume", currentState.volume);
  json.add("isMuted", currentState.isMuted);
  json.add("brightness", currentState.brightness);
  json.add("temperature", currentState.temperature);
  json.add("fanSpeed", currentState.fanSpeed);
  json.add("mode", currentState.acMode);
  json.add("isTurboMode", currentState.isTurboMode);
  json.add("isAutoFan", currentState.isAutoFan);
  json.add("swingDirection", currentState.swingDirection);
  // Use Unix timestamp for updatedAt
  unsigned long currentTime = getCurrentUnixTime();
  if (currentTime > 1000000000) {
    json.add("updatedAt", (unsigned long long)currentTime * 1000ULL);
  } else {
    json.add("updatedAt", (int)millis());  // Fallback to millis if time not synced
  }
  
  // Debug output
  String jsonString;
  json.toString(jsonString, true);
  Serial.println("Sending state JSON: " + jsonString);
  Serial.println("State path: " + statePath);
  
  // Save state using Firebase-ESP8266 with updateNode (don't override all)
  if (Firebase.updateNode(firebaseData, statePath, json)) {
    Serial.println("State saved to Firebase");
  } else {
    Serial.println("Failed to save state: " + firebaseData.errorReason());
  }
}

// Alternative function for updating only specific state fields
void updateSpecificStateField(String fieldName, String value) {
  if (!firebaseConnected) return;
  
  String fieldPath = "users/" + String(USER_ID) + "/deviceStates/" + String(DEVICE_ID) + "/" + fieldName;
  
  if (Firebase.setString(firebaseData, fieldPath, value)) {
    Serial.println("✓ Updated " + fieldName + " to: " + value);
  } else {
    Serial.println("✗ Failed to update " + fieldName + ": " + firebaseData.errorReason());
  }
}

void updateSpecificStateField(String fieldName, int value) {
  if (!firebaseConnected) return;
  
  String fieldPath = "users/" + String(USER_ID) + "/deviceStates/" + String(DEVICE_ID) + "/" + fieldName;
  
  if (Firebase.setInt(firebaseData, fieldPath, value)) {
    Serial.println("✓ Updated " + fieldName + " to: " + String(value));
  } else {
    Serial.println("✗ Failed to update " + fieldName + ": " + firebaseData.errorReason());
  }
}

void updateSpecificStateField(String fieldName, bool value) {
  if (!firebaseConnected) return;
  
  String fieldPath = "users/" + String(USER_ID) + "/deviceStates/" + String(DEVICE_ID) + "/" + fieldName;
  
  if (Firebase.setBool(firebaseData, fieldPath, value)) {
    Serial.println("✓ Updated " + fieldName + " to: " + String(value ? "true" : "false"));
  } else {
    Serial.println("✗ Failed to update " + fieldName + ": " + firebaseData.errorReason());
  }
}

void playBootupSound() {
  // Play a startup melody
  for (int i = 0; i < 3; i++) {
    digitalWrite(BUZZER_PIN, HIGH);
    delay(100);
    digitalWrite(BUZZER_PIN, LOW);
    delay(100);
  }
}

void playFeedbackSound() {
  // Play a short beep for feedback
  digitalWrite(BUZZER_PIN, HIGH);
  delay(50);
  digitalWrite(BUZZER_PIN, LOW);
}

void blinkPowerLED() {
  // Blink power LED to indicate state change
  // Save current LED state
  bool currentLEDState = digitalRead(POWER_LED_PIN);
  
  // Blink pattern: off-on-off (or on-off-on if currently off)
  digitalWrite(POWER_LED_PIN, !currentLEDState);
  delay(100);
  digitalWrite(POWER_LED_PIN, currentLEDState);
  delay(100);
  digitalWrite(POWER_LED_PIN, !currentLEDState);
  delay(100);
  
  // Restore original LED state
  digitalWrite(POWER_LED_PIN, currentLEDState);
}

void handleSerialCommands() {
  if (Serial.available()) {
    String command = Serial.readStringUntil('\n');
    command.trim();
    
    if (command == "status") {
      printStatus();
    } else if (command == "restart") {
      ESP.restart();
    } else if (command.startsWith("power ")) {
      bool powerState = command.substring(6) == "on";
      currentState.isPoweredOn = powerState;
      Serial.println("Power manually set to: " + String(powerState));
    } else if (command.startsWith("bright ")) {
      int brightness = command.substring(7).toInt();
      if (brightness >= 0 && brightness <= 100) {
        currentState.brightness = brightness;
        Serial.println("Brightness manually set to: " + String(brightness));
      }
    } else if (command == "test") {
      testFirebaseConnection();
    } else if (command == "help") {
      printHelp();
    }
  }
}

void printStatus() {
  Serial.println("\n=== Device Status ===");
  Serial.println("Device ID: " + String(DEVICE_ID));
  Serial.println("User ID: " + String(USER_ID));
  Serial.println("Device Type: " + String(DEVICE_TYPE));
  Serial.println("Device Name: " + String(DEVICE_NAME));
  Serial.println("WiFi Connected: " + String(wifiConnected));
  Serial.println("Firebase Connected: " + String(firebaseConnected));
  Serial.println("IP Address: " + WiFi.localIP().toString());
  Serial.println("MAC Address: " + WiFi.macAddress());
  Serial.println("\n=== Current State ===");
  Serial.println("Power: " + String(currentState.isPoweredOn));
  Serial.println("Brightness: " + String(currentState.brightness));
  Serial.println("Volume: " + String(currentState.volume));
  Serial.println("Muted: " + String(currentState.isMuted));
  Serial.println("Fan Speed: " + String(currentState.fanSpeed));
  Serial.println("Temperature: " + String(currentState.temperature));
  Serial.println("AC Mode: " + currentState.acMode);
  Serial.println("=====================\n");
}

void testFirebaseConnection() {
  Serial.println("\n=== Firebase Connection Test ===");
  Serial.println("WiFi Status: " + String(wifiConnected ? "Connected" : "Disconnected"));
  Serial.println("Firebase Ready: " + String(Firebase.ready() ? "Yes" : "No"));
  Serial.println("Firebase Connected: " + String(firebaseConnected ? "Yes" : "No"));
  
  if (wifiConnected && Firebase.ready()) {
    Serial.println("Testing simple write...");
    String testPath = "test/" + String(DEVICE_ID);
    
    // Try different approaches using Firebase-ESP8266
    Serial.println("1. Testing simple string value:");
    if (Firebase.setString(firebaseData, (testPath + "/string").c_str(), "hello")) {
      Serial.println("✓ String write successful!");
    } else {
      Serial.println("✗ String write failed: " + firebaseData.errorReason());
    }
    
    Serial.println("2. Testing number value:");
    if (Firebase.setInt(firebaseData, (testPath + "/number").c_str(), 123)) {
      Serial.println("✓ Number write successful!");
    } else {
      Serial.println("✗ Number write failed: " + firebaseData.errorReason());
    }
    
    Serial.println("3. Testing FirebaseJson:");
    FirebaseJson testJson;
    testJson.add("test", 123);
    testJson.add("timestamp", (int)millis());
    if (Firebase.setJSON(firebaseData, testPath + "/json", testJson)) {
      Serial.println("✓ FirebaseJson write successful!");
    } else {
      Serial.println("✗ FirebaseJson write failed: " + firebaseData.errorReason());
    }
  } else {
    Serial.println("Cannot test - WiFi or Firebase-ESP8266 not ready");
  }
  
  Serial.println("Database URL: " + String(FIREBASE_DATABASE_URL));
  Serial.println("Device Path: users/" + String(USER_ID) + "/devices/" + String(DEVICE_ID));
  Serial.println("===============================\n");
}

void printHelp() {
  Serial.println("\n=== Available Commands ===");
  Serial.println("status - Show device status");
  Serial.println("restart - Restart the device");
  Serial.println("power [on|off] - Manually control power");
  Serial.println("bright [0-100] - Manually set brightness");
  Serial.println("test - Test Firebase connection");
  Serial.println("help - Show this help message");
  Serial.println("==========================\n");
}
