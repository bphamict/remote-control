#include <IRremote.h>

#define IR_RECEIVE_PIN 14

struct SharpACData {
  const char* power;
  const char* mode;
  const char* specialMode;
  float temp;
  const char* fan;
  const char* swing;
  bool checksum;
};

struct PowerMap {
  uint8_t f1_b1;
  const char* state;
};

PowerMap powerTable[] = {
  { 0x11, "On" },
  { 0x21, "Off" },
  { 0x31, "Run" },
  { 0x61, "Run" },
  { 0x71, "Run" },
};

struct ModeMap {
  uint8_t f1_b0;
  const char* mode;
};

ModeMap modeTable[] = {
  { 0x44, "Fan" },
  { 0x34, "Fan" },
  { 0x54, "Fan" },
  { 0x74, "Fan" },
  { 0xA4, "Fan" },
  { 0x40, "Auto" },
  { 0x30, "Auto" },
  { 0x50, "Auto" },
  { 0x70, "Auto" },
  { 0x20, "Auto" },
  { 0xA0, "Auto" },
  { 0x42, "Cool" },
  { 0x32, "Cool" },
  { 0x52, "Cool" },
  { 0x72, "Cool" },
  { 0x22, "Cool" },
  { 0xA2, "Cool" },
  { 0x23, "Dry" },
};

struct SpecialModeMap {
  uint8_t f1_b0;
  uint8_t f1_b2;
  uint8_t f2_b0;
  uint8_t f2_b1;
  uint8_t f2_b2;
  const char* mode;
};

SpecialModeMap specialTable[] = {
  { 0x00, 0x61, 0x51, 0xE0, 0x01, "Jet" },
  { 0x00, 0x61, 0x61, 0xE0, 0x20, "Baby" },
  { 0x00, 0x61, 0x51, 0xE0, 0x10, "Sleep" },
  { 0x10, 0x61, 0xD1, 0xE8, 0x00, "Eco1" },
  { 0x10, 0x61, 0x41, 0xF0, 0x00, "Eco2" },
  { 0x00, 0x71, 0x51, 0xE0, 0x01, "Off" },
  { 0x00, 0x71, 0x61, 0xE0, 0x20, "Off" },
  { 0x00, 0x71, 0x51, 0xE0, 0x10, "Off" },
  { 0x10, 0x71, 0x41, 0xE0, 0x00, "Off" },
};

struct TempMap {
  uint8_t f1_b2;
  float temp;
};

TempMap tempTable[] = {
  { 0xA0, -2.0 },
  { 0xA1, -1.5 },
  { 0x90, -1.0 },
  { 0x91, -0.5 },
  { 0x00, 0.0 },
  { 0x11, 0.5 },
  { 0x10, 1.0 },
  { 0x21, 1.5 },
  { 0x20, 2.0 },
  { 0x4C, 14.0 },
  { 0x6C, 14.5 },
  { 0x4D, 15.0 },
  { 0x6D, 15.5 },
  { 0xC1, 16.0 },
  { 0x71, 16.5 },
  { 0xC2, 17.0 },
  { 0x72, 17.5 },
  { 0xC3, 18.0 },
  { 0x73, 18.5 },
  { 0xC4, 19.0 },
  { 0x74, 19.5 },
  { 0xC5, 20.0 },
  { 0x75, 20.5 },
  { 0xC6, 21.0 },
  { 0x76, 21.5 },
  { 0xC7, 22.0 },
  { 0x77, 22.5 },
  { 0xC8, 23.0 },
  { 0x78, 23.5 },
  { 0xC9, 24.0 },
  { 0x79, 24.5 },
  { 0xCA, 25.0 },
  { 0x7A, 25.5 },
  { 0xCB, 26.0 },
  { 0x7B, 26.5 },
  { 0xCC, 27.0 },
  { 0x7C, 27.5 },
  { 0xCD, 28.0 },
  { 0x7D, 28.5 },
  { 0xCE, 29.0 },
  { 0x7E, 29.5 },
  { 0xCF, 30.0 },
};

struct FanMap {
  uint8_t f1_b0;
  const char* fan;
};

FanMap fanTable[] = {
  { 0x44, "Fan1" },
  { 0x34, "Fan2" },
  { 0x54, "Fan3" },
  { 0x74, "Fan4" },
  { 0xA4, "FanNatural" },
  { 0x40, "Auto1" },
  { 0x30, "Auto1" },
  { 0x50, "Auto1" },
  { 0x70, "Auto1" },
  { 0x20, "AutoAuto" },
  { 0xA0, "AutoNatural" },
  { 0x42, "Cool1" },
  { 0x32, "Cool2" },
  { 0x52, "Cool3" },
  { 0x72, "Cool4" },
  { 0x22, "CoolAuto" },
  { 0xA2, "CoolNatural" },

};

struct SwingMap {
  uint8_t f2_b4;
  const char* swing;
};

SwingMap swingTable[] = {
  { 0x08, "Auto" },
  { 0x09, "1" },
  { 0x0A, "2" },
  { 0x0B, "3" },
  { 0x0C, "4" },
  { 0x0D, "5" },
  { 0x0F, "Swing" },
};

uint8_t getByte(uint64_t value, uint8_t byteIndex, uint8_t totalBytes) {
  return (value >> (8 * (totalBytes - 1 - byteIndex))) & 0xFF;
}

const char* decodePower(uint64_t frame1, uint64_t frame2) {
  uint8_t f1_b1 = getByte(frame1, 1, 7);

  Serial.print("decodePower: ");
  Serial.print("f1_b1: 0x");
  Serial.println((unsigned long long)f1_b1, HEX);

  for (int i = 0; i < sizeof(powerTable) / sizeof(powerTable[0]); i++) {
    if (powerTable[i].f1_b1 == f1_b1) {
      return powerTable[i].state;
    }
  }

  return "UNKNOWN";
}

