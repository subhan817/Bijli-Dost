import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded font-label text-label-md transition-all duration-state-change active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-green disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary-navy text-on-primary-navy hover:bg-text-primary',
        accent: 'bg-electric-blue-hover text-on-primary-navy hover:bg-primary-navy',
        outline:
          'border border-border-strong bg-card-bg text-text-primary hover:bg-surface-subtle',
        ghost: 'text-text-secondary hover:bg-surface-subtle hover:text-text-primary',
        icon: 'border border-border-hairline bg-card-bg text-text-secondary hover:bg-surface-subtle hover:text-text-primary',
      },
      size: {
        default: 'px-4 py-2',
        sm: 'px-3 py-1.5 text-label-sm',
        lg: 'px-5 py-2.5 text-label-lg',
        icon: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
