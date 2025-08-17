'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

import { Checkbox } from '@/components/ui/checkbox';
import { Plus, X, Loader2 } from 'lucide-react';
import {
  addDeviceSchema,
  deviceTypeOptions,
  type AddDeviceFormData,
} from '@/lib/validations/device';
import { deviceService, type DeviceInput } from '@/services/deviceService';
import { useAuth } from '@/contexts/AuthContext';
import { Device } from '@/types/device';

interface AddDeviceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeviceAdded?: () => void;
  editingDevice?: Device;
}

export const AddDeviceDialog: React.FC<AddDeviceDialogProps> = ({
  open,
  onOpenChange,
  onDeviceAdded,
  editingDevice,
}) => {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const form = useForm<AddDeviceFormData>({
    resolver: zodResolver(addDeviceSchema),
    defaultValues: {
      name: '',
      type: 'tv',
      brand: '',
      model: '',
      description: '',
      features: [''],
      isConnected: false,
      batteryLevel: undefined,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    // @ts-expect-error - Known TypeScript issue with string array in schema
    name: 'features',
  });

  // Reset form when editing device changes
  useEffect(() => {
    if (editingDevice) {
      form.reset({
        name: editingDevice.name,
        type: editingDevice.type,
        brand: editingDevice.brand,
        model: editingDevice.model,
        description: editingDevice.description,
        features:
          editingDevice.features.length > 0 ? editingDevice.features : [''],
        isConnected: editingDevice.isConnected,
        batteryLevel: editingDevice.batteryLevel,
      });
    } else {
      form.reset({
        name: '',
        type: 'tv',
        brand: '',
        model: '',
        description: '',
        features: [''],
        isConnected: false,
        batteryLevel: undefined,
      });
    }
  }, [editingDevice, form]);

  const handleSubmit = async (data: AddDeviceFormData) => {
    if (!user) {
      setSubmitError('You must be logged in to manage devices');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      // Filter out empty features
      const filteredFeatures = data.features.filter(
        feature => feature.trim() !== ''
      );

      // Create device input, filtering out undefined optional values
      const deviceInput: DeviceInput = {
        name: data.name,
        type: data.type,
        brand: data.brand,
        model: data.model,
        description: data.description,
        features: filteredFeatures,
        isConnected: data.isConnected,
        ...(data.batteryLevel !== undefined && {
          batteryLevel: data.batteryLevel,
        }),
      };

      if (editingDevice) {
        // Update existing device
        await deviceService.updateDevice(
          user.uid,
          editingDevice.id,
          deviceInput
        );
        toast.success('Device updated successfully', {
          description: `${deviceInput.name} has been updated`,
          duration: 3000,
        });
      } else {
        // Add new device
        await deviceService.addDevice(user.uid, deviceInput);
        toast.success('Device added successfully', {
          description: `${deviceInput.name} has been added to your devices`,
          duration: 3000,
        });
      }

      // Reset form and close dialog
      form.reset();
      onOpenChange(false);
      onDeviceAdded?.();
    } catch (error) {
      console.error(
        `Error ${editingDevice ? 'updating' : 'adding'} device:`,
        error
      );
      const errorMessage =
        error instanceof Error
          ? error.message
          : `Failed to ${editingDevice ? 'update' : 'add'} device`;
      setSubmitError(errorMessage);
      toast.error(`Failed to ${editingDevice ? 'update' : 'add'} device`, {
        description: errorMessage,
        duration: 4000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const addFeature = () => {
    append('');
  };

  const removeFeature = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  const resetForm = () => {
    form.reset();
    setSubmitError('');
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      resetForm();
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingDevice ? 'Edit Device' : 'Add New Device'}
          </DialogTitle>
          <DialogDescription>
            {editingDevice
              ? 'Update the device details below.'
              : 'Add a new smart device to your collection. Fill in the details below.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            {submitError && (
              <div className="text-sm text-red-500 bg-red-50 dark:bg-red-950/20 p-3 rounded-md border border-red-200 dark:border-red-800">
                {submitError}
              </div>
            )}

            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Device Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Living Room TV" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Device Type</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select device type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {deviceTypeOptions.map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="brand"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Brand</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Samsung, LG, Sony" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="model"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Model</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., QN85A 65 inch" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the device and its main features..."
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Features */}
            <div className="space-y-3">
              <FormLabel>Features</FormLabel>
              <div className="space-y-2">
                {fields.map((field, index) => (
                  <div key={field.id} className="flex items-center space-x-2">
                    <FormField
                      control={form.control}
                      name={`features.${index}`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input
                              placeholder="e.g., 4K, Smart TV, Voice Control"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => removeFeature(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addFeature}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Feature
              </Button>
            </div>

            {/* Connection Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="isConnected"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Currently Connected</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        Is this device currently online?
                      </p>
                    </div>
                  </FormItem>
                )}
              />
            </div>

            {/* Battery Level (optional) */}
            <FormField
              control={form.control}
              name="batteryLevel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Battery Level (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="0-100"
                      {...field}
                      onChange={e =>
                        field.onChange(
                          e.target.value ? Number(e.target.value) : undefined
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {editingDevice ? 'Update Device' : 'Add Device'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
