'use client';

import React from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Tv,
  Snowflake,
  Volume2,
  Lightbulb,
  Fan,
  Projector,
  Wifi,
  WifiOff,
  Signal,
  MoreVertical,
  Trash2,
  Edit,
  Copy,
} from 'lucide-react';
import { DeviceCardProps } from '@/types/device';
import { cn } from '@/lib/utils';
import { formatUptime, formatLastConnected } from '@/lib/date-utils';
import { formatRSSI, getRSSIColor } from '@/lib/rssi-utils';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const deviceIcons = {
  tv: Tv,
  'air-conditioner': Snowflake,
  'sound-system': Volume2,
  'smart-light': Lightbulb,
  fan: Fan,
  projector: Projector,
  speaker: Volume2,
  router: Wifi,
  camera: Signal,
  thermostat: Snowflake,
};

export const DeviceCard: React.FC<DeviceCardProps> = ({
  device,
  onDelete,
  onEdit,
}) => {
  const IconComponent = deviceIcons[device.type] || Signal;
  const isConnected = device.isConnected;

  const handleCopyDeviceId = async () => {
    try {
      await navigator.clipboard.writeText(device.id);
      toast.success('Device ID copied to clipboard', {
        description: `ID: ${device.id}`,
        duration: 3000,
      });
    } catch (err) {
      console.error('Failed to copy device ID:', err);
      // Fallback for older browsers
      try {
        const textArea = document.createElement('textarea');
        textArea.value = device.id;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        toast.success('Device ID copied to clipboard', {
          description: `ID: ${device.id}`,
          duration: 3000,
        });
      } catch {
        toast.error('Failed to copy device ID', {
          description: 'Please try copying manually',
          duration: 4000,
        });
      }
    }
  };

  return (
    <Card
      className={cn(
        'transition-all duration-200 hover:shadow-md h-full gap-0 py-0 hover:border-primary/50',
        !isConnected && 'opacity-75'
      )}
    >
      <CardHeader className="pb-3 p-4 sm:p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <Avatar className="h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0">
              <AvatarFallback
                className={cn(
                  'text-white',
                  isConnected ? 'bg-primary' : 'bg-gray-400'
                )}
              >
                <IconComponent className="h-5 w-5 sm:h-6 sm:w-6" />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-base sm:text-lg truncate">
                {device.name}
              </CardTitle>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">
                {device.brand} {device.model}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <Badge
              variant={isConnected ? 'default' : 'secondary'}
              className="text-xs w-fit"
            >
              {isConnected ? (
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
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 p-4 sm:p-6 !pt-0">
        <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">
          {device.description}
        </p>

        <div className="flex items-center space-x-2">
          <Signal
            className={cn('h-3 w-3 sm:h-4 sm:w-4', getRSSIColor(device.signal))}
          />
          <span className="text-xs text-muted-foreground">
            {formatRSSI(device.signal)}
          </span>
        </div>

        <div className="text-xs text-muted-foreground">
          <span className="hidden sm:inline">Last connected: </span>
          <span className="sm:hidden">Last: </span>
          {formatLastConnected(device.lastConnected)}
        </div>

        <div className="text-xs text-muted-foreground">
          <span className="hidden sm:inline">Uptime: </span>
          <span className="sm:hidden">Up: </span>
          {formatUptime(device.bootTime, device.lastConnected)}
        </div>

        <div className="flex flex-wrap gap-1">
          {device.features.slice(0, 3).map(feature => (
            <Badge key={feature} variant="outline" className="text-xs">
              {feature}
            </Badge>
          ))}
          {device.features.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{device.features.length - 3} more
            </Badge>
          )}
        </div>

        {isConnected && (
          <div className="flex space-x-2 mt-6">
            <Button asChild variant="default" size="sm" className="flex-1">
              <Link href={`/devices/${device.id}`}>Control Device</Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="px-3">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={handleCopyDeviceId}
                  className="flex items-center"
                >
                  <Copy className="mr-2 h-4 w-4" />
                  Copy Device ID
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={onEdit}
                  className="flex items-center"
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onDelete}
                  className="flex items-center text-red-600 focus:text-red-600"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
        {!isConnected && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="w-full mt-2">
                <MoreVertical className="mr-2 h-4 w-4" />
                Manage Device
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={handleCopyDeviceId}
                className="flex items-center"
              >
                <Copy className="mr-2 h-4 w-4" />
                Copy Device ID
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onEdit} className="flex items-center">
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={onDelete}
                className="flex items-center text-red-600 focus:text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </CardContent>
    </Card>
  );
};