const char* decodeMode(uint64_t frame1, uint64_t frame2) {
  uint8_t f1_b0 = getByte(frame1, 0, 7);

  Serial.print("decodeMode: ");
  Serial.print("f1_b0: 0x");
  Serial.println((unsigned long long)f1_b0, HEX);

  for (int i = 0; i < sizeof(modeTable) / sizeof(modeTable[0]); i++) {
    if (modeTable[i].f1_b0 == f1_b0) {
      return modeTable[i].mode;
    }
  }

  return "UNKNOWN";
}

const char* decodeSpecialMode(uint64_t frame1, uint64_t frame2) {
  uint8_t f1_b0 = getByte(frame1, 0, 8);
  uint8_t f1_b2 = getByte(frame1, 2, 8);
  uint8_t f2_b1 = getByte(frame2, 1, 5);
  uint8_t f2_b2 = getByte(frame2, 2, 5);

  Serial.print("decodeSpecialMode: ");
  Serial.print("f1_b0: 0x");
  Serial.print((unsigned long long)f1_b0, HEX);
  Serial.print(" | f1_b2: 0x");
  Serial.print((unsigned long long)f1_b2, HEX);
  Serial.print(" | f2_b1: 0x");
  Serial.print((unsigned long long)f2_b1, HEX);
  Serial.print(" | f2_b2: 0x");
  Serial.println((unsigned long long)f2_b2, HEX);

  for (int i = 0; i < sizeof(specialTable) / sizeof(specialTable[0]); i++) {
    if (specialTable[i].f1_b0 == f1_b0 && specialTable[i].f1_b2 == f1_b2 && specialTable[i].f2_b1 == f2_b1 && specialTable[i].f2_b2 == f2_b2) {
      return specialTable[i].mode;
    }
  }

  return "UNKNOWN";
}

float decodeTemp(uint64_t frame1, uint64_t frame2) {
  uint8_t f1_b2 = getByte(frame1, 2, 7);

  Serial.print("decodeTemp: ");
  Serial.print("f1_b2: 0x");
  Serial.println((unsigned long long)f1_b2, HEX);

  for (int i = 0; i < sizeof(tempTable) / sizeof(tempTable[0]); i++) {
    if (tempTable[i].f1_b2 == f1_b2) {
      return tempTable[i].temp;
    }
  }

  return -1;
}

const char* decodeFan(uint64_t frame1, uint64_t frame2) {
  uint8_t f1_b0 = getByte(frame1, 0, 7);

  Serial.print("decodeFan: ");
  Serial.print("f1_b0: 0x");
  Serial.println((unsigned long long)f1_b0, HEX);

  for (int i = 0; i < sizeof(fanTable) / sizeof(fanTable[0]); i++) {
    if (fanTable[i].f1_b0 == f1_b0) {
      return fanTable[i].fan;
    }
  }

  return "UNKNOWN";
}

const char* decodeSwing(uint64_t frame1, uint64_t frame2) {
  uint8_t f2_b4 = getByte(frame2, 4, 5);

  Serial.print("decodeSwing: ");
  Serial.print("f2_b4: 0x");
  Serial.println((unsigned long long)f2_b4, HEX);

  for (int i = 0; i < sizeof(swingTable) / sizeof(swingTable[0]); i++) {
    if (swingTable[i].f2_b4 == f2_b4) {
      return swingTable[i].swing;
    }
  }

  return "UNKNOWN";
}

void setup() {
  Serial.begin(115200);
  IrReceiver.begin(IR_RECEIVE_PIN, ENABLE_LED_FEEDBACK);
  Serial.println("Sharp AC IR Decoder ready...");
}

void loop() {
  if (IrReceiver.decode()) {
    static uint64_t frame1 = 0;
    static uint64_t frame2 = 0;
    uint_fast8_t tNumberOfArrayData = ((IrReceiver.decodedIRData.numberOfBits - 1) / 64) + 1;

    if (tNumberOfArrayData > 1) {
      frame1 = IrReceiver.decodedIRData.decodedRawDataArray[0];
      frame2 = IrReceiver.decodedIRData.decodedRawDataArray[1];
      // for (uint_fast8_t i = 0; i < tNumberOfArrayData; ++i) {
      //   Serial.println(IrReceiver.decodedIRData.decodedRawDataArray[i], HEX);
      // }
    }

    // IrReceiver.printIRSendUsage(&Serial);

    Serial.print("FRAME1: 0x");
    Serial.println((unsigned long long)frame1, HEX);

    Serial.print("FRAME2: 0x");
    Serial.println((unsigned long long)frame2, HEX);

    SharpACData d = {};

    d.power = decodePower(frame1, frame2);
    d.mode = decodeMode(frame1, frame2);
    d.specialMode = decodeSpecialMode(frame1, frame2);
    d.temp = decodeTemp(frame1, frame2);
    d.fan = decodeFan(frame1, frame2);
    d.swing = decodeSwing(frame1, frame2);

    Serial.println("\n===== Sharp AC Decode Result =====");

    Serial.print("Power: ");
    Serial.println(d.power);

    Serial.print("Mode: ");
    Serial.println(d.mode);

    Serial.print("Special Mode: ");
    Serial.println(d.specialMode);

    Serial.print("Temp: ");
    Serial.print(d.temp);
    Serial.println("°C");

    Serial.print("Fan: ");
    Serial.println(d.fan);

    Serial.print("Swing: ");
    Serial.println(d.swing);

    Serial.print("Checksum: ");
    Serial.println(d.checksum ? "OK" : "FAIL");

    Serial.println("==================================\n");

    IrReceiver.resume();
  }
}
