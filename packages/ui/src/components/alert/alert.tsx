import { cn } from '@/lib/cn';
import { type VariantProps, cva } from 'class-variance-authority';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

const alertVariants = cva(
  'relative flex w-full gap-2 rounded-sm px-3 py-2 text-sm text-foreground [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0',
  {
    variants: {
      variant: {
        info: 'bg-info-subtle [&>svg]:text-info',
        success: 'bg-success-subtle [&>svg]:text-success',
        warning: 'bg-warning-subtle [&>svg]:text-warning',
        destructive: 'bg-destructive-subtle [&>svg]:text-destructive-text',
      },
    },
    defaultVariants: { variant: 'info' },
  }
);

const icons = { info: Info, success: CircleCheck, warning: TriangleAlert, destructive: CircleAlert };

export type AlertProps = ComponentProps<'div'> &
  VariantProps<typeof alertVariants> & {
    icon?: ReactNode | false;
  };

export type AlertTitleProps = ComponentProps<'div'>;
export type AlertDescriptionProps = ComponentProps<'div'>;

function Alert({ variant, icon, className, children, ...props }: AlertProps) {
  const resolved = variant ?? 'info';
  const Icon = icons[resolved];
  const assertive = resolved === 'destructive' || resolved === 'warning';
  return (
    <div
      role={assertive ? 'alert' : 'status'}
      className={cn(alertVariants({ variant: resolved }), className)}
      {...props}
      data-slot="alert"
    >
      {icon === undefined ? <Icon aria-hidden="true" /> : icon || null}
      <div className="flex min-w-0 flex-col gap-0.5">{children}</div>
    </div>
  );
}

function AlertTitle({ className, ...props }: AlertTitleProps) {
  return <div className={cn('font-medium', className)} {...props} data-slot="alert-title" />;
}

function AlertDescription({ className, ...props }: AlertDescriptionProps) {
  return <div className={cn(className)} {...props} data-slot="alert-description" />;
}

export { Alert, AlertDescription, AlertTitle, alertVariants };
