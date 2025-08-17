'use client';

import React from 'react';
import { Switch } from '@/components/ui/switch';

interface ToggleControlProps {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  description?: string;
}

export const ToggleControl: React.FC<ToggleControlProps> = ({
  label,
  checked,
  onCheckedChange,
  disabled = false,
  description,
}) => {
  return (
    <div className="flex items-center justify-between">
      <div className="space-y-0.5">
        <span className="text-sm font-medium">{label}</span>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
      />
    </div>
  );
};
