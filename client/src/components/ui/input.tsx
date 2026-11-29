import * as React from 'react';
import { cn } from '@/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn(
        'w-full rounded border border-border-strong bg-card-bg px-3 py-2 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20 focus:outline-none transition-colors duration-state-change',
        className
      )}
      {...props}
    />
  );
});
Input.displayName = 'Input';

export { Input };
