/*
 * Example configuration file for ESP8266 Remote Control Device
 * 
 * Copy this file to config.h and update with your actual credentials
 */

#ifndef CONFIG_H
#define CONFIG_H

// WiFi credentials - REPLACE WITH YOUR ACTUAL VALUES
#define WIFI_SSID "MyHomeWiFi"
#define WIFI_PASSWORD "mypassword123"

// Firebase configuration - GET FROM FIREBASE CONSOLE
#define FIREBASE_DATABASE_URL "https://my-smart-home-12345-default-rtdb.firebaseio.com/"
#define FIREBASE_API_KEY "AIzaSyA1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q"

// Firebase Authentication (optional - leave empty for anonymous auth)
#define FIREBASE_AUTH_EMAIL ""              // Your Firebase user email (or leave empty)
#define FIREBASE_AUTH_PASSWORD ""           // Your Firebase user password (or leave empty)

// User configuration - GET FROM FIREBASE AUTHENTICATION
#define USER_ID "demouser123"

// Device configuration
#define DEVICE_ID "esp8266_living_room"  // Unique identifier for this device
#define DEVICE_TYPE "smart-light"  // Options: "tv", "air-conditioner", "smart-light", "fan"
#define DEVICE_NAME "Living Room Smart Light"
#define DEVICE_BRAND "ESP8266"
#define DEVICE_MODEL "DIY Smart Device"
#define DEVICE_DESCRIPTION "ESP8266-based smart light with remote control"

// Hardware pin configurations (NodeMCU pin mapping)
#define POWER_LED_PIN 2        // Built-in LED for power status (NodeMCU D4)
#define STATUS_LED_PIN 16      // External LED for connection status (NodeMCU D0)
#define RELAY_PIN 5            // Relay control pin (NodeMCU D1)
#define PWM_PIN 4              // PWM pin for brightness/speed control (NodeMCU D2)
#define BUZZER_PIN 14          // Buzzer for feedback (NodeMCU D5)

// Optional additional pins for advanced features
#define SENSOR_PIN A0          // Analog sensor input
#define BUTTON_PIN 12          // Manual control button (NodeMCU D6)
#define LED_STRIP_PIN 13       // WS2812B LED strip control (NodeMCU D7)

// Timing configurations (in milliseconds)
#define HEARTBEAT_INTERVAL 30000    // How often to send heartbeat (30 seconds)
#define STATE_UPDATE_INTERVAL 1000  // How often to update local state (1 second)
#define WIFI_RETRY_INTERVAL 5000    // How often to retry WiFi connection (5 seconds)

// Debug settings
#define ENABLE_SERIAL_DEBUG true
#define SERIAL_BAUD_RATE 115200

// Firebase settings
#define FIREBASE_RESPONSE_SIZE 4096
#define FIREBASE_BUFFER_SIZE 1024

// Advanced features
#define ENABLE_MANUAL_BUTTON true   // Enable physical button control
#define ENABLE_SENSOR_READING true  // Enable sensor data collection
#define ENABLE_LED_STRIP false      // Enable WS2812B LED strip support

#endif // CONFIG_H
