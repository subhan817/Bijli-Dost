import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm font-label text-label-sm whitespace-nowrap',
  {
    variants: {
      variant: {
        info: 'bg-electric-blue-soft text-on-electric-blue-soft',
        success: 'bg-success-soft text-on-success-soft',
        warning: 'bg-warning-soft text-on-warning-soft',
        danger: 'bg-danger-soft text-on-danger-soft',
        neutral: 'bg-surface-muted text-text-secondary',
      },
    },
    defaultVariants: {
      variant: 'info',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

export function Badge({ className, variant, dot = false, children, ...props }: BadgeProps) {
  const dotColor =
    variant === 'success'
      ? 'bg-success'
      : variant === 'warning'
        ? 'bg-warning'
        : variant === 'danger'
          ? 'bg-danger'
          : variant === 'neutral'
            ? 'bg-text-secondary'
            : 'bg-electric-blue';

  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', dotColor)} aria-hidden="true" />}
      {children}
    </span>
  );
}
