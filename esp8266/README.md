# ESP8266 Remote Control Device

This ESP8266 firmware allows your microcontroller to act as a smart device that can be controlled through the web application using Firebase Realtime Database.

## Features

- ✅ WiFi connectivity with auto-reconnect
- ✅ Firebase Realtime Database integration
- ✅ Real-time state synchronization with web app
- ✅ Support for multiple device types (TV, AC, Smart Light, Fan)
- ✅ Hardware control (relays, PWM, LEDs)
- ✅ Audio feedback with buzzer
- ✅ Serial debug interface
- ✅ Automatic device registration
- ✅ Connection monitoring

## Supported Device Types

1. **Smart Light** - Brightness control, color modes
2. **Fan** - Variable speed control (5 levels)
3. **Air Conditioner** - Temperature, mode, fan speed, swing control
4. **TV** - Volume, brightness, mute control

## Hardware Requirements

### Components
- ESP8266 development board (NodeMCU, Wemos D1 Mini, etc.)
- LEDs (2x) for status indication
- Relay module for power control
- Buzzer for audio feedback
- Resistors (220Ω for LEDs)
- Breadboard and jumper wires

### Pin Connections

| Component | ESP8266 Pin | NodeMCU Pin | Description |
|-----------|-------------|-------------|-------------|
| Power LED | GPIO2 | D4 | Built-in LED (power status) |
| Status LED | GPIO16 | D0 | External LED (connection status) |
| Relay | GPIO5 | D1 | Main power control |
| PWM Output | GPIO4 | D2 | Brightness/speed control |
| Buzzer | GPIO14 | D5 | Audio feedback |

### Circuit Diagram

```
ESP8266 (NodeMCU)
    ┌─────────────────┐
    │                 │
    │  D0 (GPIO16) ├─────┬─ 220Ω ─ LED ─ GND (Status LED)
    │  D1 (GPIO5)  ├─────┼─ Relay Module IN
    │  D2 (GPIO4)  ├─────┼─ PWM Output (for brightness/speed)
    │  D4 (GPIO2)  │     │   (Built-in LED)
    │  D5 (GPIO14) ├─────┼─ Buzzer (+)
    │              │     │
    │  3V3         ├─────┼─ Relay VCC, Buzzer VCC
    │  GND         ├─────┴─ Common Ground
    │              │
    │  VIN         ├───── 5V Power Supply
    └─────────────────┘

Relay Module:
    ┌─────────────┐
    │  VCC  GND  IN │
    │   │    │   │  │
    │  COM   NO  NC │
    └─────────────┘
         │   │   │
         └───┼───┴── Load (Light, Fan, etc.)
             └────── Load Power Supply
```

## Software Setup

### 1. Install Required Libraries

Install these libraries through Arduino IDE Library Manager:

```
- ESP8266WiFi (built-in with ESP8266 board package)
- FirebaseESP8266 by Mobizt
- ArduinoJson by Benoit Blanchon
```

### 2. Configure Credentials

1. Open `config.h`
2. Update WiFi credentials:
   ```cpp
   #define WIFI_SSID "YourWiFiName"
   #define WIFI_PASSWORD "YourWiFiPassword"
   ```

3. Configure Firebase (get from Firebase Console):
   ```cpp
   #define FIREBASE_DATABASE_URL "https://your-project-default-rtdb.firebaseio.com/"
   #define FIREBASE_API_KEY "your-firebase-api-key"
   ```

4. Set user ID (from Firebase Authentication):
   ```cpp
   #define DEFAULT_USER_ID "your-user-id"
   ```

5. Choose device type:
   ```cpp
   #define DEVICE_TYPE "smart-light"  // or "tv", "air-conditioner", "fan"
   ```

### 3. Upload Firmware

1. Connect ESP8266 to computer via USB
2. Select correct board and port in Arduino IDE
3. Upload `main.ino`

## Usage

### Serial Commands

Connect to serial monitor (115200 baud) for debugging:

- `status` - Show device status
- `restart` - Restart the device
- `power on/off` - Manually control power
- `bright 0-100` - Set brightness manually
- `register` - Re-register device with Firebase
- `help` - Show available commands

### Device Operation

1. **Power On**: Device connects to WiFi and Firebase
2. **Registration**: Automatically registers with web app
3. **Control**: Use web app to control device
4. **Feedback**: LEDs show status, buzzer provides audio feedback

### Status Indicators

| LED | State | Meaning |
|-----|-------|---------|
| Status LED | Solid | WiFi connected |
| Status LED | Blinking | Connecting to WiFi |
| Status LED | Off | WiFi disconnected |
| Power LED | On | Device powered on |
| Power LED | Off | Device powered off |

## Troubleshooting

### WiFi Connection Issues
- Check SSID and password in `config.h`
- Ensure ESP8266 is within WiFi range
- Check serial monitor for error messages

### Firebase Connection Issues
- Verify Firebase URL and API key
- Check Firebase Realtime Database rules
- Ensure internet connectivity

### Device Not Appearing in Web App
- Check user ID configuration
- Verify Firebase connection
- Use `register` command to re-register

### Hardware Not Responding
- Check wiring connections
- Verify pin assignments in code
- Test components individually

## Firebase Database Structure

The device creates this structure in Firebase:

```json
{
  "users": {
    "your-user-id": {
      "devices": {
        "esp8266_deviceid": {
          "name": "ESP8266 Smart Device",
          "type": "smart-light",
          "brand": "ESP8266",
          "model": "DIY Device",
          "isConnected": true,
          "signal": "excellent"
        }
      },
      "deviceStates": {
        "esp8266_deviceid": {
          "isPoweredOn": true,
          "brightness": 75,
          "volume": 50,
          "fanSpeed": 3,
          "temperature": 22
        }
      }
    }
  }
}
```

## Customization

### Adding New Device Types
1. Modify `handleStateUpdate()` function
2. Update `updateHardware()` for new controls
3. Add device type to `registerDevice()`

### Custom Pin Assignments
Update pin definitions in `config.h` or `main.ino`

### Additional Features
- Add sensors (temperature, humidity, light)
- Implement scheduling/timers
- Add more complex device logic

## License

This project is open source. Feel free to modify and distribute.

## Support

For issues and questions:
1. Check serial monitor output
2. Verify all connections
3. Review Firebase configuration
4. Check web application logs
