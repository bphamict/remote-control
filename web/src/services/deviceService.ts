import {
  ref,
  push,
  set,
  update,
  remove,
  onValue,
  off,
  get,
  serverTimestamp,
  DatabaseReference,
} from 'firebase/database';
import { database } from '@/lib/firebase';
import { Device, DeviceType } from '@/types/device';
import { parseFirebaseTimestamp } from '@/lib/date-utils';

export interface DeviceInput {
  name: string;
  type: DeviceType;
  brand: string;
  model: string;
  description: string;
  features: string[];
  isConnected?: boolean;
  lastConnected?: Date;
  bootTime?: Date;
  batteryLevel?: number;
  signal?: number;
}

export interface DeviceInDatabase
  extends Omit<Device, 'id' | 'bootTime' | 'lastConnected'> {
  userId: string;
  createdAt: object | null;
  updatedAt: object | null;
  bootTime?: object | null;
  lastConnected?: object | null;
}

export class DeviceService {
  private getUserDevicesRef(userId: string): DatabaseReference {
    return ref(database, `users/${userId}/devices`);
  }

  private getDeviceRef(userId: string, deviceId: string): DatabaseReference {
    return ref(database, `users/${userId}/devices/${deviceId}`);
  }

  // Add a new device
  async addDevice(userId: string, deviceData: DeviceInput): Promise<string> {
    const devicesRef = this.getUserDevicesRef(userId);
    const newDeviceRef = push(devicesRef);

    // Filter out undefined values to prevent Firebase errors
    const filteredDeviceData = Object.fromEntries(
      Object.entries(deviceData).filter(([, value]) => value !== undefined)
    ) as DeviceInput;

    const deviceToSave: DeviceInDatabase = {
      ...filteredDeviceData,
      userId,
      isConnected: filteredDeviceData.isConnected ?? false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await set(newDeviceRef, deviceToSave);
    return newDeviceRef.key!;
  }

  // Update an existing device
  async updateDevice(
    userId: string,
    deviceId: string,
    updates: Partial<DeviceInput>
  ): Promise<void> {
    const deviceRef = this.getDeviceRef(userId, deviceId);

    // Filter out undefined values to prevent Firebase errors
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([, value]) => value !== undefined)
    );

    const updateData: Record<string, unknown> = {
      ...filteredUpdates,
      updatedAt: serverTimestamp(),
    };

