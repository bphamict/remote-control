'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  Wifi,
  WifiOff,
  Power,
  Volume2,
  Sun,
  Snowflake,
  Wind,
  Settings,
  Zap,
  Gauge,
  ArrowUpDown,
  ArrowLeftRight,
  MoveVertical,
  Signal,
  Move,
  Pause,
  Fan,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { deviceService } from '@/services/deviceService';
import { Device } from '@/types/device';
import { ElectronicDisplay } from '@/components/devices/controls/ElectronicDisplay';
import { formatUptime, formatLastConnected } from '@/lib/date-utils';
import { formatRSSI, getRSSIColor } from '@/lib/rssi-utils';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function DeviceControlPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const deviceId = params.deviceId as string;

  const [device, setDevice] = useState<Device | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Device control states
  const [isPoweredOn, setIsPoweredOn] = useState(false);
  const [volume, setVolume] = useState([50]);
  const [isMuted, setIsMuted] = useState(false);
  const [brightness, setBrightness] = useState([75]);
  const [temperature, setTemperature] = useState([22]);
  const [fanSpeed, setFanSpeed] = useState([3]);
  const [acMode, setAcMode] = useState('cool');
  const [isTurboMode, setIsTurboMode] = useState(false);
  const [isAutoFan, setIsAutoFan] = useState(false);
  const [swingDirection, setSwingDirection] = useState('off');

  // Debounced save functionality
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const saveDeviceState = useCallback(async () => {
    if (!user || !device) return;

    const state = {
      isPoweredOn,
      volume: volume[0],
      isMuted,
      brightness: brightness[0],
      temperature: temperature[0],
      fanSpeed: fanSpeed[0],
      acMode,
      isTurboMode,
      isAutoFan,
      swingDirection,
    };

    try {
      await deviceService.saveDeviceState(user.uid, device.id, state);
    } catch (error) {
      console.error('Error saving device state:', error);
    }
  }, [
    user,
    device,
    isPoweredOn,
    volume,
    isMuted,
    brightness,
    temperature,
    fanSpeed,
    acMode,
    isTurboMode,
    isAutoFan,
    swingDirection,
  ]);

  const debouncedSave = useCallback(
    (immediate = false) => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }

      if (immediate) {
        saveDeviceState();
      } else {
        debounceTimeoutRef.current = setTimeout(() => {
          saveDeviceState();
        }, 500); // 500ms debounce for sliders
      }
    },
    [saveDeviceState]
  );

  // Handle turbo mode changes
  const handleTurboModeChange = (enabled: boolean) => {
    setIsTurboMode(enabled);
    if (enabled) {
      setIsAutoFan(false); // Disable auto fan when turbo is enabled
    }
  };

  useEffect(() => {
    if (!user || !deviceId) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = deviceService.subscribeToUserDevices(
      user.uid,
      devices => {
        const foundDevice = devices.find(d => d.id === deviceId);
        if (foundDevice) {
          setDevice(foundDevice);
          setIsPoweredOn(foundDevice.isConnected);
        } else {
          setError('Device not found');
        }
        setIsLoading(false);
      }
    );

    return unsubscribe;
  }, [user, deviceId]);

  // Load saved device states on mount
  useEffect(() => {
    const loadDeviceState = async () => {
      if (!user || !device) return;

      try {
        const savedState = await deviceService.getDeviceState(
          user.uid,
          device.id
        );
        if (savedState) {
          // Only set states if they exist in saved state
          if (typeof savedState.isPoweredOn === 'boolean')
            setIsPoweredOn(savedState.isPoweredOn);
          if (typeof savedState.volume === 'number')
            setVolume([savedState.volume]);
          if (typeof savedState.isMuted === 'boolean')
            setIsMuted(savedState.isMuted);
          if (typeof savedState.brightness === 'number')
            setBrightness([savedState.brightness]);
          if (typeof savedState.temperature === 'number')
            setTemperature([savedState.temperature]);
          if (typeof savedState.fanSpeed === 'number')
            setFanSpeed([savedState.fanSpeed]);
          if (typeof savedState.acMode === 'string')
            setAcMode(savedState.acMode);
          if (typeof savedState.isTurboMode === 'boolean')
            setIsTurboMode(savedState.isTurboMode);
          if (typeof savedState.isAutoFan === 'boolean')
            setIsAutoFan(savedState.isAutoFan);
          if (typeof savedState.swingDirection === 'string')
            setSwingDirection(savedState.swingDirection);
        }
      } catch (error) {
        console.error('Error loading device state:', error);
      }
    };

    loadDeviceState();
  }, [user, device]);

  // Save states when they change (debounced for sliders, immediate for buttons)
  useEffect(() => {
    if (!device) return; // Don't save during initial load
    debouncedSave(true); // Immediate save for non-slider changes
  }, [
    isPoweredOn,
    isMuted,
    acMode,
    isTurboMode,
    isAutoFan,
    swingDirection,
    debouncedSave,
    device,
  ]);

  useEffect(() => {
    if (!device) return; // Don't save during initial load
    debouncedSave(false); // Debounced save for slider changes
  }, [volume, brightness, temperature, fanSpeed, debouncedSave, device]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, []);

  const handlePowerToggle = async () => {
    if (!user || !device) return;

    try {
      const newPowerState = !isPoweredOn;
      // Power control is independent of connection status
      setIsPoweredOn(newPowerState);
      // Note: In a real app, this would send power command to device regardless of network status
    } catch (error) {
      console.error('Error toggling power:', error);
      setError('Failed to toggle device power');
    }
  };

  const renderDeviceControls = () => {
    if (!device) return null;

    switch (device.type) {
      case 'tv':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Volume2 className="h-5 w-5" />
                  Audio Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Volume</span>
                    <span className="text-sm text-muted-foreground">
                      {isMuted ? 'Muted' : `${volume[0]}%`}
                    </span>
                  </div>
                  <Slider
                    value={volume}
                    onValueChange={setVolume}
                    max={100}
                    step={1}
                    className="w-full"
                    disabled={isMuted}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Mute</span>
                  <Switch checked={isMuted} onCheckedChange={setIsMuted} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sun className="h-5 w-5" />
                  Display Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Brightness</span>
                    <span className="text-sm text-muted-foreground">
                      {brightness[0]}%
                    </span>
                  </div>
                  <Slider
                    value={brightness}
                    onValueChange={setBrightness}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'air-conditioner':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Snowflake className="h-5 w-5" />
                  Temperature Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Temperature</span>
                    <span className="text-sm text-muted-foreground">
                      {acMode === 'fan'
                        ? 'N/A (Fan Mode)'
                        : isTurboMode
                          ? 'N/A (Turbo Mode)'
                          : `${temperature[0]}°C`}
                    </span>
                  </div>
                  <Slider
                    value={temperature}
                    onValueChange={setTemperature}
                    min={16}
                    max={30}
                    step={1}
                    className="w-full"
                    disabled={acMode === 'fan' || isTurboMode}
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                  <Button
                    variant={acMode === 'cool' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setAcMode('cool')}
                  >
                    Cool
                  </Button>
                  <Button
                    variant={acMode === 'heat' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setAcMode('heat')}
                  >
                    Heat
                  </Button>
                  <Button
                    variant={acMode === 'dry' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setAcMode('dry')}
                  >
                    Dry
                  </Button>
                  <Button
                    variant={acMode === 'fan' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setAcMode('fan')}
                  >
                    Fan
                  </Button>
                  <Button
                    variant={acMode === 'auto' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setAcMode('auto')}
                    className="sm:col-span-2 lg:col-span-1"
                  >
                    Auto
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wind className="h-5 w-5" />
                  Fan Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Fan Speed</span>
                    <span className="text-sm text-muted-foreground">
                      {isAutoFan
                        ? 'Auto'
                        : isTurboMode
                          ? 'Turbo'
                          : `Level ${fanSpeed[0]}`}
                    </span>
                  </div>
                  <Slider
                    value={fanSpeed}
                    onValueChange={setFanSpeed}
                    min={1}
                    max={5}
                    step={1}
                    className="w-full"
                    disabled={isAutoFan || isTurboMode}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Fan className="h-4 w-4" />
                    <span className="text-sm font-medium">Auto Fan</span>
                  </div>
                  <Switch
                    checked={isAutoFan}
                    onCheckedChange={setIsAutoFan}
                    disabled={isTurboMode}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Gauge className="h-4 w-4" />
                    <span className="text-sm font-medium">Turbo Mode</span>
                  </div>
                  <Switch
                    checked={isTurboMode}
                    onCheckedChange={handleTurboModeChange}
                    disabled={isAutoFan}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <ArrowUpDown className="h-4 w-4" />
                    <span className="text-sm font-medium">Swing Direction</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={swingDirection === 'off' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSwingDirection('off')}
                      className="flex items-center space-x-1"
                      disabled={isTurboMode}
                    >
                      <Pause className="h-3 w-3" />
                      <span>Off</span>
                    </Button>
                    <Button
                      variant={
                        swingDirection === 'horizontal' ? 'default' : 'outline'
                      }
                      size="sm"
                      onClick={() => setSwingDirection('horizontal')}
                      className="flex items-center space-x-1"
                      disabled={isTurboMode}
                    >
                      <ArrowLeftRight className="h-3 w-3" />
                      <span>Horizontal</span>
                    </Button>
                    <Button
                      variant={
                        swingDirection === 'vertical' ? 'default' : 'outline'
                      }
                      size="sm"
                      onClick={() => setSwingDirection('vertical')}
                      className="flex items-center space-x-1"
                      disabled={isTurboMode}
                    >
                      <ArrowUpDown className="h-3 w-3" />
                      <span>Vertical</span>
                    </Button>
                    <Button
                      variant={
                        swingDirection === 'both' ? 'default' : 'outline'
                      }
                      size="sm"
                      onClick={() => setSwingDirection('both')}
                      className="flex items-center space-x-1"
                      disabled={isTurboMode}
                    >
                      <Move className="h-3 w-3" />
                      <span>Both</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'smart-light':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sun className="h-5 w-5" />
                  Light Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Brightness</span>
                    <span className="text-sm text-muted-foreground">
                      {brightness[0]}%
                    </span>
                  </div>
                  <Slider
                    value={brightness}
                    onValueChange={setBrightness}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                </div>
                <div className="grid grid-cols-4 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-red-100 hover:bg-red-200"
                  >
                    Red
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-green-100 hover:bg-green-200"
                  >
                    Green
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-blue-100 hover:bg-blue-200"
                  >
                    Blue
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-yellow-100 hover:bg-yellow-200"
                  >
                    White
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'fan':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wind className="h-5 w-5" />
                  Fan Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Fan Speed</span>
                    <span className="text-sm text-muted-foreground">
                      Level {fanSpeed[0]}
                    </span>
                  </div>
                  <Slider
                    value={fanSpeed}
                    onValueChange={setFanSpeed}
                    min={1}
                    max={5}
                    step={1}
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Speed Presets</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      variant={fanSpeed[0] === 1 ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFanSpeed([1])}
                    >
                      Low
                    </Button>
                    <Button
                      variant={fanSpeed[0] === 3 ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFanSpeed([3])}
                    >
                      Medium
                    </Button>
                    <Button
                      variant={fanSpeed[0] === 5 ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFanSpeed([5])}
                    >
                      High
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Basic Controls
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Device-specific controls for {device.type} are coming soon.
              </p>
            </CardContent>
          </Card>
        );
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Please sign in to control devices.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-4xl">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading device...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !device) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-4xl">
          <div className="mb-6">
            <Link href="/devices">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Devices
              </Button>
            </Link>
          </div>
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-red-500 mb-4">{error || 'Device not found'}</p>
              <Button onClick={() => router.push('/devices')}>
                Return to Devices
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <Link href="/devices">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Back to Devices</span>
                <span className="sm:hidden">Back</span>
              </Button>
            </Link>
          </div>

          <div className="mb-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              {device.name}
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
              {device.brand} {device.model}
            </p>
          </div>
        </div>

        {/* Device Status */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Device Status</span>
              <Badge variant={device.isConnected ? 'default' : 'secondary'}>
                {device.isConnected ? (
                  <div className="flex items-center space-x-1">
                    <Wifi className="h-3 w-3" />
                    <span>Connected</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-1">
                    <WifiOff className="h-3 w-3" />
                    <span>Offline</span>
                  </div>
                )}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <p className="text-sm font-medium">Description</p>
                <p className="text-sm text-muted-foreground">
                  {device.description}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Signal Strength</p>
                <div className="flex items-center space-x-2">
                  <Signal
                    className={cn('h-4 w-4', getRSSIColor(device.signal))}
                  />
                  <span className="text-sm text-muted-foreground">
                    {formatRSSI(device.signal)}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Last Connected</p>
                <p className="text-sm text-muted-foreground">
                  {formatLastConnected(device.lastConnected)}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Uptime</p>
                <p className="text-sm text-muted-foreground">
                  {formatUptime(device.bootTime, device.lastConnected)}
                </p>
              </div>
            </div>

            <Separator className="my-4" />

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Power className="h-5 w-5" />
                <span className="font-medium">Power</span>
              </div>
              <Switch
                checked={isPoweredOn}
                onCheckedChange={handlePowerToggle}
              />
            </div>
          </CardContent>
        </Card>

        {/* Electronic Display */}
        <div className="sticky top-4 z-10 mb-6 md:static md:top-auto md:z-auto">
          <ElectronicDisplay
            deviceName={device.name}
            deviceType={device.type}
            state={{
              isPoweredOn,
              volume: volume[0],
              isMuted,
              brightness: brightness[0],
              temperature: temperature[0],
              fanSpeed: fanSpeed[0],
              mode: acMode,
              isTurboMode,
              isAutoFan,
              swingDirection,
              isConnected: device.isConnected,
            }}
          />
        </div>

        {/* Device Controls */}
        {isPoweredOn ? (
          <div className="space-y-4">
            {!device.isConnected && (
              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="pt-4">
                  <div className="flex items-center space-x-2 text-orange-600">
                    <WifiOff className="h-4 w-4" />
                    <span className="text-sm font-medium">
                      Device is offline - Controls may not respond
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}
            {renderDeviceControls()}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6 text-center">
              <Zap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                Device is powered off
              </p>
              <p className="text-sm text-muted-foreground">
                Turn on the device to access controls
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
