export interface Device {
  id: string;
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

export type DeviceType =
  | 'tv'
  | 'air-conditioner'
  | 'sound-system'
  | 'smart-light'
  | 'fan'
  | 'projector'
  | 'speaker'
  | 'router'
  | 'camera'
  | 'thermostat';

export interface DeviceCategory {
  type: DeviceType;
  label: string;
  icon: string;
  description: string;
}

export interface DeviceSelectionProps {
  onDeviceSelect: (device: Device) => void;
  selectedDeviceId?: string;
}

export interface DeviceCardProps {
  device: Device;
  onDelete: () => void;
  onEdit: () => void;
}
