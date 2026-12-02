import * as React from 'react';
import { cn } from '../lib/utils';



const colors = {
  green: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  red: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  yellow: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  gray: 'bg-muted text-muted-foreground',
  purple: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
} as const;

export type BadgeColor = keyof typeof colors;

export interface BadgeProps {
  color?: BadgeColor;
  className?: string;
  children: React.ReactNode;
}

export function Badge({ color = 'gray', className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        colors[color],
        className,
      )}
    >
      {children}
    </span>
  );
}