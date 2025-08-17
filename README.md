# Remote Control System

A comprehensive IoT remote control system combining ESP8266 microcontrollers with a modern web application for seamless smart device management.

## Project Overview

This project enables you to control various smart devices (TVs, air conditioners, smart lights, fans) through a web interface while using ESP8266 microcontrollers as the hardware bridge. The system provides real-time device control, state synchronization, and a beautiful modern UI.

## System Architecture

- **Web Application**: Next.js 15 with TypeScript, Firebase integration, and shadcn/ui components
- **Hardware Layer**: ESP8266 microcontrollers with WiFi connectivity and Firebase Realtime Database
- **Communication**: Real-time bidirectional communication via Firebase Realtime Database
- **Authentication**: Firebase Authentication with email/password and Google OAuth

## Key Features

### Web Application
- 🌐 Modern responsive web interface built with Next.js 15 and Tailwind CSS
- 🔐 Secure Firebase authentication (email/password + Google OAuth)
- 📱 Mobile-first responsive design optimized for all screen sizes
- ⚡ Real-time device control and status updates
- 🎮 Device-specific control interfaces (TV, AC, Smart Lights, Fans)
- 📊 Electronic display showing real-time device states
- 📡 Live WiFi signal strength monitoring with visual indicators
- ⏱️ Device uptime tracking and boot time monitoring
- 💓 Real-time connection status for device connectivity
- 🔍 Advanced search and filtering capabilities
- 🎨 Beautiful UI with shadcn/ui components and smooth animations

### ESP8266 Hardware
- 📡 WiFi connectivity with auto-reconnect functionality
- 🔥 Firebase Realtime Database integration for cloud synchronization
- 🎛️ Support for multiple device types with customizable controls
- 🔊 Audio feedback via buzzer for user interactions
- 💡 LED status indicators for power and connection states
- 🔌 Hardware control for relays, PWM outputs, and sensors
- 📡 Automatic device registration and connection monitoring
- 📶 Real-time RSSI signal strength reporting
- ⏰ NTP time synchronization for accurate timestamping
- 🚀 Boot time tracking and uptime monitoring
- 🛠️ Serial debug interface for troubleshooting

### Supported Device Types
1. **Smart TV** - Volume, brightness, mute controls
2. **Air Conditioner** - Temperature, fan speed, multiple modes (Cool/Heat/Dry/Fan/Auto), swing control, turbo mode
3. **Smart Lights** - Brightness control, color selection, RGB modes
4. **Fans** - Variable speed control with preset options

## Technology Stack

### Frontend
- **Framework**: Next.js 15.4.6 with App Router
- **Language**: TypeScript with strict type checking
- **Styling**: Tailwind CSS v4 with custom design system
- **UI Components**: shadcn/ui (New York style)
- **Icons**: Lucide React
- **Forms**: React Hook Form with Zod validation
- **Notifications**: Sonner for toast messages
- **Date Handling**: date-fns for consistent formatting
- **Signal Analysis**: Custom RSSI utilities for WiFi signal strength
- **Time Management**: Comprehensive uptime and connection tracking

### Backend & Database
- **Database**: Firebase Realtime Database for real-time synchronization
- **Authentication**: Firebase Authentication
- **Hosting**: Vercel-ready deployment configuration

### Hardware
- **Microcontroller**: ESP8266 (NodeMCU, Wemos D1 Mini compatible)
- **Libraries**: ESP8266WiFi, FirebaseESP8266, ArduinoJson
- **Components**: LEDs, relays, buzzer, resistors
- **Communication**: WiFi + Firebase Realtime Database

## Project Structure

```
remote-control/
├── web/                    # Next.js web application
│   ├── src/
│   │   ├── app/           # Next.js App Router pages
│   │   ├── components/    # React components (UI, auth, devices)
│   │   ├── lib/           # Utilities (date, RSSI, Firebase config)
│   │   ├── services/      # Firebase service layer
│   │   └── types/         # TypeScript type definitions
│   ├── public/            # Static assets
│   └── package.json       # Web dependencies
├── esp8266/               # ESP8266 firmware
│   ├── main/
│   │   ├── main.ino      # Main Arduino sketch with uptime & RSSI
│   │   ├── config.h      # WiFi and Firebase configuration
│   │   └── device_handlers.h  # Device-specific control logic
│   ├── INSTALLATION.md   # Hardware setup and wiring guide
│   └── README.md         # Comprehensive firmware documentation
└── README.md             # This file
```

## Quick Start

### 1. Web Application Setup
```bash
cd web
npm install
cp env.example .env.local
# Configure your Firebase credentials in .env.local
npm run dev
```

### 2. ESP8266 Hardware Setup
1. Install Arduino IDE with ESP8266 board package
2. Install required libraries: FirebaseESP8266, ArduinoJson
3. Configure `esp8266/main/config.h` with your WiFi and Firebase credentials
4. Upload `esp8266/main/main.ino` to your ESP8266 device

### 3. Firebase Configuration
1. Create a Firebase project
2. Enable Authentication and Realtime Database
3. Configure authentication providers (Email/Password, Google)
4. Update security rules for database access

## Recent Updates

- ✨ **Signal Strength Monitoring**: Real-time RSSI values with visual indicators
- ⏱️ **Device Uptime Tracking**: Monitor how long devices have been running
- 💓 **Enhanced Connection System**: Improved connectivity monitoring
- 🚀 **Boot Time Logging**: Track device restart events
- 🎨 **UI Improvements**: Consistent signal displays across device cards and control pages
- 🛠️ **Code Organization**: Dedicated RSSI utilities and improved date handling

## Use Cases

- **Smart Home Control**: Central control hub for all smart devices
- **IoT Development**: Rapid prototyping platform for connected devices
- **Educational Projects**: Learn IoT, web development, and real-time systems
- **Remote Monitoring**: Monitor and control devices from anywhere with uptime tracking
- **Home Automation**: Build custom automation rules and scenes
- **Network Analysis**: Monitor WiFi signal strength and device connectivity

## Documentation

- [Web Application Features](web/FEATURES.md) - Detailed feature documentation
- [Firebase Setup Guide](web/FIREBASE_SETUP.md) - Step-by-step Firebase configuration
- [ESP8266 Installation](esp8266/INSTALLATION.md) - Hardware setup and wiring guide
- [ESP8266 README](esp8266/README.md) - Comprehensive firmware documentation

## Contributing

This project follows the principle of simplicity and maintains the existing code style. When contributing:

- Read the existing code and research best practices
- Follow the established patterns and logic
- Do not change existing features unless authorized
- Find and implement the simplest solution

## License

This project is open source and available under the MIT License.
