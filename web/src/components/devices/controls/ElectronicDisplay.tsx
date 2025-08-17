'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  Power,
  Volume2,
  VolumeX,
  Sun,
  Wind,
  Wifi,
  WifiOff,
  Thermometer,
  Fan,
  Lightbulb,
  ArrowUpDown,
  ArrowLeftRight,
  MoveVertical,
  Move,
  Pause,
} from 'lucide-react';
import { DeviceType } from '@/types/device';
import { formatCurrentTime, formatCurrentDate } from '@/lib/date-utils';

interface DisplayState {
  isPoweredOn: boolean;
  volume?: number;
  isMuted?: boolean;
  brightness?: number;
  temperature?: number;
  fanSpeed?: number;
  mode?: string;
  isTurboMode?: boolean;
  isAutoFan?: boolean;
  swingDirection?: string;
  isConnected: boolean;
}

interface ElectronicDisplayProps {
  deviceName: string;
  deviceType: DeviceType;
  state: DisplayState;
  className?: string;
}

export const ElectronicDisplay: React.FC<ElectronicDisplayProps> = ({
  deviceName,
  deviceType,
  state,
  className,
}) => {
  const getDisplayContent = () => {
    if (!state.isPoweredOn) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <Power className="h-8 w-8 mx-auto mb-2 text-red-500" />
            <p className="text-sm text-muted-foreground">Device Off</p>
          </div>
        </div>
      );
    }

    switch (deviceType) {
      case 'tv':
        return (
          <div className="grid grid-cols-2 gap-4 h-full">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                {state.isMuted ? (
                  <VolumeX className="h-5 w-5 text-red-500" />
                ) : (
                  <Volume2 className="h-5 w-5 text-blue-500" />
                )}
                <span className="text-sm font-medium">
                  {state.isMuted ? 'MUTED' : `VOL ${state.volume || 0}`}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Sun className="h-5 w-5 text-yellow-500" />
                <span className="text-sm font-medium">
                  BRIGHT {state.brightness || 0}%
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end justify-center">
              <div className="text-right">
                <div className="text-2xl font-mono font-bold text-green-400">
                  {formatCurrentTime()}
                </div>
                <div className="text-xs text-muted-foreground">
                  {formatCurrentDate()}
                </div>
              </div>
            </div>
          </div>
        );

      case 'air-conditioner':
        return (
          <div className="grid grid-cols-2 gap-4 h-full">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Thermometer className="h-5 w-5 text-blue-500" />
                <span className="text-lg font-mono font-bold text-blue-400">
                  {state.mode === 'fan'
                    ? 'N/A (Fan Mode)'
                    : state.isTurboMode
                      ? 'N/A (Turbo Mode)'
                      : `${state.temperature || 'N/A'}°C`}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Fan className="h-5 w-5 text-blue-500 animate-spin" />
                <span className="text-sm font-medium">
                  {state.isAutoFan
                    ? 'FAN AUTO'
                    : state.isTurboMode
                      ? 'FAN TURBO'
                      : `FAN ${state.fanSpeed || 1}`}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                {state.swingDirection === 'off' && (
                  <Pause className="h-5 w-5 text-gray-500" />
                )}
                {state.swingDirection === 'horizontal' && (
                  <ArrowLeftRight className="h-5 w-5 text-blue-500 animate-pulse" />
                )}
                {state.swingDirection === 'vertical' && (
                  <ArrowUpDown className="h-5 w-5 text-blue-500 animate-pulse" />
                )}
                {state.swingDirection === 'both' && (
                  <Move className="h-5 w-5 text-blue-500 animate-pulse" />
                )}
                <span className="text-sm font-medium">
                  SWING {(state.swingDirection || 'off').toUpperCase()}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end justify-center">
              <div className="text-right">
                <div className="text-xl font-mono font-bold text-blue-400">
                  {state.mode?.toUpperCase() || 'UNKNOWN'}
                </div>
                <div className="text-xs text-muted-foreground">
                  {state.isAutoFan
                    ? 'AUTO FAN MODE'
                    : state.isTurboMode
                      ? 'TURBO MODE'
                      : 'MANUAL MODE'}
                </div>
              </div>
            </div>
          </div>
        );

      case 'smart-light':
        return (
          <div className="grid grid-cols-2 gap-4 h-full">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Lightbulb className="h-5 w-5 text-yellow-500" />
                <span className="text-sm font-medium">
                  BRIGHT {state.brightness || 0}%
                </span>
              </div>
              <div className="flex items-center space-x-1 w-fit">
                <div className="flex items-center space-x-1 px-2 py-1 rounded-md bg-gradient-to-r from-red-500 via-green-500 to-blue-500 shadow-sm">
                  <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>
                  <div
                    className="w-2 h-2 bg-green-400 rounded-full animate-pulse"
                    style={{ animationDelay: '0.2s' }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"
                    style={{ animationDelay: '0.4s' }}
                  ></div>
                  <span className="text-xs font-bold text-white ml-1">RGB</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end justify-center">
              <div className="text-right">
                <div className="text-lg font-mono font-bold text-yellow-400">
                  ON
                </div>
                <div className="text-xs text-muted-foreground">SMART BULB</div>
              </div>
            </div>
          </div>
        );

      case 'fan':
        return (
          <div className="grid grid-cols-2 gap-4 h-full">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Fan className="h-5 w-5 text-blue-500 animate-spin" />
                <span className="text-sm font-medium">
                  SPEED {state.fanSpeed || 1}
                </span>
              </div>
              <div className="flex items-center space-x-1 w-fit">
                <div className="flex items-center space-x-1 px-2 py-1 rounded-md bg-gradient-to-r from-cyan-500 to-blue-600 shadow-sm">
                  <div className="flex items-center space-x-1">
                    <div className="w-1 h-3 bg-white/60 rounded-full animate-pulse"></div>
                    <div
                      className="w-1 h-4 bg-white/80 rounded-full animate-pulse"
                      style={{ animationDelay: '0.15s' }}
                    ></div>
                    <div
                      className="w-1 h-3 bg-white/60 rounded-full animate-pulse"
                      style={{ animationDelay: '0.3s' }}
                    ></div>
                  </div>
                  <span className="text-xs font-bold text-white ml-1">
                    AIRFLOW
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end justify-center">
              <div className="text-right">
                <div className="text-lg font-mono font-bold text-blue-400">
                  RUNNING
                </div>
                <div className="text-xs text-muted-foreground">CEILING FAN</div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Power className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <p className="text-sm font-medium">Device Online</p>
              <p className="text-xs text-muted-foreground">Ready for Control</p>
            </div>
          </div>
        );
    }
  };

  return (
    <Card
      className={cn(
        'bg-gray-900 border-gray-700 shadow-lg backdrop-blur-sm',
        className
      )}
    >
      <CardContent className="p-4">
        {/* Display Header */}
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-700">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            <span className="text-xs font-medium text-green-400 font-mono">
              {deviceName.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center space-x-1">
            {state.isConnected ? (
              <Wifi className="h-3 w-3 text-green-400" />
            ) : (
              <WifiOff className="h-3 w-3 text-red-400" />
            )}
            <span className="text-xs text-muted-foreground">
              {state.isConnected ? 'ONLINE' : 'OFFLINE'}
            </span>
          </div>
        </div>

        {/* Display Content */}
        <div className="text-green-400">{getDisplayContent()}</div>

        {/* Display Footer */}
        <div className="mt-4 pt-2 border-t border-gray-700">
          <div className="flex justify-between items-center">
            <div className="text-xs text-muted-foreground font-mono">
              {deviceType.replace('-', ' ').toUpperCase()}
            </div>
            <div className="flex space-x-1">
              <div className="w-1 h-1 rounded-full bg-green-400"></div>
              <div className="w-1 h-1 rounded-full bg-green-400"></div>
              <div className="w-1 h-1 rounded-full bg-gray-600"></div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
