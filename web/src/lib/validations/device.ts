import { z } from 'zod';
import { DeviceType } from '@/types/device';

// Device type validation
const deviceTypeSchema = z.enum([
  'tv',
  'air-conditioner',
  'sound-system',
  'smart-light',
  'fan',
  'projector',
  'speaker',
  'router',
  'camera',
  'thermostat',
]);

// Signal strength validation
const signalStrengthSchema = z.enum(['excellent', 'good', 'fair', 'poor']);

// Base device validation schema
export const deviceSchema = z.object({
  name: z
    .string()
    .min(1, 'Device name is required')
    .min(2, 'Device name must be at least 2 characters')
    .max(50, 'Device name must be less than 50 characters')
    .regex(
      /^[a-zA-Z0-9\s\-_]+$/,
      'Device name can only contain letters, numbers, spaces, hyphens, and underscores'
    ),

  type: deviceTypeSchema,

  brand: z
    .string()
    .min(1, 'Brand is required')
    .min(2, 'Brand must be at least 2 characters')
    .max(30, 'Brand must be less than 30 characters'),

  model: z
    .string()
    .min(1, 'Model is required')
    .min(2, 'Model must be at least 2 characters')
    .max(50, 'Model must be less than 50 characters'),

  description: z
    .string()
    .min(1, 'Description is required')
    .min(10, 'Description must be at least 10 characters')
    .max(200, 'Description must be less than 200 characters'),

  features: z
    .array(z.string().min(1, 'Feature cannot be empty'))
    .min(1, 'At least one feature is required')
    .max(10, 'Maximum 10 features allowed'),

  isConnected: z.boolean().optional(),

  signal: signalStrengthSchema.optional(),

  batteryLevel: z
    .number()
    .min(0, 'Battery level must be between 0 and 100')
    .max(100, 'Battery level must be between 0 and 100')
    .optional(),
});

// Schema for adding new devices
export const addDeviceSchema = deviceSchema;

// Schema for updating existing devices (all fields optional except validation rules)
export const updateDeviceSchema = deviceSchema
  .partial()
  .refine(data => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

// Schema for device connection update
export const deviceConnectionSchema = z.object({
  isConnected: z.boolean(),
  signal: signalStrengthSchema.optional(),
});

// Schema for device battery update
export const deviceBatterySchema = z.object({
  batteryLevel: z
    .number()
    .min(0, 'Battery level must be between 0 and 100')
    .max(100, 'Battery level must be between 0 and 100'),
});

// Feature input schema for dynamic feature addition
export const featureSchema = z.object({
  feature: z
    .string()
    .min(1, 'Feature cannot be empty')
    .max(30, 'Feature must be less than 30 characters')
    .regex(
      /^[a-zA-Z0-9\s\-_]+$/,
      'Feature can only contain letters, numbers, spaces, hyphens, and underscores'
    ),
});

// Type exports for TypeScript
export type DeviceFormData = z.infer<typeof deviceSchema>;
export type AddDeviceFormData = z.infer<typeof addDeviceSchema>;
export type UpdateDeviceFormData = z.infer<typeof updateDeviceSchema>;
export type DeviceConnectionFormData = z.infer<typeof deviceConnectionSchema>;
export type DeviceBatteryFormData = z.infer<typeof deviceBatterySchema>;
export type FeatureFormData = z.infer<typeof featureSchema>;

// Device type options for forms
export const deviceTypeOptions: { value: DeviceType; label: string }[] = [
  { value: 'tv', label: 'Television' },
  { value: 'air-conditioner', label: 'Air Conditioner' },
  { value: 'sound-system', label: 'Sound System' },
  { value: 'smart-light', label: 'Smart Light' },
  { value: 'fan', label: 'Fan' },
  { value: 'projector', label: 'Projector' },
  { value: 'speaker', label: 'Speaker' },
  { value: 'router', label: 'Router' },
  { value: 'camera', label: 'Camera' },
  { value: 'thermostat', label: 'Thermostat' },
];
