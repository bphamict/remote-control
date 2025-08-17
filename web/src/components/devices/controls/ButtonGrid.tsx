'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface ButtonOption {
  label: string;
  value: string;
  variant?: 'default' | 'outline' | 'secondary';
  className?: string;
}

interface ButtonGridProps {
  title: string;
  icon: React.ReactNode;
  options: ButtonOption[];
  onOptionSelect?: (value: string) => void;
  selectedValue?: string;
  disabled?: boolean;
  columns?: number;
}

export const ButtonGrid: React.FC<ButtonGridProps> = ({
  title,
  icon,
  options,
  onOptionSelect,
  selectedValue,
  disabled = false,
  columns = 3,
}) => {
  const gridCols =
    {
      2: 'grid-cols-2',
      3: 'grid-cols-3',
      4: 'grid-cols-4',
      5: 'grid-cols-5',
    }[columns] || 'grid-cols-3';

  return (
    <Card className={disabled ? 'opacity-50' : ''}>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`grid ${gridCols} gap-2`}>
          {options.map(option => (
            <Button
              key={option.value}
              variant={
                selectedValue === option.value
                  ? 'default'
                  : option.variant || 'outline'
              }
              size="sm"
              onClick={() => onOptionSelect?.(option.value)}
              disabled={disabled}
              className={option.className}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
