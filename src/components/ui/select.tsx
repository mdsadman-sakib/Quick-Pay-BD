'use client';
import * as React from 'react';
import * as S from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../lib/utils';

export const Select = S.Root;
export const SelectGroup = S.Group;
export const SelectValue = S.Value;

export const SelectTrigger = React.forwardRef<
    React.ElementRef<typeof S.Trigger>,
    React.ComponentPropsWithoutRef<typeof S.Trigger>
>(({ className, children, ...props }, ref) => (
    <S.Trigger
        ref={ref}
        className={cn(
            'flex h-10 w-full items-center justify-between rounded-lg border border-input bg-background px-3 py-2 text-sm',
            'ring-offset-background placeholder:text-muted-foreground',
            'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
            'disabled:cursor-not-allowed disabled:opacity-50',
            '[&>span]:line-clamp-1',
            className,
        )}
        {...props}
    >
        {children}
        <S.Icon asChild>
            <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
        </S.Icon>
    </S.Trigger>
));
SelectTrigger.displayName = S.Trigger.displayName;

export const SelectScrollUpButton = React.forwardRef<
    React.ElementRef<typeof S.ScrollUpButton>,
    React.ComponentPropsWithoutRef<typeof S.ScrollUpButton>
>(({ className, ...props }, ref) => (
    <S.ScrollUpButton
        ref={ref}
        className={cn('flex cursor-default items-center justify-center py-1', className)}
        {...props}
    >
        <ChevronUp className="h-4 w-4" />
    </S.ScrollUpButton>
));
SelectScrollUpButton.displayName = S.ScrollUpButton.displayName;

export const SelectScrollDownButton = React.forwardRef<
    React.ElementRef<typeof S.ScrollDownButton>,
    React.ComponentPropsWithoutRef<typeof S.ScrollDownButton>
>(({ className, ...props }, ref) => (
    <S.ScrollDownButton
        ref={ref}
        className={cn('flex cursor-default items-center justify-center py-1', className)}
        {...props}
    >
        <ChevronDown className="h-4 w-4" />
    </S.ScrollDownButton>
));
SelectScrollDownButton.displayName = S.ScrollDownButton.displayName;

export const SelectContent = React.forwardRef<
    React.ElementRef<typeof S.Content>,
    React.ComponentPropsWithoutRef<typeof S.Content>
>(({ className, children, position = 'popper', ...props }, ref) => (
    <S.Portal>
        <S.Content
            ref={ref}
            position={position}
            sideOffset={4}
            className={cn(
                'relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-lg border bg-card text-card-foreground shadow-lg animate-fade-in',
                position === 'popper' &&
                'data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1',
                className,
            )}
            {...props}
        >
            <SelectScrollUpButton />
            <S.Viewport
                className={cn(
                    'p-1',
                    position === 'popper' &&
                    'h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]',
                )}
            >
                {children}
            </S.Viewport>
            <SelectScrollDownButton />
        </S.Content>
    </S.Portal>
));
SelectContent.displayName = S.Content.displayName;

export const SelectLabel = React.forwardRef<
    React.ElementRef<typeof S.Label>,
    React.ComponentPropsWithoutRef<typeof S.Label>
>(({ className, ...props }, ref) => (
    <S.Label
        ref={ref}
        className={cn('py-1.5 pl-8 pr-2 text-xs font-semibold text-muted-foreground', className)}
        {...props}
    />
));
SelectLabel.displayName = S.Label.displayName;

export const SelectItem = React.forwardRef<
    React.ElementRef<typeof S.Item>,
    React.ComponentPropsWithoutRef<typeof S.Item>
>(({ className, children, ...props }, ref) => (
    <S.Item
        ref={ref}
        className={cn(
            'relative flex w-full cursor-pointer select-none items-center rounded-md py-1.5 pl-8 pr-2 text-sm outline-none',
            'focus:bg-muted focus:text-foreground',
            'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
            className,
        )}
        {...props}
    >
        <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
            <S.ItemIndicator>
                <Check className="h-4 w-4" />
            </S.ItemIndicator>
        </span>
        <S.ItemText>{children}</S.ItemText>
    </S.Item>
));
SelectItem.displayName = S.Item.displayName;

export const SelectSeparator = React.forwardRef<
    React.ElementRef<typeof S.Separator>,
    React.ComponentPropsWithoutRef<typeof S.Separator>
>(({ className, ...props }, ref) => (
    <S.Separator
        ref={ref}
        className={cn('-mx-1 my-1 h-px bg-muted', className)}
        {...props}
    />
));
SelectSeparator.displayName = S.Separator.displayName;