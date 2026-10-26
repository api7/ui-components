import { cn } from '@/lib/cn';
import { type VariantProps, cva } from 'class-variance-authority';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

const alertVariants = cva(
  'asu:relative asu:flex asu:w-full asu:gap-2 asu:rounded-sm asu:px-3 asu:py-2 asu:text-sm asu:text-foreground asu:[&>svg]:mt-0.5 asu:[&>svg]:size-4 asu:[&>svg]:shrink-0',
  {
    variants: {
      variant: {
        info: 'asu:bg-info-subtle asu:[&>svg]:text-info',
        success: 'asu:bg-success-subtle asu:[&>svg]:text-success',
        warning: 'asu:bg-warning-subtle asu:[&>svg]:text-warning',
        destructive: 'asu:bg-destructive-subtle asu:[&>svg]:text-destructive-text',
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
      <div className="asu:flex asu:min-w-0 asu:flex-col asu:gap-0.5">{children}</div>
    </div>
  );
}

function AlertTitle({ className, ...props }: AlertTitleProps) {
  return <div className={cn('asu:font-medium', className)} {...props} data-slot="alert-title" />;
}

function AlertDescription({ className, ...props }: AlertDescriptionProps) {
  return <div className={cn(className)} {...props} data-slot="alert-description" />;
}

export { Alert, AlertDescription, AlertTitle, alertVariants };