    await update(deviceRef, updateData);
  }

  // Delete a device
  async deleteDevice(userId: string, deviceId: string): Promise<void> {
    const deviceRef = this.getDeviceRef(userId, deviceId);
    await remove(deviceRef);
  }

  // Get all devices for a user (one-time read)
  async getUserDevices(userId: string): Promise<Device[]> {
    const devicesRef = this.getUserDevicesRef(userId);
    const snapshot = await get(devicesRef);

    if (!snapshot.exists()) {
      return [];
    }

    const devicesData = snapshot.val() as Record<string, DeviceInDatabase>;
    return Object.entries(devicesData).map(
      ([id, data]: [string, DeviceInDatabase]) => ({
        id,
        ...data,
        bootTime: parseFirebaseTimestamp(data.bootTime) || undefined,
        lastConnected: parseFirebaseTimestamp(data.lastConnected) || undefined,
      })
    );
  }

  // Listen to real-time updates for user's devices
  subscribeToUserDevices(
    userId: string,
    callback: (devices: Device[]) => void
  ): () => void {
    const devicesRef = this.getUserDevicesRef(userId);

    const unsubscribe = onValue(devicesRef, snapshot => {
      if (!snapshot.exists()) {
        callback([]);
        return;
      }

      const devicesData = snapshot.val() as Record<string, DeviceInDatabase>;
      const devices: Device[] = Object.entries(devicesData).map(
        ([id, data]: [string, DeviceInDatabase]) => ({
          id,
          ...data,
          bootTime: parseFirebaseTimestamp(data.bootTime) || undefined,
          lastConnected:
            parseFirebaseTimestamp(data.lastConnected) || undefined,
        })
      );

      callback(devices);
    });

    return () => off(devicesRef, 'value', unsubscribe);
  }

  // Toggle device connection status
  async toggleDeviceConnection(
    userId: string,
    deviceId: string,
    isConnected: boolean
  ): Promise<void> {
    const deviceRef = this.getDeviceRef(userId, deviceId);

    const updateData: Record<string, unknown> = {
      isConnected,
      updatedAt: serverTimestamp(),
    };

    await update(deviceRef, updateData);
  }

  // Update device signal strength
  async updateDeviceSignal(
    userId: string,
    deviceId: string,
    signal: 'excellent' | 'good' | 'fair' | 'poor'
  ): Promise<void> {
    const deviceRef = this.getDeviceRef(userId, deviceId);

    await update(deviceRef, {
      signal,
      updatedAt: serverTimestamp(),
    });
  }

  // Update device battery level
  async updateDeviceBattery(
    userId: string,
    deviceId: string,
    batteryLevel: number
  ): Promise<void> {
    const deviceRef = this.getDeviceRef(userId, deviceId);

    await update(deviceRef, {
      batteryLevel,
      updatedAt: serverTimestamp(),
    });
  }

  // Update device last connected (last communication timestamp)
  async updateDeviceLastConnected(
    userId: string,
    deviceId: string
  ): Promise<void> {
    const deviceRef = this.getDeviceRef(userId, deviceId);

    await update(deviceRef, {
      lastConnected: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  // Initialize user with sample devices (for new users)
  async initializeSampleDevices(userId: string): Promise<void> {
    const devicesRef = this.getUserDevicesRef(userId);
    const snapshot = await get(devicesRef);

    // Only add sample devices if user has no devices
    if (snapshot.exists()) {
      return;
    }

    const sampleDevices: DeviceInput[] = [
      {
        name: 'Living Room TV',
        type: 'tv',
        brand: 'Samsung',
        model: 'QN85A 65"',
        description: 'Smart 4K QLED TV with voice control',
        features: ['4K', 'HDR', 'Smart TV', 'Voice Control'],
      },
      {
        name: 'Bedroom AC',
        type: 'air-conditioner',
        brand: 'LG',
        model: 'DualCool Inverter',
        description: 'Energy efficient split AC with WiFi',
        features: ['WiFi', 'Energy Star', 'Auto Clean', 'Sleep Mode'],
      },
      {
        name: 'Kitchen Lights',
        type: 'smart-light',
        brand: 'Philips',
        model: 'Hue Color',
        description: 'RGB smart bulbs with app control',
        features: ['RGB Colors', 'Dimming', 'Scheduling', 'Voice Control'],
      },
      {
        name: 'Ceiling Fan',
        type: 'fan',
        brand: 'Hunter',
        model: 'SIMPLEconnect',
        description: 'Smart ceiling fan with LED lighting',
        features: ['Remote Control', 'LED Light', 'Variable Speed', 'Timer'],
      },
    ];

    // Add sample devices
    for (const deviceData of sampleDevices) {
      await this.addDevice(userId, deviceData);
    }
  }

  // Device state management
  private getDeviceStateRef(
    userId: string,
    deviceId: string
  ): DatabaseReference {
    return ref(database, `users/${userId}/deviceStates/${deviceId}`);
  }

  async saveDeviceState(
    userId: string,
    deviceId: string,
    state: Record<string, unknown>
  ): Promise<void> {
    const stateRef = this.getDeviceStateRef(userId, deviceId);
    await set(stateRef, {
      ...state,
      updatedAt: serverTimestamp(),
    });
  }

  async getDeviceState(
    userId: string,
    deviceId: string
  ): Promise<Record<string, unknown> | null> {
    const stateRef = this.getDeviceStateRef(userId, deviceId);
    const snapshot = await get(stateRef);

    if (snapshot.exists()) {
      const data = snapshot.val();
      // Remove metadata fields
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { updatedAt, ...state } = data;
      return state;
    }

    return null;
  }

  subscribeToDeviceState(
    userId: string,
    deviceId: string,
    callback: (state: Record<string, unknown> | null) => void
  ): () => void {
    const stateRef = this.getDeviceStateRef(userId, deviceId);

    const unsubscribe = onValue(stateRef, snapshot => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { updatedAt, ...state } = data;
        callback(state);
      } else {
        callback(null);
      }
    });

    return () => off(stateRef, 'value', unsubscribe);
  }
}

// Export a singleton instance
export const deviceService = new DeviceService();
