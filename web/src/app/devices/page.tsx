'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DeviceCard } from '@/components/devices/DeviceCard';
import { AddDeviceDialog } from '@/components/devices/AddDeviceDialog';
import { useAuth } from '@/contexts/AuthContext';
import { deviceService } from '@/services/deviceService';
import { deviceCategories } from '@/data/devices';
import { Device, DeviceType } from '@/types/device';
import {
  Search,
  Filter,
  Grid3X3,
  List,
  Wifi,
  WifiOff,
  ArrowLeft,
  Plus,
  Loader2,
  X,
} from 'lucide-react';
import Link from 'next/link';

type ViewMode = 'grid' | 'list';
type FilterMode = 'all' | 'connected' | 'offline';

export default function DevicesPage() {
  const { user } = useAuth();
  const [devices, setDevices] = useState<Device[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DeviceType | 'all'>(
    'all'
  );
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [isLoading, setIsLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [error, setError] = useState('');

  // Real-time device subscription
  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError('');

    // Initialize sample devices for new users
    deviceService.initializeSampleDevices(user.uid).catch(console.error);

    // Subscribe to real-time updates
    const unsubscribe = deviceService.subscribeToUserDevices(
      user.uid,
      userDevices => {
        setDevices(userDevices);
        setIsLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  // Filter devices based on search, category, and connection status
  const filteredDevices = useMemo(() => {
    return devices.filter(device => {
      const matchesSearch =
        device.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        device.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        device.model.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === 'all' || device.type === selectedCategory;

      const matchesFilter =
        filterMode === 'all' ||
        (filterMode === 'connected' && device.isConnected) ||
        (filterMode === 'offline' && !device.isConnected);

      return matchesSearch && matchesCategory && matchesFilter;
    });
  }, [devices, searchQuery, selectedCategory, filterMode]);

  const connectedCount = devices.filter(d => d.isConnected).length;
  const totalCount = devices.length;

  const handleDeviceAdded = () => {
    // Device list will be updated automatically via real-time subscription
    setIsAddDialogOpen(false);
  };

  const handleEditDevice = (device: Device) => {
    setEditingDevice(device);
  };

  const handleDeviceEdited = () => {
    // Device list will be updated automatically via real-time subscription
    setEditingDevice(null);
  };

  const handleDeleteDevice = async (deviceId: string) => {
    if (!user) return;

    try {
      await deviceService.deleteDevice(user.uid, deviceId);
    } catch (error) {
      console.error('Error deleting device:', error);
      setError('Failed to delete device');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Please sign in to access device management.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          {/* Top row with back button and Add Device button */}
          <div className="flex items-center justify-between mb-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Back</span>
              </Button>
            </Link>
            <Button
              onClick={() => setIsAddDialogOpen(true)}
              size="sm"
              className="sm:hidden"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Title and description */}
          <div className="mb-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Device Management
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
              Manage your smart devices in real-time
            </p>
          </div>

          {/* Status and Actions row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <Badge
              variant="outline"
              className="flex items-center space-x-1 w-fit"
            >
              <Wifi className="h-3 w-3" />
              <span className="text-xs sm:text-sm">
                {connectedCount}/{totalCount} Connected
              </span>
            </Badge>
            <Button
              onClick={() => setIsAddDialogOpen(true)}
              className="hidden sm:flex"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Device
            </Button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <Card className="mb-6 border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20">
            <CardContent className="pt-4">
              <div className="flex items-center space-x-2">
                <div className="text-red-600 dark:text-red-400 text-sm">
                  {error}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setError('')}
                  className="text-red-600 hover:text-red-700"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Loading State */}
        {isLoading && (
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center justify-center space-x-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Loading your devices...</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Controls */}
        <Card className="mb-6">
          <CardContent className="pt-4 sm:pt-6">
            <div className="space-y-4">
              {/* Search Bar - Full width on all screens */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search devices..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Filters and View Toggle */}
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Category Filter */}
                <div className="flex-1 min-w-0">
                  <Select
                    value={selectedCategory}
                    onValueChange={value =>
                      setSelectedCategory(value as DeviceType | 'all')
                    }
                  >
                    <SelectTrigger className="w-full">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {deviceCategories.map(category => (
                        <SelectItem key={category.type} value={category.type}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Connection Filter */}
                <div className="flex-1 min-w-0">
                  <Select
                    value={filterMode}
                    onValueChange={value => setFilterMode(value as FilterMode)}
                  >
                    <SelectTrigger className="w-full">
                      <Filter className="h-4 w-4 mr-2" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Devices</SelectItem>
                      <SelectItem value="connected">
                        <div className="flex items-center space-x-2">
                          <Wifi className="h-4 w-4" />
                          <span>Connected</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="offline">
                        <div className="flex items-center space-x-2">
                          <WifiOff className="h-4 w-4" />
                          <span>Offline</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* View Mode Toggle */}
                <div className="flex border rounded-md w-fit sm:w-auto">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className="rounded-r-none px-3"
                    title="Grid view"
                  >
                    <Grid3X3 className="h-4 w-4" />
                    <span className="ml-2 hidden sm:inline">Grid</span>
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className="rounded-l-none px-3"
                    title="List view"
                  >
                    <List className="h-4 w-4" />
                    <span className="ml-2 hidden sm:inline">List</span>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Info */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <p className="text-sm text-muted-foreground">
            <span className="hidden sm:inline">Showing </span>
            {filteredDevices.length} of {totalCount} devices
          </p>
        </div>

        {/* Device Grid */}
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6'
              : 'space-y-3 sm:space-y-4'
          }
        >
          {filteredDevices.length > 0 ? (
            filteredDevices.map(device => (
              <DeviceCard
                key={device.id}
                device={device}
                onDelete={() => handleDeleteDevice(device.id)}
                onEdit={() => handleEditDevice(device)}
              />
            ))
          ) : (
            <div className="col-span-full">
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-muted-foreground">
                    No devices found matching your criteria.
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>

        {/* Add Device Dialog */}
        <AddDeviceDialog
          open={isAddDialogOpen}
          onOpenChange={setIsAddDialogOpen}
          onDeviceAdded={handleDeviceAdded}
        />

        {/* Edit Device Dialog */}
        {editingDevice && (
          <AddDeviceDialog
            open={!!editingDevice}
            onOpenChange={open => !open && setEditingDevice(null)}
            onDeviceAdded={handleDeviceEdited}
            editingDevice={editingDevice}
          />
        )}
      </div>
    </div>
  );
}
