'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';

interface SliderControlProps {
  title: string;
  icon: React.ReactNode;
  value: number[];
  onValueChange: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
}

export const SliderControl: React.FC<SliderControlProps> = ({
  title,
  icon,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  unit = '%',
  disabled = false,
}) => {
  return (
    <Card className={disabled ? 'opacity-50' : ''}>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{title}</span>
            <span className="text-sm text-muted-foreground">
              {value[0]}
              {unit}
            </span>
          </div>
          <Slider
            value={value}
            onValueChange={onValueChange}
            min={min}
            max={max}
            step={step}
            className="w-full"
            disabled={disabled}
          />
        </div>
      </CardContent>
    </Card>
  );
};
