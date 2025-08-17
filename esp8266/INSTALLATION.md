# ESP8266 Remote Control Device - Installation Guide

## Quick Start

### 1. Hardware Setup

#### Required Components
- ESP8266 development board (NodeMCU recommended)
- Relay module (5V or 3.3V compatible)
- 2x LEDs (any color)
- 2x 220Ω resistors
- Buzzer (optional, for audio feedback)
- Breadboard and jumper wires

#### Basic Circuit Connection
```
NodeMCU Pin → Component
D0 (GPIO16) → Status LED (via 220Ω resistor to GND)
D1 (GPIO5)  → Relay Module IN pin
D2 (GPIO4)  → PWM output (for brightness/speed control)
D4 (GPIO2)  → Built-in LED (power indicator)
D5 (GPIO14) → Buzzer positive terminal
3V3         → Relay VCC, Buzzer VCC
GND         → Common ground for all components
```

### 2. Software Setup

#### Install Arduino IDE
1. Download and install [Arduino IDE](https://www.arduino.cc/en/software)
2. Add ESP8266 board package:
   - Go to File → Preferences
   - Add to "Additional Board Manager URLs": 
     `http://arduino.esp8266.com/stable/package_esp8266com_index.json`
   - Go to Tools → Board → Boards Manager
   - Search for "ESP8266" and install

#### Install Required Libraries
In Arduino IDE, go to Sketch → Include Library → Manage Libraries and install:
- **FirebaseESP8266** by Mobizt
- **ArduinoJson** by Benoit Blanchon

### 3. Configuration

#### Step 1: Copy Configuration File
```bash
cp config.example.h config.h
```

#### Step 2: Edit config.h
Replace these values with your actual credentials:

```cpp
// WiFi Settings
#define WIFI_SSID "YourWiFiName"
#define WIFI_PASSWORD "YourWiFiPassword"

// Firebase Settings (from Firebase Console)
#define FIREBASE_DATABASE_URL "https://your-project-default-rtdb.firebaseio.com/"
#define FIREBASE_API_KEY "your-firebase-api-key"

// User and Device Configuration
#define USER_ID "your-user-id"                    // From Firebase Authentication
#define DEVICE_ID "esp8266_living_room"           // Unique ID for this device
#define DEVICE_TYPE "smart-light"                 // Device type
#define DEVICE_NAME "Living Room Smart Light"     // Display name
#define DEVICE_BRAND "ESP8266"                    // Brand name
#define DEVICE_MODEL "DIY Smart Device"           // Model name
#define DEVICE_DESCRIPTION "ESP8266-based smart device with remote control"
```

#### Step 3: Get Firebase Credentials

1. **Firebase Console Setup:**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Select your project (same one used by the web app)
   - Go to Project Settings ⚙️

2. **Get API Key:**
   - In "General" tab, copy "Web API Key"
   - Paste into `FIREBASE_API_KEY`

3. **Get Database URL:**
   - Go to "Realtime Database" section
   - Copy the database URL (ends with `.firebaseio.com/`)
   - Paste into `FIREBASE_DATABASE_URL`

4. **Get User ID:**
   - Go to "Authentication" section
   - Find your user and copy the User UID
   - Paste into `USER_ID`

5. **Configure Device Settings:**
   - Set `DEVICE_ID` to a unique identifier (e.g., "esp8266_kitchen", "esp8266_bedroom")
   - Choose appropriate `DEVICE_TYPE` for your hardware
   - Set descriptive `DEVICE_NAME`, `DEVICE_BRAND`, etc.

### 4. Upload Firmware

1. **Connect ESP8266:**
   - Connect NodeMCU to computer via USB
   - Install CH340 driver if needed

2. **Configure Arduino IDE:**
   - Select Board: "NodeMCU 1.0 (ESP-12E Module)"
   - Select correct COM Port
   - Set upload speed: 115200

3. **Upload Code:**
   - Open `esp8266_remote_control.ino` in Arduino IDE
   - Click Upload button
   - Wait for "Done uploading" message

### 5. Testing

#### Monitor Serial Output
1. Open Serial Monitor (Ctrl+Shift+M)
2. Set baud rate to 115200
3. You should see:
   ```
   ESP8266 Remote Control Device Starting...
   Connecting to WiFi: YourWiFiName
   Connected! IP address: 192.168.1.XXX
   Initializing Firebase...
   Firebase connected successfully
   Registering device...
   Device registered successfully
   Setup complete!
   ```

#### Test Commands
Type these commands in Serial Monitor:
- `status` - Show device information
- `power on` - Turn device on manually
- `bright 80` - Set brightness to 80%
- `help` - Show all commands

#### Check Web App
1. Open the remote control web application
2. Go to Devices page
3. Your ESP8266 device should appear in the list
4. Click on it to control from the web interface

## Troubleshooting

### WiFi Connection Issues
- **Symptom:** Status LED blinking, "Failed to connect to WiFi"
- **Solution:** 
  - Check SSID and password in `config.h`
  - Ensure ESP8266 is in range of WiFi router
  - Try a different WiFi network

### Firebase Connection Issues
- **Symptom:** "Failed to connect to Firebase"
- **Solution:**
  - Verify Firebase URL and API key
  - Check Firebase Realtime Database rules:
    ```json
    {
      "rules": {
        ".read": "auth != null",
        ".write": "auth != null"
      }
    }
    ```
  - For testing, temporarily use:
    ```json
    {
      "rules": {
        ".read": true,
        ".write": true
      }
    }
    ```

### Device Not Appearing in Web App
- **Symptom:** Device connected but not visible in web interface
- **Solution:**
  - Check user ID matches between ESP8266 and web app
  - Verify device registration with `status` command
  - Use `register` command to re-register

### Hardware Not Responding
- **Symptom:** Web app shows commands sent but hardware doesn't respond
- **Solution:**
  - Check wiring connections
  - Verify pin assignments match `config.h`
  - Test individual components

### Compilation Errors
- **Symptom:** Arduino IDE shows compilation errors
- **Solution:**
  - Ensure all required libraries are installed
  - Check ESP8266 board package is installed
  - Verify `config.h` file exists and is properly formatted

## Advanced Configuration

### Custom Pin Assignments
Edit these defines in `config.h`:
```cpp
#define POWER_LED_PIN 2
#define STATUS_LED_PIN 16
#define RELAY_PIN 5
#define PWM_PIN 4
#define BUZZER_PIN 14
```

### Enable Additional Features
```cpp
#define ENABLE_MANUAL_BUTTON true
#define ENABLE_SENSOR_READING true
#define ENABLE_LED_STRIP false
```

### Multiple Devices
To set up multiple ESP8266 devices:
1. Create different `config.h` files for each device with unique `DEVICE_ID`
2. Use appropriate `DEVICE_TYPE`, `DEVICE_NAME` for each device
3. All devices can use the same `USER_ID`
4. Flash each device with its specific configuration

Example for multiple devices:
- Device 1: `DEVICE_ID = "esp8266_living_room"`, `DEVICE_TYPE = "smart-light"`
- Device 2: `DEVICE_ID = "esp8266_bedroom_fan"`, `DEVICE_TYPE = "fan"`
- Device 3: `DEVICE_ID = "esp8266_kitchen_ac"`, `DEVICE_TYPE = "air-conditioner"`

## File Structure
```
esp8266/
├── main/
│   ├── main.ino                # Main firmware file with uptime & RSSI tracking
│   ├── config.h                # Your configuration (create from example)
│   ├── config.example.h        # Example configuration template
│   └── device_handlers.h       # Device-specific control logic
├── README.md                   # Comprehensive firmware documentation
├── INSTALLATION.md             # This step-by-step installation guide
└── .gitignore                  # Git ignore patterns
```

**Key Files:**
- **`main/main.ino`**: Complete ESP8266 firmware with WiFi, Firebase, uptime tracking, and RSSI monitoring
- **`main/config.h`**: Your personal configuration (WiFi credentials, Firebase settings, device info)
- **`main/config.example.h`**: Template file - copy this to create your `config.h`
- **`main/device_handlers.h`**: Hardware control logic for different device types
- **`README.md`**: Technical documentation and API reference
- **`INSTALLATION.md`**: Getting started guide (this file)

## Support

If you encounter issues:
1. Check serial monitor output for error messages
2. Verify all connections match the circuit diagram
3. Ensure Firebase project settings are correct
4. Test with minimal configuration first

For additional help, check the main project documentation in the `web/` folder.
